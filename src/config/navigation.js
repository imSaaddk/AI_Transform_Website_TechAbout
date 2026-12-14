/** Primary navigation (navbar). Hash links scroll to sections on the homepage. */
export const mainNav = [
  { label: 'Home', to: '/' },
  { label: 'Tools', to: '/#tools' },
  { label: 'Pricing', to: '/#pricing' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

/** Footer link columns. */
export const footerNav = [
  {
    title: 'Product',
    links: [
      { label: 'AI Tools', to: '/#tools' },
      { label: 'Features', to: '/#features' },
      { label: 'How it works', to: '/#how-it-works' },
      { label: 'Pricing', to: '/#pricing' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About', to: '/about' },
      { label: 'Contact', to: '/contact' },
      { label: 'FAQ', to: '/#faq' },
      { label: 'Affiliate program', to: '/affiliates' },
    ],
  },
  {
    title: 'Account',
    links: [
      { label: 'Log in', to: '/login' },
      { label: 'Sign up', to: '/signup' },
      { label: 'Subscription', to: '/account/subscription' },
      { label: 'Support tickets', to: '/support' },
    ],
  },
];
