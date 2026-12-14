import { Github, Linkedin, Twitter, Youtube } from 'lucide-react';

/**
 * Global site content.
 * 👉 Replace the bracketed placeholders with your real content.
 */
export const siteConfig = {
  name: 'aiTransform.com',
  tagline: '[Insert tagline]',
  url: 'https://aitransform.com',
  contactEmail: '[Insert email]',

  // Default SEO metadata (individual pages override these via useDocumentMeta).
  defaultTitle: 'aiTransform.com — AI Tools & Business Transformation Platform',
  defaultDescription:
    'aiTransform.com brings powerful AI tools for writing, design, analytics, and automation together in one secure platform to help businesses transform faster.',
};

/** Social profiles shown in the footer. */
export const socialLinks = [
  { label: 'X (Twitter)', href: '[Insert link]', icon: Twitter },
  { label: 'LinkedIn', href: '[Insert link]', icon: Linkedin },
  { label: 'GitHub', href: '[Insert link]', icon: Github },
  { label: 'YouTube', href: '[Insert link]', icon: Youtube },
];
