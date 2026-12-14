import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Copy, Link as LinkIcon, MousePointerClick, TrendingUp, Users, Wallet } from 'lucide-react';
import Alert from '../components/ui/Alert';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Icon from '../components/ui/Icon';
import PageHeader from '../components/ui/PageHeader';
import Section from '../components/ui/Section';
import useDocumentMeta from '../hooks/useDocumentMeta';
import { affiliateConfig } from '../config/affiliate';
import { fetchAffiliateSummary, requestAffiliatePayout } from '../utils/affiliateApi';

const formatDate = (iso) =>
  iso ? new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '';
const formatUsd = (amount) =>
  `$${Number(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const formatPercent = (ratio) => `${(ratio * 100).toFixed(1)}%`;

const EVENT_LABELS = { click: 'Link click', signup: 'Signup', conversion: 'Paid conversion' };

function StatCard({ icon, label, value, hint }) {
  return (
    <Card className="flex flex-col gap-3 p-6">
      <div className="flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-400">
        <Icon icon={icon} size="sm" />
        {label}
      </div>
      <p className="text-2xl font-bold text-slate-900 dark:text-white">{value}</p>
      {hint && <p className="text-xs text-slate-500 dark:text-slate-400">{hint}</p>}
    </Card>
  );
}

export default function AffiliateDashboard() {
  useDocumentMeta({
    title: 'Affiliate dashboard',
    description: 'Track your referral link performance, commissions and payouts.',
  });

  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [requesting, setRequesting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const load = async () => {
    const result = await fetchAffiliateSummary();
    setSummary(result.data);
  };

  useEffect(() => {
    let active = true;
    fetchAffiliateSummary().then((result) => {
      if (active) {
        setSummary(result.data);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summary.link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setFeedback({ variant: 'error', title: 'Copy failed', text: 'Select the link and copy it manually.' });
    }
  };

  const handlePayout = async () => {
    setFeedback(null);
    setRequesting(true);
    try {
      await requestAffiliatePayout();
      await load();
      setFeedback({
        variant: 'success',
        title: 'Payout requested',
        text: 'Your payout is now in review. You will receive a confirmation once it is processed.',
      });
    } catch (error) {
      setFeedback({ variant: 'error', title: 'Payout not available', text: error.message });
    } finally {
      setRequesting(false);
    }
  };

  if (loading) {
    return (
      <>
        <PageHeader eyebrow="Partners" title="Affiliate dashboard" />
        <Section>
          <p className="animate-pulse text-center text-sm text-slate-600 dark:text-slate-400" role="status">
            Loading your dashboard…
          </p>
        </Section>
      </>
    );
  }

  if (!summary.joined) {
    return (
      <>
        <PageHeader eyebrow="Partners" title="Affiliate dashboard" />
        <Section>
          <Card className="mx-auto flex max-w-xl flex-col items-center gap-4 p-10 text-center">
            <Icon icon={LinkIcon} size="lg" className="text-primary-600 dark:text-primary-400" />
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">You have not joined yet</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Join the affiliate program to receive your referral link and start tracking your results.
            </p>
            <Button to="/affiliates">Go to the affiliate program</Button>
          </Card>
        </Section>
      </>
    );
  }

  return (
    <>
      <PageHeader
        eyebrow="Partners"
        title="Affiliate dashboard"
        description={`Referral code ${summary.code}. Joined ${formatDate(summary.joinedAt)}.`}
      />

      <Section>
        {feedback && (
          <Alert variant={feedback.variant} title={feedback.title} className="mb-8">
            {feedback.text}
          </Alert>
        )}

        {/* Referral link */}
        <Card className="flex flex-col gap-4 p-6 sm:p-8">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Your referral link</h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Visitors who open this link are credited to you for {affiliateConfig.attributionDays} days.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              readOnly
              value={summary.link}
              aria-label="Referral link"
              onFocus={(e) => e.target.select()}
              className="block w-full rounded-xl border border-slate-400 bg-white px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
            />
            <Button variant="secondary" onClick={handleCopy} leftIcon={copied ? Check : Copy} className="sm:w-40">
              {copied ? 'Copied' : 'Copy link'}
            </Button>
          </div>
        </Card>

        {/* Funnel stats */}
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard icon={MousePointerClick} label="Clicks" value={summary.clicks} />
          <StatCard icon={Users} label="Signups" value={summary.signups} />
          <StatCard icon={TrendingUp} label="Paid conversions" value={summary.conversions} />
          <StatCard icon={TrendingUp} label="Conversion rate" value={formatPercent(summary.conversionRate)} />
        </div>

        {/* Earnings */}
        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          <StatCard icon={Wallet} label="Pending" value={formatUsd(summary.pending)} hint={`Available after a ${affiliateConfig.holdDays}-day review`} />
          <StatCard icon={Wallet} label="Approved" value={formatUsd(summary.approved)} hint={`Paid out: ${formatUsd(summary.paidOut)}`} />
          <Card className="flex flex-col justify-between gap-4 p-6">
            <div>
              <div className="flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-400">
                <Icon icon={Wallet} size="sm" />
                Available for payout
              </div>
              <p className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">{formatUsd(summary.available)}</p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Minimum payout: ${summary.minPayoutUsd}</p>
            </div>
            <Button onClick={handlePayout} disabled={!summary.canRequestPayout} loading={requesting}>
              Request payout
            </Button>
          </Card>
        </div>

        {/* Activity */}
        <Card className="mt-8 overflow-hidden p-0">
          <div className="border-b border-slate-200 px-6 py-4 dark:border-slate-800">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Referral activity</h2>
          </div>
          {summary.referrals.length === 0 ? (
            <p className="px-6 py-10 text-center text-sm text-slate-600 dark:text-slate-400">
              No activity yet. Share your link to start tracking results.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-slate-600 dark:text-slate-400">
                  <tr>
                    <th scope="col" className="px-6 py-3 font-medium">Date</th>
                    <th scope="col" className="px-6 py-3 font-medium">Event</th>
                    <th scope="col" className="px-6 py-3 font-medium">Commission</th>
                    <th scope="col" className="px-6 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {summary.referrals.map((event) => (
                    <tr key={event.id} className="text-slate-800 dark:text-slate-200">
                      <td className="whitespace-nowrap px-6 py-3">{formatDate(event.at)}</td>
                      <td className="px-6 py-3">{EVENT_LABELS[event.type]}</td>
                      <td className="whitespace-nowrap px-6 py-3">
                        {event.type === 'conversion' ? formatUsd(event.commission) : '-'}
                      </td>
                      <td className="px-6 py-3">
                        {event.type === 'conversion' ? (
                          <Badge>{event.status === 'approved' ? 'Approved' : 'Pending'}</Badge>
                        ) : (
                          'Tracked'
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {/* Payouts */}
        <Card className="mt-8 overflow-hidden p-0">
          <div className="border-b border-slate-200 px-6 py-4 dark:border-slate-800">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Payout requests</h2>
          </div>
          {summary.payouts.length === 0 ? (
            <p className="px-6 py-10 text-center text-sm text-slate-600 dark:text-slate-400">
              No payout requests yet. <Link to="/contact" className="focus-ring rounded font-semibold text-primary-700 hover:underline dark:text-primary-300">Need help with payouts?</Link>
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-slate-600 dark:text-slate-400">
                  <tr>
                    <th scope="col" className="px-6 py-3 font-medium">Date</th>
                    <th scope="col" className="px-6 py-3 font-medium">Amount</th>
                    <th scope="col" className="px-6 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {summary.payouts.map((payout) => (
                    <tr key={payout.id} className="text-slate-800 dark:text-slate-200">
                      <td className="whitespace-nowrap px-6 py-3">{formatDate(payout.date)}</td>
                      <td className="whitespace-nowrap px-6 py-3">{formatUsd(payout.amount)}</td>
                      <td className="px-6 py-3 capitalize">{payout.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </Section>
    </>
  );
}
