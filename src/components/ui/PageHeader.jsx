/** Top-of-page header used on inner pages (About, Contact). Contains the page's single <h1>. */
export default function PageHeader({ eyebrow, title, description, children }) {
  return (
    <section className="relative isolate overflow-hidden border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900/40">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-b from-primary-50/80 to-transparent dark:from-primary-950/40"
      />
      <div
        aria-hidden="true"
        className="absolute -top-24 right-0 -z-10 h-72 w-72 rounded-full bg-accent-200/40 blur-3xl dark:bg-accent-900/20"
      />
      <div className="container-page animate-fade-in-up py-16 text-center sm:py-20">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 className="mx-auto mt-3 max-w-3xl text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
          {title}
        </h1>
        {description && (
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-slate-600 dark:text-slate-400">
            {description}
          </p>
        )}
        {children}
      </div>
    </section>
  );
}
