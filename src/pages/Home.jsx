import Hero from '../components/sections/Hero';
import ToolsShowcase from '../components/sections/ToolsShowcase';
import Features from '../components/sections/Features';
import HowItWorks from '../components/sections/HowItWorks';
import Pricing from '../components/sections/Pricing';
import Testimonials from '../components/sections/Testimonials';
import FAQ from '../components/sections/FAQ';
import CTABanner from '../components/sections/CTABanner';
import useDocumentMeta from '../hooks/useDocumentMeta';

export default function Home() {
  // Uses the default site title & description.
  useDocumentMeta();

  return (
    <>
      <Hero />
      <ToolsShowcase />
      <Features />
      <HowItWorks />
      <Pricing />
      <Testimonials />
      <FAQ />
      <CTABanner />
    </>
  );
}
