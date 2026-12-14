import { ArrowRight, CheckCircle2, LayoutGrid, Sparkles } from 'lucide-react';
import Button from '../ui/Button';
import Icon from '../ui/Icon';
import HeroVisual from './HeroVisual';
import { siteConfig } from '../../config/site';

const HIGHLIGHTS = ['Free plan available', 'No credit card required', 'Cancel anytime'];

export default function Hero() {
  return (
    <section aria-labelledby="hero-heading" className="relative isolate overflow-hidden">
      {/* Decorative background glow */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-40 left-1/2 h-[36rem] w-[36rem] -translate-x-1/2 rounded-full bg-primary-200/50 blur-3xl dark:bg-primary-900/30 lg:left-1/4" />
        <div className="absolute right-0 top-32 h-80 w-80 rounded-full bg-accent-200/40 blur-3xl dark:bg-accent-900/20" />
      </div>

      <div className="container-page grid items-center gap-16 py-16 sm:py-24 lg:grid-cols-2 lg:gap-12 lg:py-28">
        <div className="animate-fade-in-up text-center lg:text-left">
          <p className="inline-flex items-center gap-2 rounded-full border border-primary-200 bg-white/70 px-3 py-1 text-sm font-medium text-primary-700 shadow-sm dark:border-primary-800 dark:bg-slate-900/70 dark:text-primary-300">
            <Icon icon={Sparkles} size="sm" />
            {siteConfig.tagline}
          </p>

          <h1
            id="hero-heading"
            className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-6xl"
          >
            Transform your business with{' '}
            <span className="bg-gradient-to-r from-primary-600 to-accent-600 bg-clip-text text-transparent dark:from-primary-400 dark:to-accent-400">
              AI that delivers
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-slate-600 dark:text-slate-400 lg:mx-0">
            {siteConfig.name} brings powerful AI tools for writing, design, analytics, and automation together in one
            secure platform — so your team can work smarter, move faster, and turn AI into measurable business results.
          </p>

          <div className="mt-10 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
            <Button to="/signup" size="lg" rightIcon={ArrowRight}>
              Get started free
            </Button>
            <Button to="/#tools" size="lg" variant="secondary" leftIcon={LayoutGrid}>
              Explore tools
            </Button>
          </div>

          <ul className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-slate-600 dark:text-slate-400 lg:justify-start">
            {HIGHLIGHTS.map((item) => (
              <li key={item} className="flex items-center gap-2">
                <Icon icon={CheckCircle2} size="sm" className="text-accent-600 dark:text-accent-400" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <HeroVisual />
      </div>
    </section>
  );
}
