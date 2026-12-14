import { useId } from 'react';

/**
 * Page section with an optional standardized header (eyebrow, heading, description).
 * The heading is linked to the section via aria-labelledby for screen-reader landmarks.
 */
export default function Section({
  id,
  eyebrow,
  title,
  description,
  align = 'center',
  muted = false,
  headingLevel = 2,
  className = '',
  children,
}) {
  const autoId = useId();
  const headingId = `${id ?? autoId}-heading`;
  const Heading = `h${headingLevel}`;
  const hasHeader = Boolean(eyebrow || title || description);

  return (
    <section
      id={id}
      aria-labelledby={title ? headingId : undefined}
      className={[
        'scroll-mt-16 py-20 sm:py-24',
        muted ? 'bg-white dark:bg-slate-900/40' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="container-page">
        {hasHeader && (
          <header className={`mb-12 max-w-2xl sm:mb-16 ${align === 'center' ? 'mx-auto text-center' : ''}`}>
            {eyebrow && <p className="eyebrow">{eyebrow}</p>}
            {title && (
              <Heading
                id={headingId}
                className="mt-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl"
              >
                {title}
              </Heading>
            )}
            {description && (
              <p className="mt-4 text-lg leading-relaxed text-slate-600 dark:text-slate-400">{description}</p>
            )}
          </header>
        )}
        {children}
      </div>
    </section>
  );
}
