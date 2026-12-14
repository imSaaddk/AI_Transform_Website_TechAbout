import { Home, Mail } from 'lucide-react';
import Button from '../components/ui/Button';
import useDocumentMeta from '../hooks/useDocumentMeta';

export default function NotFound() {
  useDocumentMeta({
    title: 'Page not found',
    description: 'The page you are looking for could not be found.',
  });

  return (
    <section className="container-page flex min-h-[70vh] flex-col items-center justify-center py-20 text-center">
      <p className="eyebrow">Error 404</p>
      <p
        aria-hidden="true"
        className="mt-4 bg-gradient-to-br from-primary-600 to-accent-600 bg-clip-text text-8xl font-extrabold tracking-tight text-transparent dark:from-primary-400 dark:to-accent-400 sm:text-9xl"
      >
        404
      </p>
      <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
        Page not found
      </h1>
      <p className="mt-4 max-w-md text-lg text-slate-600 dark:text-slate-400">
        Sorry, we couldn&apos;t find the page you&apos;re looking for. It may have been moved or no longer exists.
      </p>
      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <Button to="/" leftIcon={Home}>
          Back to home
        </Button>
        <Button to="/contact" variant="secondary" leftIcon={Mail}>
          Contact support
        </Button>
      </div>
    </section>
  );
}
