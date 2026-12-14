import { Link } from 'react-router-dom';
import { CheckCircle2, HelpCircle, Mail, MessageSquare, Send } from 'lucide-react';
import Alert from '../components/ui/Alert';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import FormField from '../components/ui/FormField';
import Icon from '../components/ui/Icon';
import IconBadge from '../components/ui/IconBadge';
import PageHeader from '../components/ui/PageHeader';
import useDocumentMeta from '../hooks/useDocumentMeta';
import useForm from '../hooks/useForm';
import { siteConfig } from '../config/site';
import { submitContactForm } from '../utils/api';
import { email, maxLength, minLength, required } from '../utils/validation';

const TOPICS = ['General question', 'Sales and pricing', 'Technical support', 'Partnerships', 'Press and media'];

const initialValues = { name: '', email: '', company: '', topic: '', message: '' };

const schema = {
  name: [required('Please enter your name.'), minLength(2, 'Name must be at least 2 characters.')],
  email: [required('Please enter your email address.'), email()],
  topic: [required('Please choose a topic.')],
  message: [
    required('Please enter a message.'),
    minLength(20, 'Message must be at least 20 characters.'),
    maxLength(2000, 'Message must be 2,000 characters or fewer.'),
  ],
};

const CHANNELS = [
  {
    icon: Mail,
    title: 'Email us',
    description: 'Prefer email? Write to us directly.',
    link: { label: siteConfig.contactEmail, href: `mailto:${siteConfig.contactEmail}` },
  },
  {
    icon: HelpCircle,
    title: 'Read the FAQ',
    description: 'Quick answers to the most common questions.',
    link: { label: 'View FAQ', to: '/#faq' },
  },
  {
    icon: MessageSquare,
    title: 'Sales enquiries',
    description: 'Interested in Enterprise? Choose “Sales and pricing” as your topic.',
  },
];

const linkClasses =
  'focus-ring mt-2 inline-block break-all rounded text-sm font-semibold text-primary-700 hover:underline dark:text-primary-300';

export default function Contact() {
  useDocumentMeta({
    title: 'Contact us',
    description: `Get in touch with the ${siteConfig.name} team about our AI tools, pricing, partnerships, or support.`,
  });

  const { values, register, handleSubmit, status, submitError, reset } = useForm(initialValues, schema);
  const firstName = values.name.trim().split(' ')[0];

  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Let's talk about your AI transformation"
        description="Have a question about our tools, pricing, or partnerships? Send us a message and our team will get back to you."
      />

      <section aria-label="Contact options and form" className="py-16 sm:py-20">
        <div className="container-page grid gap-8 lg:grid-cols-3 lg:gap-10">
          {/* Alternative channels */}
          <aside aria-label="Other ways to reach us" className="space-y-4">
            {CHANNELS.map((channel) => (
              <Card key={channel.title} className="flex gap-4 p-6">
                <IconBadge icon={channel.icon} />
                <div className="min-w-0">
                  <h2 className="font-semibold text-slate-900 dark:text-white">{channel.title}</h2>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{channel.description}</p>
                  {channel.link?.href && (
                    <a href={channel.link.href} className={linkClasses}>
                      {channel.link.label}
                    </a>
                  )}
                  {channel.link?.to && (
                    <Link to={channel.link.to} className={linkClasses}>
                      {channel.link.label}
                    </Link>
                  )}
                </div>
              </Card>
            ))}
          </aside>

          {/* Form */}
          <Card className="p-6 sm:p-10 lg:col-span-2">
            {status === 'success' ? (
              <div role="status" className="flex flex-col items-center py-10 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-accent-50 text-accent-700 dark:bg-accent-500/10 dark:text-accent-300">
                  <Icon icon={CheckCircle2} size="lg" />
                </span>
                <h2 className="mt-6 text-2xl font-bold text-slate-900 dark:text-white">
                  Thanks{firstName ? `, ${firstName}` : ''}! Your message is on its way.
                </h2>
                <p className="mt-3 max-w-md text-slate-600 dark:text-slate-400">
                  We&apos;ve received your message and will reply to{' '}
                  <strong className="font-semibold text-slate-900 dark:text-white">{values.email}</strong> as soon as
                  possible.
                </p>
                <Button variant="secondary" className="mt-8" onClick={reset}>
                  Send another message
                </Button>
              </div>
            ) : (
              <form noValidate onSubmit={handleSubmit(submitContactForm)} aria-labelledby="contact-form-heading">
                <h2 id="contact-form-heading" className="text-2xl font-bold text-slate-900 dark:text-white">
                  Send us a message
                </h2>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                  Fields marked with an asterisk (*) are required.
                </p>

                {status === 'error' && (
                  <Alert variant="error" title="We couldn't send your message" className="mt-6">
                    {submitError || 'Please check your connection and try again.'}
                  </Alert>
                )}

                <div className="mt-8 grid gap-6 sm:grid-cols-2">
                  <FormField id="contact-name" label="Full name" autoComplete="name" required {...register('name')} />
                  <FormField
                    id="contact-email"
                    label="Email address"
                    type="email"
                    autoComplete="email"
                    placeholder="you@company.com"
                    required
                    {...register('email')}
                  />
                  <FormField
                    id="contact-company"
                    label="Company"
                    autoComplete="organization"
                    {...register('company')}
                  />
                  <FormField id="contact-topic" as="select" label="Topic" required {...register('topic')}>
                    <option value="">Select a topic</option>
                    {TOPICS.map((topic) => (
                      <option key={topic} value={topic}>
                        {topic}
                      </option>
                    ))}
                  </FormField>
                  <FormField
                    id="contact-message"
                    as="textarea"
                    label="Message"
                    rows={6}
                    placeholder="Tell us how we can help…"
                    hint={`${values.message.trim().length}/2000 characters (minimum 20)`}
                    required
                    className="sm:col-span-2"
                    {...register('message')}
                  />
                </div>

                <Button
                  type="submit"
                  size="lg"
                  loading={status === 'submitting'}
                  rightIcon={status === 'submitting' ? undefined : Send}
                  className="mt-8 w-full sm:w-auto"
                >
                  {status === 'submitting' ? 'Sending…' : 'Send message'}
                </Button>
              </form>
            )}
          </Card>
        </div>
      </section>
    </>
  );
}
