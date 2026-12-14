import AIVisionTool from '../components/tools/AIVisionTool';
import PageHeader from '../components/ui/PageHeader';
import Section from '../components/ui/Section';
import useDocumentMeta from '../hooks/useDocumentMeta';

/** Standalone AI Vision page at /tools/ai-vision. */
export default function AIVision() {
  useDocumentMeta({
    title: 'AI Vision',
    description: 'Upload any image and explore it through insightful conversations with VisionAI.',
  });

  return (
    <>
      <PageHeader
        eyebrow="Design"
        title="AI Vision"
        description="Upload any image you want to explore and get insightful conversations about it."
      />
      <Section>
        <AIVisionTool />
      </Section>
    </>
  );
}
