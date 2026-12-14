import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Clock, LifeBuoy, Ticket } from 'lucide-react';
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
import { MAX_OPEN_TICKETS, SUPPORT_CATEGORIES, SUPPORT_PRIORITIES, TICKET_STATUSES } from '../config/support';
import { fetchTickets, submitTicket } from '../utils/ticketApi';
import { maxLength, minLength, required } from '../utils/validation';

const initialValues = { subject: '', category: '', priority: 'normal', message: '' };

const schema = {
  subject: [
    required('Please enter a subject for your ticket.'),
    minLength(5, 'Subject must be at least 5 characters.'),
    maxLength(120, 'Subject must be 120 characters or fewer.'),
  ],
  category: [required('Please choose a category.')],
  priority: [required('Please choose a priority.')],
  message: [
    required('Please describe your issue.'),
    minLength(20, 'Please give us at least 20 characters so we can help.'),
    maxLength(2000, 'Message must be 2,000 characters or fewer.'),
  ],
};

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

const selectClass =
  'block w-full rounded-xl border border-slate-400 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm focus:border-primary-600 focus:outline-none focus:ring-4 focus:ring-primary-500/20 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100';

export default function Support() {
  useDocumentMeta({
    title: 'Support center',
    description: 'Open a support ticket and track replies from the aiTransform.com team.',
  });

  const navigate = useNavigate();
  const [tickets, setTickets] = useState([]);
  const [counts, setCounts] = useState({ total: 0, open: 0, resolved: 0, closed: 0 });
  const [loading, setLoading] = useState(true);
  const [formError, setFormError] = useState('');

  const loadTickets = async () => {
    const result = await fetchTickets();
    setTickets(result.data.tickets);
    setCounts(result.data.counts);
  };

  useEffect(() => {
    let active = true;
    fetchTickets().then((result) => {
      if (!active) return;
      setTickets(result.data.tickets);
      setCounts(result.data.counts);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const { values, register, handleSubmit, status, reset } = useForm(initialValues, schema);
  const messageLength = values.message.trim().length;

  const onValid = async (formValues) => {
    setFormError('');
    try {
      const result = await submitTicket(formValues);
      reset();
      navigate(`/support/${result.data.id}`);
    } catch (error) {
      setFormError(error.message);
      throw error;
    }
  };

  const atLimit = counts.open >= MAX_OPEN_TICKETS;

  return (
    <>
      <PageHeader
        eyebrow="Support"
        title="Support center"
        description="Open a ticket, track our replies and follow each request to resolution."
      />

      <Section>
        {/* Stats */}
        <div className="grid gap-6 sm:grid-cols-3">
          {[
            { label: 'Open tickets', value: counts.open },
            { label: 'Resolved', value: counts.resolved },
            { label: 'Closed', value: counts.closed },
          ].map((item) => (
            <Card key={item.label} className="flex flex-col gap-2 p-6">
              <p className="text-sm font-medium text-slate-600 dark:text-slate-400">{item.label}</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{item.value}</p>
            </Card>
          ))}
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-5">
          {/* New ticket form */}
          <Card className="p-6 sm:p-8 lg:col-span-2">
            <div className="mb-6 flex items-center gap-3">
              <Icon icon={LifeBuoy} className="text-primary-600 dark:text-primary-400" />
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Open a new ticket</h2>
            </div>

            {atLimit ? (
              <Alert variant="error" title="Open ticket limit reached">
                You have {counts.open} open tickets, the maximum is {MAX_OPEN_TICKETS}. Resolve an existing ticket to open another.
              </Alert>
            ) : (
              <form noValidate onSubmit={handleSubmit(onValid)} className="space-y-5">
                {status === 'error' && formError && (
                  <Alert variant="error" title="We couldn't open your ticket">
                    {formError}
                  </Alert>
                )}
                <FormField id="ticket-subject" label="Subject" required placeholder="Briefly describe the issue" {...register('subject')} />
                <FormField id="ticket-category" as="select" label="Category" required {...register('category')}>
                  <option value="">Select a category</option>
                  {SUPPORT_CATEGORIES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </FormField>
                <div>
                  <label htmlFor="ticket-priority" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
                    Priority <span className="text-red-700 dark:text-red-400" aria-hidden="true">*</span>
                  </label>
                  <select id="ticket-priority" className={`${selectClass} mt-1.5`} {...register('priority')}>
                    {Object.entries(SUPPORT_PRIORITIES).map(([key, item]) => (
                      <option key={key} value={key}>
                        {item.label} (response within {item.responseHours} hours)
                      </option>
                    ))}
                  </select>
                </div>
                <FormField
                  id="ticket-message"
                  as="textarea"
                  label="Describe your issue"
                  rows={6}
                  required
                  placeholder="Include what you were doing, what happened, and any error messages."
                  hint={`${messageLength}/2000 characters (minimum 20)`}
                  {...register('message')}
                />
                <Button type="submit" fullWidth loading={status === 'submitting'}>
                  {status === 'submitting' ? 'Opening ticket…' : 'Open ticket'}
                </Button>
              </form>
            )}
          </Card>

          {/* Ticket list */}
          <Card className="overflow-hidden p-0 lg:col-span-3">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Your tickets</h2>
              <span className="text-sm text-slate-600 dark:text-slate-400">{counts.total} total</span>
            </div>

            {loading ? (
              <p className="animate-pulse px-6 py-10 text-center text-sm text-slate-600 dark:text-slate-400" role="status">
                Loading tickets…
              </p>
            ) : tickets.length === 0 ? (
              <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
                <Icon icon={Ticket} size="lg" className="text-slate-500 dark:text-slate-400" />
                <p className="text-sm text-slate-600 dark:text-slate-400">You have no tickets yet. Open one to get help from our team.</p>
              </div>
            ) : (
              <ul className="divide-y divide-slate-200 dark:divide-slate-800">
                {tickets.map((ticket) => (
                  <li key={ticket.id}>
                    <Link
                      to={`/support/${ticket.id}`}
                      className="focus-ring flex flex-col gap-2 px-6 py-4 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/60 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          {ticket.id} · {ticket.category}
                        </p>
                        <p className="mt-0.5 truncate font-semibold text-slate-900 dark:text-white">{ticket.subject}</p>
                        <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                          <Icon icon={Clock} size="sm" />
                          Updated {formatDate(ticket.updatedAt)}
                        </p>
                      </div>
                      <Badge>{TICKET_STATUSES[ticket.status]?.label ?? ticket.status}</Badge>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        <p className="mt-8 text-center text-sm text-slate-600 dark:text-slate-400">
          Prefer another channel? <Link to="/contact" className="focus-ring rounded font-semibold text-primary-700 hover:underline dark:text-primary-300">Contact us</Link> for sales or partnership questions.
        </p>
      </Section>
    </>
  );
}
