/**
 * Support ticket settings.
 * Adjust categories, priorities and response targets to match the support team's commitments.
 */
export const SUPPORT_CATEGORIES = ['Billing and payments', 'Subscription changes', 'Technical issue', 'Affiliate program', 'Account and login', 'Other'];

export const SUPPORT_PRIORITIES = {
  low: { label: 'Low', responseHours: 72 },
  normal: { label: 'Normal', responseHours: 48 },
  high: { label: 'High', responseHours: 24 },
};

export const TICKET_STATUSES = {
  open: { label: 'Open', hint: 'Waiting for our team' },
  awaiting_customer: { label: 'Awaiting your reply', hint: 'Our team has replied' },
  resolved: { label: 'Resolved', hint: 'Marked as resolved' },
  closed: { label: 'Closed', hint: 'No further replies' },
};

/** Maximum number of tickets a customer can have in an open state at once. */
export const MAX_OPEN_TICKETS = 5;
