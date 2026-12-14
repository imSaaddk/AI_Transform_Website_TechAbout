import Section from '../ui/Section';
import { steps } from '../../data/steps';

export default function HowItWorks() {
  return (
    <Section
      id="how-it-works"
      eyebrow="How it works"
      title="From sign-up to results in four simple steps"
      description="No complex setup or data science team required. Start small, prove value, then scale."
      muted
    >
      <ol className="grid gap-10 md:grid-cols-2 lg:grid-cols-4 lg:gap-8">
        {steps.map((step, index) => (
          <li key={step.title} className="relative">
            {/* Connector line between steps on large screens */}
            {index < steps.length - 1 && (
              <span
                aria-hidden="true"
                className="absolute left-16 right-[-2rem] top-7 hidden border-t-2 border-dashed border-primary-200 dark:border-primary-900 lg:block"
              />
            )}
            <span
              aria-hidden="true"
              className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-600 to-primary-700 text-lg font-bold text-white shadow-md shadow-primary-600/20"
            >
              {String(index + 1).padStart(2, '0')}
            </span>
            <h3 className="mt-6 text-lg font-semibold text-slate-900 dark:text-white">
              <span className="sr-only">Step {index + 1}: </span>
              {step.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{step.description}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}
