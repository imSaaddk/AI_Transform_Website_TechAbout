import Card from '../ui/Card';
import Logo from '../ui/Logo';

/** Centered card layout shared by the Login and Signup pages. */
export default function AuthCard({ title, subtitle, children, footer }) {
  return (
    <section className="relative isolate flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden px-4 py-16">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-32 left-1/2 h-[28rem] w-[28rem] -translate-x-1/2 rounded-full bg-primary-200/50 blur-3xl dark:bg-primary-900/30" />
        <div className="absolute bottom-0 right-10 h-64 w-64 rounded-full bg-accent-200/40 blur-3xl dark:bg-accent-900/20" />
      </div>

      <Card className="w-full max-w-md animate-fade-in-up p-8 shadow-xl sm:p-10">
        <div className="mb-8 text-center">
          <Logo />
          <h1 className="mt-6 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{title}</h1>
          {subtitle && <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{subtitle}</p>}
        </div>
        {children}
        {footer && <p className="mt-8 text-center text-sm text-slate-600 dark:text-slate-400">{footer}</p>}
      </Card>
    </section>
  );
}
