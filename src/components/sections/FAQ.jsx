import { Link } from 'react-router-dom';
import Accordion from '../ui/Accordion';
import Section from '../ui/Section';
import { faqs } from '../../data/faqs';

export default function FAQ() {
  return (
    <Section
      id="faq"
      eyebrow="FAQ"
      title="Frequently asked questions"
      description="Everything you need to know about aiTransform.com."
    >
      <Accordion items={faqs} defaultOpenId={faqs[0]?.id} className="mx-auto max-w-3xl" />
      <p className="mt-10 text-center text-slate-600 dark:text-slate-400">
        Still have questions?{' '}
        <Link
          to="/contact"
          className="focus-ring rounded font-semibold text-primary-700 hover:underline dark:text-primary-300"
        >
          Contact our team
        </Link>
      </p>
    </Section>
  );
}
