import { request } from './http';
import { withRateLimit } from './apiClient';

/**
 * Ticket API layer. Calls the aiTransform backend. Tickets are tied to the signed-in account
 * and only the owner can read or change them.
 */
export const fetchTickets = () => request('/support/tickets');
export const fetchTicket = (id) => request(`/support/tickets/${encodeURIComponent(id)}`);
export const submitTicket = withRateLimit('ticketCreate', (details) =>
  request('/support/tickets', { method: 'POST', body: details })
);
export const submitTicketReply = withRateLimit(
  'ticketReply',
  (id, body) => request(`/support/tickets/${encodeURIComponent(id)}/replies`, { method: 'POST', body: { body } }),
  (id) => id
);
export const updateTicketStatus = (id, status) =>
  request(`/support/tickets/${encodeURIComponent(id)}/status`, { method: 'POST', body: { status } });
