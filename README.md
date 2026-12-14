---
title: aiTransform API and Website
emoji: 🚀
colorFrom: indigo
colorTo: purple
sdk: docker
app_port: 7860
pinned: false
---

# aiTransform.com — Marketing & Product Website

A production-ready, fully responsive marketing site for **aiTransform.com**, an AI tools and transformation platform.

**Stack:** React 18 (functional components + hooks) · Vite · Tailwind CSS 3 · React Router 6 · Lucide icons

---

## Quick start

> Requires **Node.js 18+** (Node 20 or newer recommended).

```bash
npm install       # install dependencies
npm run dev       # start the dev server  → http://localhost:5173
# or
npm start         # alias for `npm run dev`

npm run build     # production build → dist/
npm run preview   # preview the production build locally
```

---

## Project structure

```
aitransform-website/
├── index.html                    # HTML shell: default SEO meta, Inter font, no-flash theme script
├── package.json
├── vite.config.js
├── tailwind.config.js            # Brand palette (indigo primary, teal accent), Inter, animations
├── postcss.config.js
├── public/
│   ├── favicon.svg
│   ├── robots.txt
│   └── images/
│       └── about-illustration.svg
└── src/
    ├── main.jsx                  # Entry: ThemeProvider + BrowserRouter
    ├── App.jsx                   # Routes (lazy-loaded pages)
    ├── index.css                 # Tailwind layers + base styles, focus ring, container
    ├── config/
    │   ├── site.js               # ✏️ Company name, tagline, email, social links, default SEO
    │   └── navigation.js         # Navbar & footer links
    ├── context/
    │   └── ThemeContext.jsx      # Dark mode (system preference + persisted toggle)
    ├── data/
    │   ├── tools.js              # ✏️ AI tools list (sample data — replace)
    │   ├── pricing.js            # ✏️ Plans & prices
    │   ├── testimonials.js       # ✏️ Real testimonials only
    │   ├── faqs.js               # FAQ content
    │   ├── features.js           # "Why aiTransform" benefits
    │   └── steps.js              # "How it works" steps
    ├── hooks/
    │   ├── useForm.js            # Form state, validation, focus-first-error
    │   └── useDocumentMeta.js    # Per-page <title> and meta description
    ├── utils/
    │   ├── validation.js         # Validation rules + password strength
    │   └── api.js                # ✏️ Mock API calls — swap for your backend
    ├── components/
    │   ├── ui/                   # Reusable building blocks
    │   │   ├── Button.jsx        # Variants/sizes; renders <Link>, <a>, or <button>
    │   │   ├── Card.jsx
    │   │   ├── Section.jsx       # Section wrapper + standardized heading
    │   │   ├── Icon.jsx          # Lucide wrapper (consistent size & stroke)
    │   │   ├── IconBadge.jsx
    │   │   ├── Badge.jsx
    │   │   ├── Accordion.jsx
    │   │   ├── Alert.jsx
    │   │   ├── FormField.jsx     # Label + input/select/textarea + hint + error
    │   │   ├── PasswordField.jsx # Show/hide toggle
    │   │   ├── formStyles.js
    │   │   ├── LazyImage.jsx     # loading="lazy" + fade-in
    │   │   ├── Logo.jsx
    │   │   ├── ThemeToggle.jsx
    │   │   ├── PageHeader.jsx
    │   │   └── PageLoader.jsx
    │   ├── layout/
    │   │   ├── Layout.jsx        # Skip link, navbar, <main>, footer
    │   │   ├── Navbar.jsx        # Sticky nav + animated mobile menu
    │   │   ├── Footer.jsx
    │   │   └── ScrollManager.jsx # Smooth hash scrolling / scroll-to-top on navigation
    │   ├── sections/             # Homepage sections
    │   │   ├── Hero.jsx
    │   │   ├── HeroVisual.jsx
    │   │   ├── ToolsShowcase.jsx # Search + category filter
    │   │   ├── Features.jsx
    │   │   ├── HowItWorks.jsx
    │   │   ├── Pricing.jsx
    │   │   ├── Testimonials.jsx
    │   │   ├── FAQ.jsx
    │   │   └── CTABanner.jsx
    │   ├── tools/
    │   │   └── ToolCard.jsx
    │   ├── forms/
    │   │   └── NewsletterForm.jsx
    │   └── auth/
    │       ├── AuthCard.jsx
    │       └── PasswordStrength.jsx
    └── pages/
        ├── Home.jsx
        ├── About.jsx
        ├── Contact.jsx           # Validated contact form
        ├── Login.jsx
        ├── Signup.jsx            # Validated signup form + password strength
        └── NotFound.jsx          # 404
```

---

## Content to fill in

Search the codebase for `[Insert` to find every placeholder.

| Placeholder | File |
| --- | --- |
| Tagline | `src/config/site.js` → `tagline` |
| Contact email | `src/config/site.js` → `contactEmail` |
| Social links | `src/config/site.js` → `socialLinks` |
| Tools list (name, category, description, icon) | `src/data/tools.js` — the 12 entries there are **sample data** |
| Plan names and prices | `src/data/pricing.js` |
| Testimonials (real ones only) | `src/data/testimonials.js` — delete all entries to hide the section |
| Default meta title/description | `src/config/site.js` and `index.html` |

Also review the marketing copy in `features.js`, `faqs.js`, `pricing.js`, and the hero, so every claim matches your actual product.

---

## Features

- **Pages:** Home (Hero, Tools, Features, How it works, Pricing, Testimonials, FAQ, CTA), About, Contact, Login, Signup, 404.
- **Navigation:** `/#tools`, `/#pricing`, etc. smooth-scroll to sections from any page (offset for the sticky header). Respects `prefers-reduced-motion`.
- **Mobile menu:** animated open/close, `aria-expanded`/`aria-controls`, closes with Escape, on navigation, or when the screen resizes to desktop.
- **Dark mode:** follows the OS setting by default; the toggle saves the user's choice. An inline script stops the wrong theme from flashing on load.
- **Forms:** contact and signup forms validate on blur and on submit, focus the first invalid field, and use `aria-invalid` with `aria-describedby` error messages. Login and newsletter forms are validated too.
- **Performance:** each page is code-split with `React.lazy`, images load lazily with `loading="lazy"`, and search input is deferred with `useDeferredValue`.
- **Accessibility:** semantic landmarks, skip link, one `h1` per page, visible focus rings, labeled icon buttons, and AA-contrast color pairs.
- **SEO:** each page sets its own `<title>`, meta description, and OG tags via `useDocumentMeta`; default meta tags live in `index.html`.

---

## Connecting a backend

Every form submits through `src/utils/api.js`. Right now those functions only simulate a network delay. Replace each one with a real request, for example:

```js
export async function submitContactForm(data) {
  const res = await fetch('/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Request failed'); // shows the form's error state
  return res.json();
}
```

---

## Deployment

This is a single-page app, so your host must send unknown routes (like `/about`) to `index.html`:

- **Netlify:** add `public/_redirects` with `/*  /index.html  200`
- **Vercel:** add `vercel.json` with `{ "rewrites": [{ "source": "/(.*)", "destination": "/" }] }`
- **Nginx:** `try_files $uri /index.html;`
