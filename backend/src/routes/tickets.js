import express from 'express';
import { HttpError } from '../lib/errors.js';
import { MAX_OPEN_TICKETS, SUPPORT_CATEGORIES, SUPPORT_PRIORITIES } from '../lib/catalog.js';
import { assertValid, clean, rules } from '../lib/validate.js';
import { randomId } from '../lib/security.js';
import { requireAuth } from '../middleware/session.js';

const OPEN_STATUSES = ['open', 'awaiting_customer'];
const TRANSITIONS = {
  resolved: ['open', 'awaiting_customer'],
  closed: ['open', 'awaiting_customer', 'resolved'],
  open: ['resolved', 'closed'],
};
const STATUS_MESSAGES = {
  resolved: 'Ticket marked as resolved.',
  closed: 'Ticket closed.',
  open: 'Ticket reopened.',
};

const toPublic = ({ userId, ...ticket }) => ticket;
const newMessage = (author, body) => ({ id: randomId('msg'), author, body, at: new Date().toISOString() });
const countTickets = (tickets) => ({
  total: tickets.length,
  open: tickets.filter((t) => OPEN_STATUSES.includes(t.status)).length,
  resolved: tickets.filter((t) => t.status === 'resolved').length,
  closed: tickets.filter((t) => t.status === 'closed').length,
});

export function ticketsRouter({ db, limiters }) {
  const router = express.Router();
  router.use(requireAuth);

  const ownTickets = (req) => db.data.tickets.filter((ticket) => ticket.userId === req.user.id);

  const findOwnTicket = (req) => {
    const ticket = db.data.tickets.find((item) => item.id === req.params.id && item.userId === req.user.id);
    if (!ticket) throw new HttpError(404, 'This ticket could not be found.', { code: 'not_found' });
    return ticket;
  };

  router.get('/', (req, res) => {
    const tickets = ownTickets(req)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .map(toPublic);
    res.json({ ok: true, data: { tickets, counts: countTickets(tickets) } });
  });

  router.post('/', limiters.ticketCreate, (req, res) => {
    const body = req.body ?? {};
    const subject = clean(body.subject, 120);
    const category = clean(body.category, 80);
    const priority = clean(body.priority, 20) || 'normal';
    const message = clean(body.message, 2000);

    assertValid({
      subject: rules.minLength(5, 'Subject must be at least 5 characters.')(subject),
      category: rules.oneOf(SUPPORT_CATEGORIES, 'Please choose a category.')(category),
      priority: rules.oneOf(Object.keys(SUPPORT_PRIORITIES), 'Please choose a priority.')(priority),
      message: rules.minLength(20, 'Please give us at least 20 characters so we can help.')(message),
    });

    const openCount = ownTickets(req).filter((t) => OPEN_STATUSES.includes(t.status)).length;
    if (openCount >= MAX_OPEN_TICKETS) {
      throw new HttpError(
        409,
        `You already have ${MAX_OPEN_TICKETS} open tickets. Please resolve an existing ticket before opening a new one.`,
        { code: 'too_many_open' }
      );
    }

    db.data.counters.ticket += 1;
    const now = new Date().toISOString();
    const responseHours = SUPPORT_PRIORITIES[priority].responseHours;
    const ticket = {
      id: `TKT-${db.data.counters.ticket}`,
      userId: req.user.id,
      subject,
      category,
      priority,
      status: 'open',
      createdAt: now,
      updatedAt: now,
      messages: [
        newMessage('customer', message),
        newMessage('system', `Thank you for contacting us. Our team usually responds within ${responseHours} hours.`),
      ],
    };
    db.data.tickets.push(ticket);
    db.save();
    res.status(201).json({ ok: true, data: toPublic(ticket) });
  });

  router.get('/:id', (req, res) => {
    res.json({ ok: true, data: toPublic(findOwnTicket(req)) });
  });

  router.post('/:id/replies', limiters.ticketReply, (req, res) => {
    const ticket = findOwnTicket(req);
    const body = clean(req.body?.body, 2000);
    assertValid({
      body: rules.minLength(10, 'Your reply must be at least 10 characters.')(body),
    });
    if (ticket.status === 'closed') {
      throw new HttpError(409, 'This ticket is closed. Reopen it to send a reply.', { code: 'ticket_closed' });
    }

    ticket.messages.push(newMessage('customer', body));
    ticket.status = 'open';
    ticket.updatedAt = new Date().toISOString();
    db.save();
    res.json({ ok: true, data: toPublic(ticket) });
  });

  router.post('/:id/status', (req, res) => {
    const ticket = findOwnTicket(req);
    const next = clean(req.body?.status, 30);
    const allowed = Object.hasOwn(TRANSITIONS, next) ? TRANSITIONS[next] : [];
    if (!allowed.includes(ticket.status)) {
      throw new HttpError(409, 'This status change is not available for the ticket in its current state.', {
        code: 'invalid_transition',
      });
    }

    ticket.messages.push(newMessage('system', STATUS_MESSAGES[next]));
    ticket.status = next;
    ticket.updatedAt = new Date().toISOString();
    db.save();
    res.json({ ok: true, data: toPublic(ticket) });
  });

  return router;
}
