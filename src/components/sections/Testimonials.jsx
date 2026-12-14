import { Quote } from 'lucide-react';
import Card from '../ui/Card';
import Icon from '../ui/Icon';
import LazyImage from '../ui/LazyImage';
import Section from '../ui/Section';
import { testimonials } from '../../data/testimonials';

/** Derive up-to-two-letter initials for the avatar fallback. */
function getInitials(name) {
  return name
    .replace(/[^\p{L}\s]/gu, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

function Avatar({ name, src }) {
  if (src) {
    return (
      <LazyImage
        src={src}
        alt={`Photo of ${name}`}
        width={48}
        height={48}
        className="h-12 w-12 flex-none rounded-full object-cover"
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className="flex h-12 w-12 flex-none items-center justify-center rounded-full bg-gradient-to-br from-primary-600 to-accent-600 text-sm font-semibold text-white"
    >
      {getInitials(name)}
    </span>
  );
}

export default function Testimonials() {
  // Hide the section entirely until real testimonials are added.
  if (testimonials.length === 0) return null;

  return (
    <Section
      id="testimonials"
      eyebrow="Testimonials"
      title="What our customers say"
      description="Hear from the teams using aiTransform.com to work smarter every day."
      muted
    >
      <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {testimonials.map((testimonial) => (
          <li key={testimonial.id}>
            <Card as="figure" className="flex h-full flex-col p-8">
              <Icon icon={Quote} size="lg" className="text-primary-400 dark:text-primary-500" />
              <blockquote className="mt-4 flex-1 leading-relaxed text-slate-700 dark:text-slate-300">
                <p>&ldquo;{testimonial.quote}&rdquo;</p>
              </blockquote>
              <figcaption className="mt-6 flex items-center gap-4 border-t border-slate-200 pt-6 dark:border-slate-800">
                <Avatar name={testimonial.name} src={testimonial.avatar} />
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">{testimonial.name}</p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    {testimonial.role}, {testimonial.company}
                  </p>
                </div>
              </figcaption>
            </Card>
          </li>
        ))}
      </ul>
    </Section>
  );
}
