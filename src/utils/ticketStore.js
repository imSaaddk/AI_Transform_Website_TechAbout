import { SUPPORT_PRIORITIES, MAX_OPEN_TICKETS } from '../config/support';

/**
 * Support ticket store.
 * Keeps tickets and their message threads in localStorage so the flows work end-to-end in this
 * front-end build. Production needs a backend: tickets must be tied to the authenticated account,
 * support staff replies must come from a staff console, and customers must receive email notifications.
 */

const KEY = 'aitransform.tickets';
const OPEN_STATUSES = ['open', 'awaiting_customer'];
const ID_START = 1000;

const readTickets = () => {
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const writeTickets = (tickets) => {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(tickets));
  } catch {
    // Storage unavailable: the in-memory response still works for this session.
  }
  return tickets;
};

let messageSeq = 0;
const newMessage = (author, body) => {
  messageSeq += 1;
  return { id: `msg_${Date.now()}_${messageSeq}`, author, body, at: new Date().toISOString() };
};

export const isOpenStatus = (status) => OPEN_STATUSES.includes(status);

export function listTickets() {
  return [...readTickets()].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
}

export function getTicket(id) {
  return readTickets().find((ticket) => ticket.id === id) ?? null;
}

export function createTicket({ subject, category, priority, message }) {
  const tickets = readTickets();
  const openCount = tickets.filter((ticket) => isOpenStatus(ticket.status)).length;
  if (openCount >= MAX_OPEN_TICKETS) {
    throw new Error(
      `You already have ${MAX_OPEN_TICKETS} open tickets. Please resolve an existing ticket before opening a new one.`
    );
  }

  const now = new Date().toISOString();
  const responseHours = SUPPORT_PRIORITIES[priority]?.responseHours ?? 48;
  const ticket = {
    id: `TKT-${ID_START + tickets.length + 1}`,
    subject: subject.trim(),
    category,
    priority,
    status: 'open',
    createdAt: now,
    updatedAt: now,
    messages: [
      newMessage('customer', message.trim()),
      newMessage('system', `Thank you for contacting us. Our team usually responds within ${responseHours} hours.`),
    ],
  };
  writeTickets([ticket, ...tickets]);
  return ticket;
}

export function replyToTicket(id, body) {
  const tickets = readTickets();
  const ticket = tickets.find((item) => item.id === id);
  if (!ticket) throw new Error('This ticket could not be found.');
  if (ticket.status === 'closed') throw new Error('This ticket is closed. Reopen it to send a reply.');

  const now = new Date().toISOString();
  const updated = {
    ...ticket,
    status: 'open',
    updatedAt: now,
    messages: [...ticket.messages, newMessage('customer', body.trim())],
  };
  writeTickets(tickets.map((item) => (item.id === id ? updated : item)));
  return updated;
}

const ALLOWED_TRANSITIONS = {
  resolved: ['open', 'awaiting_customer'],
  closed: ['open', 'awaiting_customer', 'resolved'],
  open: ['resolved', 'closed'],
};

export function changeTicketStatus(id, nextStatus) {
  const tickets = readTickets();
  const ticket = tickets.find((item) => item.id === id);
  if (!ticket) throw new Error('This ticket could not be found.');

  const allowed = ALLOWED_TRANSITIONS[nextStatus] ?? [];
  if (!allowed.includes(ticket.status)) {
    throw new Error('This status change is not available for the ticket in its current state.');
  }

  const labels = { resolved: 'Ticket marked as resolved.', closed: 'Ticket closed.', open: 'Ticket reopened.' };
  const now = new Date().toISOString();
  const updated = {
    ...ticket,
    status: nextStatus,
    updatedAt: now,
    messages: [...ticket.messages, newMessage('system', labels[nextStatus])],
  };
  writeTickets(tickets.map((item) => (item.id === id ? updated : item)));
  return updated;
}

export function getTicketCounts() {
  const tickets = readTickets();
  return {
    total: tickets.length,
    open: tickets.filter((ticket) => isOpenStatus(ticket.status)).length,
    resolved: tickets.filter((ticket) => ticket.status === 'resolved').length,
    closed: tickets.filter((ticket) => ticket.status === 'closed').length,
  };
}
