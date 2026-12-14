import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Clock, Send } from 'lucide-react';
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
import { SUPPORT_PRIORITIES, TICKET_STATUSES } from '../config/support';
import { fetchTicket, submitTicketReply, updateTicketStatus } from '../utils/ticketApi';
import { maxLength, minLength, required } from '../utils/validation';

const replySchema = {
  body: [
    required('Please write your reply.'),
    minLength(10, 'Your reply must be at least 10 characters.'),
    maxLength(2000, 'Replies must be 2,000 characters or fewer.'),
  ],
};

const formatDateTime = (iso) =>
  new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });

const AUTHOR_LABELS = { customer: 'You', support: 'Support team', system: 'System' };

function MessageBubble({ message }) {
  if (message.author === 'system') {
    return (
      <p className="mx-auto max-w-md rounded-full bg-slate-100 px-4 py-2 text-center text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-400">
        {message.body} <span className="opacity-70">· {formatDateTime(message.at)}</span>
      </p>
    );
  }
  const mine = message.author === 'customer';
  return (
    <div className={`flex flex-col gap-1 ${mine ? 'items-end' : 'items-start'}`}>
      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
        {AUTHOR_LABELS[message.author]} · {formatDateTime(message.at)}
      </span>
      <p
        className={`max-w-[85%] whitespace-pre-line rounded-2xl px-4 py-3 text-sm leading-relaxed ${
          mine
            ? 'rounded-br-sm bg-primary-600 text-white'
            : 'rounded-bl-sm bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100'
        }`}
      >
        {message.body}
      </p>
    </div>
  );
}

export default function SupportTicket() {
  const { ticketId } = useParams();
  const [ticket, setTicket] = useState(undefined); // undefined = loading, null = not found
  const [actionError, setActionError] = useState('');
  const [actionBusy, setActionBusy] = useState(null);

  useDocumentMeta({
    title: ticket ? `${ticket.id}: ${ticket.subject}` : 'Support ticket',
    description: 'View your support ticket conversation and reply to our team.',
  });

  useEffect(() => {
    let active = true;
    fetchTicket(ticketId).then((result) => {
      if (active) setTicket(result.data);
    });
    return () => {
      active = false;
    };
  }, [ticketId]);

  const { values, register, handleSubmit, status, reset } = useForm({ body: '' }, replySchema);
  const isClosed = ticket?.status === 'closed';

  const onReply = async (formValues) => {
    setActionError('');
    try {
      const result = await submitTicketReply(ticketId, formValues.body);
      setTicket(result.data);
      reset();
    } catch (error) {
      setActionError(error.message);
      throw error;
    }
  };

  const changeStatus = async (nextStatus) => {
    setActionError('');
    setActionBusy(nextStatus);
    try {
      const result = await updateTicketStatus(ticketId, nextStatus);
      setTicket(result.data);
    } catch (error) {
      setActionError(error.message);
    } finally {
      setActionBusy(null);
    }
  };

  if (ticket === undefined) {
    return (
      <>
        <PageHeader eyebrow="Support" title="Loading ticket" />
        <Section>
          <p className="animate-pulse text-center text-sm text-slate-600 dark:text-slate-400" role="status">
            Loading your ticket…
          </p>
        </Section>
      </>
    );
  }

  if (ticket === null) {
    return (
      <>
        <PageHeader eyebrow="Support" title="Ticket not found" />
        <Section>
          <Card className="mx-auto flex max-w-xl flex-col items-center gap-4 p-10 text-center">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              We could not find this ticket. Check the ticket number or return to your support center.
            </p>
            <Button to="/support" variant="secondary" leftIcon={ArrowLeft}>
              Back to support center
            </Button>
          </Card>
        </Section>
      </>
    );
  }

  const priority = SUPPORT_PRIORITIES[ticket.priority];
  const statusInfo = TICKET_STATUSES[ticket.status];

  return (
    <>
      <PageHeader eyebrow={`${ticket.id} · ${ticket.category}`} title={ticket.subject} />

      <Section>
        <Link to="/support" className="focus-ring mb-6 inline-flex items-center gap-2 rounded text-sm font-semibold text-primary-700 hover:underline dark:text-primary-300">
          <Icon icon={ArrowLeft} size="sm" />
          All tickets
        </Link>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Conversation */}
          <Card className="flex flex-col p-0 lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <Badge>{statusInfo?.label ?? ticket.status}</Badge>
                <span className="text-sm text-slate-600 dark:text-slate-400">{statusInfo?.hint}</span>
              </div>
            </div>

            <div className="flex flex-1 flex-col gap-5 px-6 py-6" aria-live="polite">
              {ticket.messages.map((message) => (
                <MessageBubble key={message.id} message={message} />
              ))}
            </div>

            <div className="border-t border-slate-200 p-6 dark:border-slate-800">
              {isClosed ? (
                <Alert title="This ticket is closed">
                  Reopen the ticket if you need further help. Replies are not accepted on closed tickets.
                </Alert>
              ) : (
                <form noValidate onSubmit={handleSubmit(onReply)} className="space-y-4">
                  {status === 'error' && actionError && (
                    <Alert variant="error" title="Your reply was not sent">
                      {actionError}
                    </Alert>
                  )}
                  <FormField
                    id="ticket-reply"
                    as="textarea"
                    label="Your reply"
                    rows={4}
                    placeholder="Add details or answer our questions…"
                    hint={`${values.body.trim().length}/2000 characters (minimum 10)`}
                    {...register('body')}
                  />
                  <div className="flex justify-end">
                    <Button type="submit" loading={status === 'submitting'} leftIcon={Send}>
                      {status === 'submitting' ? 'Sending…' : 'Send reply'}
                    </Button>
                  </div>
                </form>
              )}
            </div>
          </Card>

          {/* Details and actions */}
          <div className="flex flex-col gap-6">
            <Card className="flex flex-col gap-4 p-6">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Ticket details</h2>
              <dl className="space-y-3 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-600 dark:text-slate-400">Ticket</dt>
                  <dd className="font-medium text-slate-900 dark:text-white">{ticket.id}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-600 dark:text-slate-400">Category</dt>
                  <dd className="text-right font-medium text-slate-900 dark:text-white">{ticket.category}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-600 dark:text-slate-400">Priority</dt>
                  <dd className="font-medium text-slate-900 dark:text-white">{priority?.label}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-600 dark:text-slate-400">Opened</dt>
                  <dd className="text-right font-medium text-slate-900 dark:text-white">{formatDateTime(ticket.createdAt)}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-600 dark:text-slate-400">Last update</dt>
                  <dd className="text-right font-medium text-slate-900 dark:text-white">{formatDateTime(ticket.updatedAt)}</dd>
                </div>
              </dl>
              {ticket.status === 'open' && (
                <p className="flex items-start gap-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-600 dark:bg-slate-800/60 dark:text-slate-400">
                  <Icon icon={Clock} size="sm" className="mt-0.5 flex-none" />
                  Our team aims to respond within {priority?.responseHours} hours.
                </p>
              )}
            </Card>

            <Card className="flex flex-col gap-3 p-6">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Actions</h2>
              {actionError && status !== 'error' && (
                <Alert variant="error" title="Action not completed">
                  {actionError}
                </Alert>
              )}
              {(ticket.status === 'open' || ticket.status === 'awaiting_customer') && (
                <Button
                  variant="secondary"
                  leftIcon={CheckCircle2}
                  onClick={() => changeStatus('resolved')}
                  loading={actionBusy === 'resolved'}
                  fullWidth
                >
                  Mark as resolved
                </Button>
              )}
              {ticket.status === 'resolved' && (
                <Button onClick={() => changeStatus('open')} loading={actionBusy === 'open'} fullWidth>
                  Reopen ticket
                </Button>
              )}
              {ticket.status !== 'closed' && (
                <Button variant="ghost" onClick={() => changeStatus('closed')} loading={actionBusy === 'closed'} fullWidth>
                  Close ticket
                </Button>
              )}
              {ticket.status === 'closed' && (
                <Button onClick={() => changeStatus('open')} loading={actionBusy === 'open'} fullWidth>
                  Reopen ticket
                </Button>
              )}
            </Card>
          </div>
        </div>
      </Section>
    </>
  );
}
