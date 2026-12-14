import { useEffect, useId, useState } from 'react';
import { CreditCard, Check, Star } from 'lucide-react';
import Alert from '../components/ui/Alert';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import FormField from '../components/ui/FormField';
import Icon from '../components/ui/Icon';
import PageHeader from '../components/ui/PageHeader';
import Section from '../components/ui/Section';
import useDocumentMeta from '../hooks/useDocumentMeta';
import useForm from '../hooks/useForm';
import { plans } from '../data/pricing';
import { getSubscription, changeSubscriptionPlan, cancelUserSubscription, resumeUserSubscription, saveUserPaymentMethod } from '../utils/subscriptionApi';
import { monthlyAmount } from '../utils/subscriptionStore';
import { required } from '../utils/validation';

const PLAN_RANK = { free: 0, pro: 1, enterprise: 2 };
const CYCLE_LABELS = { monthly: 'Monthly', annual: 'Annual (billed yearly)' };

const formatDate = (iso) =>
  iso ? new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '';

const formatUsd = (amount) => `$${amount.toLocaleString('en-US')}`;

const cardNumberRule = (value) =>
  /^\d{16}$/.test(String(value ?? '').replace(/\s/g, '')) ? '' : 'Enter a 16-digit card number.';

const expiryRule = (value) => {
  const match = /^(\d{2})\/(\d{2})$/.exec(String(value ?? '').trim());
  if (!match) return 'Use the MM/YY format.';
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) return 'Enter a valid month.';
  const endOfMonth = new Date(year, month, 0, 23, 59, 59);
  return endOfMonth < new Date() ? 'This card has expired.' : '';
};

const cardSchema = {
  cardName: [required('Please enter the name on the card.')],
  cardNumber: [required('Please enter your card number.'), cardNumberRule],
  expiry: [required('Please enter the expiry date.'), expiryRule],
};

const cardBrand = (number) => {
  const first = String(number).replace(/\s/g, '')[0];
  if (first === '4') return 'Visa';
  if (first === '5') return 'Mastercard';
  if (first === '3') return 'Amex';
  return 'Card';
};

/** Card details are sent to the billing layer only; the UI keeps the brand and last 4 digits. */
function PaymentMethodForm({ onSaved, onCancel }) {
  const cardNameId = useId();
  const cardNumberId = useId();
  const expiryId = useId();
  const [saveStatus, setSaveStatus] = useState('idle');

  const { register, handleSubmit, status } = useForm(
    { cardName: '', cardNumber: '', expiry: '' },
    cardSchema
  );

  const onValid = async (values) => {
    const digits = values.cardNumber.replace(/\s/g, '');
    const result = await saveUserPaymentMethod({
      brand: cardBrand(digits),
      last4: digits.slice(-4),
      expiry: values.expiry.trim(),
    });
    onSaved(result.subscription);
  };

  const isSubmitting = status === 'submitting';

  return (
    <form noValidate onSubmit={handleSubmit(onValid)} className="grid gap-5 sm:grid-cols-2">
      {status === 'error' && (
        <Alert variant="error" title="We couldn't save your card" className="sm:col-span-2">
          Please check the details and try again.
        </Alert>
      )}
      <FormField
        id={cardNameId}
        label="Name on card"
        autoComplete="cc-name"
        required
        className="sm:col-span-2"
        {...register('cardName')}
      />
      <FormField
        id={cardNumberId}
        label="Card number"
        inputMode="numeric"
        autoComplete="cc-number"
        placeholder="1234 5678 9012 3456"
        required
        className="sm:col-span-2"
        {...register('cardNumber')}
      />
      <FormField
        id={expiryId}
        label="Expiry (MM/YY)"
        autoComplete="cc-exp"
        placeholder="MM/YY"
        required
        {...register('expiry')}
      />
      <div className="flex items-end gap-3 sm:justify-end">
        <Button variant="secondary" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" loading={isSubmitting}>
          {isSubmitting ? 'Saving…' : 'Save card'}
        </Button>
      </div>
      <p className="text-xs text-slate-500 dark:text-slate-400 sm:col-span-2">
        Your card is handled by the billing provider. We store only the card brand, last 4 digits and expiry date.
      </p>
    </form>
  );
}

export default function Subscription() {
  useDocumentMeta({
    title: 'Subscription',
    description: 'Manage your aiTransform.com plan, billing cycle, payment method and invoices.',
  });

  const [subscription, setSubscription] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [billingCycle, setBillingCycle] = useState('monthly');
  const [confirm, setConfirm] = useState(null); // { type: 'plan', planId, cycle } | { type: 'cancel' }
  const [busy, setBusy] = useState(null); // 'plan' | 'cancel' | 'resume' | null
  const [feedback, setFeedback] = useState(null); // { variant, title, text }
  const [editingCard, setEditingCard] = useState(false);

  useEffect(() => {
    let active = true;
    getSubscription()
      .then((result) => {
        if (!active) return;
        setSubscription(result.subscription);
        setBillingCycle(result.subscription.cycle);
      })
      .catch(() => active && setLoadError('We could not load your subscription. Please refresh the page.'));
    return () => {
      active = false;
    };
  }, []);

  if (loadError) {
    return (
      <>
        <PageHeader eyebrow="Account" title="Subscription" />
        <Section>
          <Alert variant="error" title="Subscription unavailable" className="mx-auto max-w-xl">
            {loadError}
          </Alert>
        </Section>
      </>
    );
  }

  if (!subscription) {
    return (
      <>
        <PageHeader eyebrow="Account" title="Subscription" />
        <Section>
          <p className="animate-pulse text-center text-sm text-slate-600 dark:text-slate-400" role="status">
            Loading your subscription…
          </p>
        </Section>
      </>
    );
  }

  const currentPlan = plans.find((plan) => plan.id === subscription.planId) ?? plans[0];
  const isPaid = currentPlan.id !== 'free';
  const hasPaymentMethod = Boolean(subscription.paymentMethod);
  const currentAmount = isPaid ? monthlyAmount(currentPlan.id, subscription.cycle) : 0;

  const runAction = async (name, action, successTitle) => {
    setBusy(name);
    setFeedback(null);
    try {
      const result = await action();
      setSubscription(result.subscription);
      setBillingCycle(result.subscription.cycle);
      setFeedback({ variant: 'success', title: successTitle });
    } catch (error) {
      setFeedback({ variant: 'error', title: 'That change could not be completed', text: error.message });
    } finally {
      setBusy(null);
      setConfirm(null);
    }
  };

  const requestPlanChange = (planId) => {
    if (planId !== 'free' && !hasPaymentMethod) {
      setFeedback({
        variant: 'error',
        title: 'Add a payment method first',
        text: 'Save a card below before choosing a paid plan.',
      });
      document.getElementById('payment-method')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    setFeedback(null);
    setConfirm({ type: 'plan', planId, cycle: billingCycle });
  };

  const currentPlanName = (planId) => plans.find((plan) => plan.id === planId)?.name ?? planId;

  const confirmPlanChange = () =>
    runAction(
      'plan',
      () => changeSubscriptionPlan(confirm.planId, confirm.cycle),
      confirm.planId === 'free' ? 'You are now on the Free plan' : `You are now on the ${currentPlanName(confirm.planId)} plan`
    );

  const renderPlanAction = (plan) => {
    if (plan.id === 'enterprise') {
      return (
        <Button to="/contact" variant="secondary" fullWidth>
          Contact sales
        </Button>
      );
    }

    const isCurrent = plan.id === subscription.planId;
    if (isCurrent && (plan.id === 'free' || subscription.cycle === billingCycle)) {
      return (
        <Button variant="secondary" fullWidth disabled>
          Current plan
        </Button>
      );
    }

    if (isCurrent) {
      return (
        <Button variant="secondary" fullWidth onClick={() => requestPlanChange(plan.id)}>
          Switch to {billingCycle === 'annual' ? 'annual' : 'monthly'} billing
        </Button>
      );
    }

    const isUpgrade = PLAN_RANK[plan.id] > PLAN_RANK[subscription.planId];
    return (
      <Button
        variant={isUpgrade ? 'primary' : 'secondary'}
        fullWidth
        onClick={() => requestPlanChange(plan.id)}
      >
        {isUpgrade ? `Upgrade to ${plan.name}` : `Downgrade to ${plan.name}`}
      </Button>
    );
  };

  const pendingPlan = confirm?.type === 'plan' ? plans.find((plan) => plan.id === confirm.planId) : null;

  return (
    <>
      <PageHeader
        eyebrow="Account"
        title="Subscription management"
        description="View your plan, change your billing cycle, update your payment method, and download your invoice history."
      />

      <Section>
        {feedback && (
          <Alert variant={feedback.variant} title={feedback.title} className="mb-8">
            {feedback.text}
          </Alert>
        )}

        {/* Current plan */}
        <Card className="flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Current plan</p>
            <div className="mt-1 flex flex-wrap items-center gap-3">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{currentPlan.name}</h2>
              {subscription.cancelAtPeriodEnd ? (
                <Badge className="bg-amber-50 text-amber-800 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-300">
                  Cancels {formatDate(subscription.renewalDate)}
                </Badge>
              ) : (
                <Badge>{isPaid ? 'Active' : 'Free'}</Badge>
              )}
            </div>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              {isPaid
                ? `${formatUsd(currentAmount)} / month · ${CYCLE_LABELS[subscription.cycle]}`
                : 'No payment required on the Free plan.'}
            </p>
            {isPaid && subscription.renewalDate && (
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                {subscription.cancelAtPeriodEnd ? 'Access ends on' : 'Renews on'} {formatDate(subscription.renewalDate)}
              </p>
            )}
          </div>

          {isPaid && (
            <div className="flex flex-wrap gap-3">
              {subscription.cancelAtPeriodEnd ? (
                <Button
                  onClick={() => runAction('resume', resumeUserSubscription, 'Your subscription has been resumed')}
                  loading={busy === 'resume'}
                >
                  Resume subscription
                </Button>
              ) : (
                <Button variant="secondary" onClick={() => setConfirm({ type: 'cancel' })} disabled={Boolean(busy)}>
                  Cancel subscription
                </Button>
              )}
            </div>
          )}
        </Card>

        {/* Cancel confirmation */}
        {confirm?.type === 'cancel' && (
          <Card className="mt-6 flex flex-col gap-4 border-amber-300 p-6 dark:border-amber-700 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-slate-700 dark:text-slate-300">
              Cancel your {currentPlan.name} plan? You keep access until {formatDate(subscription.renewalDate)}, and
              you will not be charged again.
            </p>
            <div className="flex gap-3">
              <Button variant="secondary" onClick={() => setConfirm(null)}>
                Keep plan
              </Button>
              <Button
                variant="primary"
                onClick={() => runAction('cancel', cancelUserSubscription, 'Your subscription will end at renewal')}
                loading={busy === 'cancel'}
              >
                Confirm cancellation
              </Button>
            </div>
          </Card>
        )}

        {/* Billing cycle */}
        <div className="mt-16 flex flex-col items-center gap-4">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Change your plan</h2>
          <div role="group" aria-label="Billing cycle" className="inline-flex rounded-full bg-slate-100 p-1 dark:bg-slate-800">
            {['monthly', 'annual'].map((cycle) => (
              <button
                key={cycle}
                type="button"
                aria-pressed={billingCycle === cycle}
                onClick={() => setBillingCycle(cycle)}
                className={`focus-ring rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                  billingCycle === cycle
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {cycle === 'monthly' ? 'Monthly' : 'Annual (save 20%)'}
              </button>
            ))}
          </div>
        </div>

        {/* Plan change confirmation */}
        {pendingPlan && (
          <Card className="mx-auto mt-8 flex max-w-3xl flex-col gap-4 border-primary-300 p-6 dark:border-primary-700 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-slate-700 dark:text-slate-300">
              {pendingPlan.id === 'free'
                ? 'Switch to the Free plan now? Paid features will stop at the end of this change.'
                : `Switch to ${pendingPlan.name} billed ${confirm.cycle === 'annual' ? 'annually' : 'monthly'} at ${formatUsd(
                    monthlyAmount(pendingPlan.id, confirm.cycle)
                  )}/month? You will be charged now.`}
            </p>
            <div className="flex gap-3">
              <Button variant="secondary" onClick={() => setConfirm(null)} disabled={busy === 'plan'}>
                Back
              </Button>
              <Button onClick={confirmPlanChange} loading={busy === 'plan'}>
                Confirm change
              </Button>
            </div>
          </Card>
        )}

        {/* Plan grid */}
        <div className="mx-auto mt-10 grid max-w-md gap-8 lg:max-w-none lg:grid-cols-3">
          {plans.map((plan) => {
            const isCurrent = plan.id === subscription.planId;
            const price =
              plan.id === 'free'
                ? '$0'
                : plan.monthlyUsd === null
                  ? 'Custom'
                  : formatUsd(monthlyAmount(plan.id, billingCycle));
            return (
              <Card
                key={plan.id}
                as="article"
                aria-labelledby={`plan-${plan.id}-title`}
                className={`relative flex flex-col p-8 ${
                  isCurrent ? 'ring-2 ring-primary-600 dark:ring-primary-400' : ''
                }`}
              >
                {isCurrent && (
                  <span className="absolute -top-3.5 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-primary-600 px-3 py-1 text-xs font-semibold text-white shadow">
                    <Icon icon={Star} size="sm" />
                    Your plan
                  </span>
                )}
                <h3 id={`plan-${plan.id}-title`} className="text-lg font-semibold text-slate-900 dark:text-white">
                  {plan.name}
                </h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{plan.description}</p>
                <p className="mt-6 flex flex-wrap items-baseline gap-x-1">
                  <span className="text-4xl font-bold tracking-tight text-slate-900 dark:text-white">{price}</span>
                  {plan.monthlyUsd !== null && <span className="text-sm text-slate-600 dark:text-slate-400">/ month</span>}
                </p>
                <div className="mt-8">{renderPlanAction(plan)}</div>
                <ul className="mt-8 space-y-3 text-sm text-slate-700 dark:text-slate-300">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex gap-3">
                      <Icon icon={Check} className="flex-none text-accent-600 dark:text-accent-400" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </Card>
            );
          })}
        </div>

        {/* Payment method */}
        <div id="payment-method" className="mx-auto mt-16 grid max-w-3xl scroll-mt-24 gap-6">
          <Card className="p-6 sm:p-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <Icon icon={CreditCard} className="text-primary-600 dark:text-primary-400" />
                <div>
                  <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Payment method</h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    {hasPaymentMethod
                      ? `${subscription.paymentMethod.brand} ending in ${subscription.paymentMethod.last4} · expires ${subscription.paymentMethod.expiry}`
                      : 'No card on file yet.'}
                  </p>
                </div>
              </div>
              {!editingCard && (
                <Button variant="secondary" size="sm" onClick={() => setEditingCard(true)}>
                  {hasPaymentMethod ? 'Replace card' : 'Add card'}
                </Button>
              )}
            </div>
            {editingCard && (
              <div className="mt-6 border-t border-slate-200 pt-6 dark:border-slate-800">
                <PaymentMethodForm
                  onSaved={(updated) => {
                    setSubscription(updated);
                    setEditingCard(false);
                    setFeedback({ variant: 'success', title: 'Payment method saved' });
                  }}
                  onCancel={() => setEditingCard(false)}
                />
              </div>
            )}
          </Card>

          {/* Invoices */}
          <Card className="overflow-hidden p-0">
            <div className="border-b border-slate-200 px-6 py-4 dark:border-slate-800">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Invoice history</h2>
            </div>
            {subscription.invoices.length === 0 ? (
              <p className="px-6 py-8 text-center text-sm text-slate-600 dark:text-slate-400">No invoices yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="text-slate-600 dark:text-slate-400">
                    <tr>
                      <th scope="col" className="px-6 py-3 font-medium">Date</th>
                      <th scope="col" className="px-6 py-3 font-medium">Description</th>
                      <th scope="col" className="px-6 py-3 font-medium">Amount</th>
                      <th scope="col" className="px-6 py-3 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {subscription.invoices.map((invoice) => (
                      <tr key={invoice.id} className="text-slate-800 dark:text-slate-200">
                        <td className="whitespace-nowrap px-6 py-3">{formatDate(invoice.date)}</td>
                        <td className="px-6 py-3">{invoice.description}</td>
                        <td className="whitespace-nowrap px-6 py-3">{formatUsd(invoice.amount)}</td>
                        <td className="px-6 py-3">{invoice.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      </Section>
    </>
  );
}
