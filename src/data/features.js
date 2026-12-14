import { Gauge, LayoutGrid, Plug, ShieldCheck, TrendingUp, Users } from 'lucide-react';

/** "Why aiTransform" benefits. */
export const features = [
  {
    title: 'All your AI in one place',
    description:
      'Access a growing library of AI tools from a single dashboard — no more juggling subscriptions, logins, and browser tabs.',
    icon: LayoutGrid,
  },
  {
    title: 'Secure by design',
    description:
      'Role-based access, admin controls, and privacy-first data handling keep your sensitive information protected.',
    icon: ShieldCheck,
  },
  {
    title: 'Fast, reliable results',
    description: 'Optimized models and infrastructure deliver high-quality output in seconds, even at scale.',
    icon: Gauge,
  },
  {
    title: 'Built for teams',
    description: 'Share workspaces, templates, and results so everyone on your team benefits from what works.',
    icon: Users,
  },
  {
    title: 'Seamless integrations',
    description: 'Connect the apps you already use and bring AI into existing workflows without disruption.',
    icon: Plug,
  },
  {
    title: 'Measurable impact',
    description: 'Track usage and outcomes to see exactly how AI is saving time and driving growth.',
    icon: TrendingUp,
  },
];
