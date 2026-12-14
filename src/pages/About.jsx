import { Heart, Lightbulb, Lock, Target } from 'lucide-react';
import Card from '../components/ui/Card';
import IconBadge from '../components/ui/IconBadge';
import LazyImage from '../components/ui/LazyImage';
import PageHeader from '../components/ui/PageHeader';
import Section from '../components/ui/Section';
import CTABanner from '../components/sections/CTABanner';
import useDocumentMeta from '../hooks/useDocumentMeta';
import { siteConfig } from '../config/site';

const VALUES = [
  {
    icon: Target,
    title: 'Outcome-focused',
    description: 'We measure success by the real business results our customers achieve — not by hype.',
  },
  {
    icon: Lightbulb,
    title: 'Practical innovation',
    description: 'We bring the latest advances in AI to everyday work in ways that are simple and useful.',
  },
  {
    icon: Lock,
    title: 'Trust and privacy',
    description: 'We treat your data with care and build security into everything we ship.',
  },
  {
    icon: Heart,
    title: 'Human-centered',
    description: 'AI should empower people, not replace them. We design tools that make teams better.',
  },
];

export default function About() {
  useDocumentMeta({
    title: 'About us',
    description: `Learn about ${siteConfig.name}, our mission to make AI transformation simple, and the values that guide us.`,
  });

  return (
    <>
      <PageHeader
        eyebrow="About us"
        title="We make AI transformation simple"
        description={`${siteConfig.name} helps businesses of every size put AI to work — with practical tools, clear guidance, and a platform built for real teams.`}
      />

      {/* Story */}
      <section aria-labelledby="our-story-heading" className="py-20 sm:py-24">
        <div className="container-page grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <LazyImage
            src="/images/about-illustration.svg"
            alt="Illustration of AI tools for writing, design, analytics, support, automation, and code connected to a central platform"
            width={600}
            height={450}
            className="h-auto w-full rounded-3xl shadow-xl ring-1 ring-slate-200 dark:ring-slate-800"
          />
          <div>
            <p className="eyebrow">Our story</p>
            <h2
              id="our-story-heading"
              className="mt-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl"
            >
              Bringing AI from experiment to everyday advantage
            </h2>
            <div className="mt-6 space-y-4 text-lg leading-relaxed text-slate-600 dark:text-slate-400">
              <p>
                AI is changing how work gets done, but for many organizations it still feels fragmented, complex, and
                hard to trust. Teams juggle disconnected tools, unclear costs, and little visibility into what actually
                works.
              </p>
              <p>
                We built {siteConfig.name} to change that. Our platform brings the most useful AI tools together in
                one secure place, so anyone can start creating value right away — and leaders can scale what works
                across the whole organization.
              </p>
              <p>Our mission is simple: help every business transform with AI, confidently and responsibly.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <Section
        eyebrow="Our values"
        title="What we believe in"
        description="These principles guide every product decision we make."
        muted
      >
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map((value) => (
            <li key={value.title}>
              <Card className="h-full p-6">
                <IconBadge icon={value.icon} />
                <h3 className="mt-5 text-lg font-semibold text-slate-900 dark:text-white">{value.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {value.description}
                </p>
              </Card>
            </li>
          ))}
        </ul>
      </Section>

      <CTABanner title="Let's build your AI advantage together" />
    </>
  );
}
