/**
 * Pricing plans.
 * TEMPORARY PRICING: replace with final plan details before launch.
 * Set `highlighted: true` on the plan you want to recommend.
 * `monthlyUsd` / `annualMonthlyUsd` drive subscription billing (null = custom, sales-led).
 * `temporary: true` shows a "Temporary pricing" label on the card; remove it when final.
 */
export const plans = [
  {
    id: 'free',
    name: 'Free',
    price: '$0',
    period: '/ month',
    description: 'For individuals exploring what AI can do.',
    features: ['Access to core AI tools', 'Limited monthly usage', '1 workspace', 'Community support'],
    cta: { label: 'Get started', to: '/signup' },
    monthlyUsd: 0,
    annualMonthlyUsd: 0,
    highlighted: false,
    temporary: true,
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '$19',
    period: '/ month',
    description: 'For professionals and growing teams that need more power.',
    features: [
      'Access to all AI tools',
      'Higher monthly usage limits',
      'Unlimited workspaces',
      'Team collaboration',
      'Usage analytics',
      'Priority email support',
    ],
    cta: { label: 'Start with Pro', to: '/signup' },
    highlighted: true,
    badge: 'Recommended',
    monthlyUsd: 19,
    annualMonthlyUsd: 15,
    temporary: true,
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 'Custom',
    period: '',
    description: 'For organizations transforming at scale.',
    features: [
      'Everything in Pro',
      'Custom usage limits',
      'SSO and advanced security controls',
      'Custom integrations',
      'Dedicated success manager',
    ],
    cta: { label: 'Contact sales', to: '/contact' },
    monthlyUsd: null,
    annualMonthlyUsd: null,
    highlighted: false,
    temporary: true,
  },
];
