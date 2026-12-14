import { useId } from 'react';
import { ArrowRight } from 'lucide-react';
import Button from '../ui/Button';

/** Closing call-to-action banner shown before the footer. */
export default function CTABanner({
  title = 'Ready to transform your business with AI?',
  description = 'Join aiTransform.com today and give your team the AI tools they need to work smarter and grow faster.',
}) {
  const headingId = useId();

  return (
    <section aria-labelledby={headingId} className="py-20 sm:py-24">
      <div className="container-page">
        <div className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-primary-700 via-primary-600 to-accent-700 px-6 py-16 text-center shadow-xl sm:px-16 sm:py-20">
          {/* Decorative shapes */}
          <div aria-hidden="true" className="absolute -left-20 -top-20 -z-10 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
          <div aria-hidden="true" className="absolute -bottom-24 -right-16 -z-10 h-72 w-72 rounded-full bg-accent-300/20 blur-2xl" />

          <h2 id={headingId} className="mx-auto max-w-2xl text-3xl font-bold tracking-tight text-white sm:text-4xl">
            {title}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-lg leading-relaxed text-primary-50">{description}</p>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button to="/signup" variant="inverse" size="lg" rightIcon={ArrowRight}>
              Start for free
            </Button>
            <Button to="/contact" variant="outlineInverse" size="lg">
              Talk to sales
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
