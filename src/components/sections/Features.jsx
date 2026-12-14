import Card from '../ui/Card';
import IconBadge from '../ui/IconBadge';
import Section from '../ui/Section';
import { features } from '../../data/features';

export default function Features() {
  return (
    <Section
      id="features"
      eyebrow="Why aiTransform"
      title="Built to make AI work for your business"
      description="Everything you need to adopt AI with confidence — from the first experiment to company-wide transformation."
    >
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((feature, index) => (
          <li key={feature.title}>
            <Card className="h-full p-6 transition-shadow duration-300 hover:shadow-md sm:p-8">
              <IconBadge icon={feature.icon} tone={index % 2 === 0 ? 'primary' : 'accent'} />
              <h3 className="mt-5 text-lg font-semibold text-slate-900 dark:text-white">{feature.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{feature.description}</p>
            </Card>
          </li>
        ))}
      </ul>
    </Section>
  );
}
