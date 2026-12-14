import { Check, Star } from 'lucide-react';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import Card from '../ui/Card';
import Icon from '../ui/Icon';
import Section from '../ui/Section';
import { plans } from '../../data/pricing';

export default function Pricing() {
  return (
    <Section
      id="pricing"
      eyebrow="Pricing"
      title="Simple, transparent pricing"
      description="Start for free and upgrade as your team grows. No hidden fees."
    >
      <div className="mx-auto grid max-w-md gap-8 lg:max-w-none lg:grid-cols-3 lg:items-center">
        {plans.map((plan) => {
          const headingId = `plan-${plan.id}-name`;
          return (
            <Card
              key={plan.id}
              as="article"
              aria-labelledby={headingId}
              className={`relative flex flex-col p-8 ${
                plan.highlighted
                  ? 'shadow-xl ring-2 ring-primary-600 dark:ring-primary-400 lg:scale-105 lg:py-10'
                  : ''
              }`}
            >
              {plan.highlighted && plan.badge && (
                <span className="absolute -top-3.5 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-primary-600 px-3 py-1 text-xs font-semibold text-white shadow">
                  <Icon icon={Star} size="sm" />
                  {plan.badge}
                </span>
              )}

              {plan.temporary && (
                <Badge className="absolute right-4 top-4 text-[10px] uppercase tracking-wide">
                  Temporary pricing
                </Badge>
              )}

              <h3 id={headingId} className="text-lg font-semibold text-slate-900 dark:text-white">
                {plan.name}
              </h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{plan.description}</p>

              <p className="mt-6 flex flex-wrap items-baseline gap-x-1">
                <span className="text-4xl font-bold tracking-tight text-slate-900 dark:text-white">{plan.price}</span>
                {plan.period && <span className="text-sm text-slate-600 dark:text-slate-400">{plan.period}</span>}
              </p>

              <Button
                to={plan.cta.to}
                variant={plan.highlighted ? 'primary' : 'secondary'}
                fullWidth
                className="mt-8"
              >
                {plan.cta.label}
              </Button>

              <ul className="mt-8 space-y-3 text-sm text-slate-700 dark:text-slate-300">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex gap-3">
                    <Icon icon={Check} className="flex-none text-accent-600 dark:text-accent-400" />
                    {feature}
                  </li>
                ))}
              </ul>
            </Card>
          );
        })}
      </div>
    </Section>
  );
}
