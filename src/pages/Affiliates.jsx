import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Gift, MousePointerClick, Wallet } from 'lucide-react';
import Alert from '../components/ui/Alert';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Icon from '../components/ui/Icon';
import IconBadge from '../components/ui/IconBadge';
import PageHeader from '../components/ui/PageHeader';
import Section from '../components/ui/Section';
import useDocumentMeta from '../hooks/useDocumentMeta';
import { affiliateConfig } from '../config/affiliate';
import { fetchAffiliateSummary, joinAffiliateProgram } from '../utils/affiliateApi';

const BENEFITS = [
  {
    icon: Gift,
    title: `${Math.round(affiliateConfig.commissionRate * 100)}% commission`,
    text: 'Earn a share of the first paid subscription invoice of every customer you refer.',
  },
  {
    icon: MousePointerClick,
    title: `${affiliateConfig.attributionDays}-day referral window`,
    text: 'A visitor who arrives through your link is credited to you for thirty days, including signup and upgrade.',
  },
  {
    icon: Wallet,
    title: `$${affiliateConfig.minPayoutUsd} minimum payout`,
    text: `Approved earnings are paid out once they reach $${affiliateConfig.minPayoutUsd}. Commissions are approved after a ${affiliateConfig.holdDays}-day review period.`,
  },
];

const STEPS = [
  'Join the program and receive your unique referral code.',
  'Share your referral link on your website, newsletter or social channels.',
  'Track clicks, signups and conversions, then request a payout when your balance is eligible.',
];

export default function Affiliates() {
  useDocumentMeta({
    title: 'Affiliate program',
    description: 'Join the aiTransform.com affiliate program and earn commission on every paid subscription you refer.',
  });

  const navigate = useNavigate();
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState('');
  const [alreadyJoined, setAlreadyJoined] = useState(false);

  useEffect(() => {
    fetchAffiliateSummary()
      .then((result) => setAlreadyJoined(Boolean(result.data.joined)))
      .catch(() => setAlreadyJoined(false)); // Signed out: show the join button.
  }, []);

  const handleJoin = async () => {
    setError('');
    setJoining(true);
    try {
      await joinAffiliateProgram();
      navigate('/affiliates/dashboard');
    } catch (err) {
      if (err.status === 401) {
        navigate('/login');
        return;
      }
      setError('We could not complete your enrolment. Please try again.');
      setJoining(false);
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Partners"
        title="Affiliate program"
        description="Share aiTransform.com with your audience and earn commission on every paid subscription you bring in."
      >
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {alreadyJoined ? (
            <Button to="/affiliates/dashboard" size="lg">
              Go to my dashboard
            </Button>
          ) : (
            <Button size="lg" onClick={handleJoin} loading={joining}>
              {joining ? 'Joining…' : 'Join the program'}
            </Button>
          )}
        </div>
      </PageHeader>

      <Section>
        {error && (
          <Alert variant="error" title="Enrolment failed" className="mx-auto mb-8 max-w-xl">
            {error}
          </Alert>
        )}

        <div className="grid gap-6 md:grid-cols-3">
          {BENEFITS.map((benefit) => (
            <Card key={benefit.title} className="flex flex-col gap-4 p-6">
              <IconBadge icon={benefit.icon} />
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{benefit.title}</h2>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">{benefit.text}</p>
            </Card>
          ))}
        </div>

        <div className="mx-auto mt-16 max-w-3xl">
          <h2 className="text-center text-2xl font-bold text-slate-900 dark:text-white">How it works</h2>
          <ol className="mt-8 space-y-4">
            {STEPS.map((step, index) => (
              <li key={step} className="flex gap-4">
                <span className="inline-flex h-8 w-8 flex-none items-center justify-center rounded-full bg-primary-600 text-sm font-semibold text-white">
                  {index + 1}
                </span>
                <p className="pt-1 text-slate-700 dark:text-slate-300">{step}</p>
              </li>
            ))}
          </ol>

          <Card className="mt-12 flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <Icon icon={Gift} className="mt-0.5 text-primary-600 dark:text-primary-400" />
              <p className="text-sm text-slate-700 dark:text-slate-300">
                Have questions about the program? <Link to="/contact" className="focus-ring rounded font-semibold text-primary-700 hover:underline dark:text-primary-300">Contact our partnerships team</Link>.
              </p>
            </div>
          </Card>
        </div>
      </Section>
    </>
  );
}
