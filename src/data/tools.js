import {
  BarChart3,
  Bot,
  Code,
  Eraser,
  Eye,
  FileText,
  ImagePlus,
  Languages,
  Mail,
  Mic,
  Palette,
  PenLine,
  Terminal,
  TrendingUp,
  Workflow,
} from 'lucide-react';

/**
 * AI tools shown in the Tools showcase.
 *
 * 👉 [List all tools already on the platform, with name, category, and one-line description]
 * The entries below are SAMPLE data that demonstrate the expected shape — replace them
 * with the real tools on your platform. Pick any icon from https://lucide.dev/icons.
 *
 * Shape: { id, name, category, description, icon, href }
 */
export const tools = [
  {
    id: 'content-writer',
    name: 'AI Content Writer',
    category: 'Writing',
    description: 'Generate on-brand blog posts, product copy, and social content in seconds.',
    icon: PenLine,
    href: '/signup',
  },
  {
    id: 'document-translator',
    name: 'Document Translator',
    category: 'Writing',
    description: 'Translate documents into dozens of languages while preserving tone and formatting.',
    icon: Languages,
    href: '/signup',
  },
  {
    id: 'image-generator',
    name: 'Image Generator',
    category: 'Design',
    description: 'Turn text prompts into high-quality images for campaigns, decks, and websites.',
    icon: ImagePlus,
    href: '/signup',
  },
  {
    id: 'background-remover',
    name: 'Background Remover',
    category: 'Design',
    description: 'Remove image backgrounds instantly for clean product shots and visuals.',
    icon: Eraser,
    href: '/signup',
  },
  {
    id: 'data-insights',
    name: 'Data Insights Analyst',
    category: 'Analytics',
    description: 'Upload a spreadsheet and get charts, trends, and plain-English insights.',
    icon: BarChart3,
    href: '/signup',
  },
  {
    id: 'seo-optimizer',
    name: 'SEO Optimizer',
    category: 'Marketing',
    description: 'Analyze pages and get actionable keyword and content recommendations.',
    icon: TrendingUp,
    href: '/signup',
  },
  {
    id: 'email-assistant',
    name: 'Email Assistant',
    category: 'Marketing',
    description: 'Draft personalized outreach and replies that match your voice.',
    icon: Mail,
    href: '/signup',
  },
  {
    id: 'meeting-summarizer',
    name: 'Meeting Summarizer',
    category: 'Productivity',
    description: 'Turn meeting notes and transcripts into summaries and action items.',
    icon: FileText,
    href: '/signup',
  },
  {
    id: 'voice-transcriber',
    name: 'Voice Transcriber',
    category: 'Productivity',
    description: 'Convert audio and video recordings into accurate, searchable text.',
    icon: Mic,
    href: '/signup',
  },
  {
    id: 'support-chatbot',
    name: 'Support Chatbot',
    category: 'Customer Support',
    description: 'Deploy an AI agent trained on your docs to answer customer questions 24/7.',
    icon: Bot,
    href: '/signup',
  },
  {
    id: 'workflow-automator',
    name: 'Workflow Automator',
    category: 'Automation',
    description: 'Connect your apps and automate repetitive, multi-step business processes.',
    icon: Workflow,
    href: '/signup',
  },
  {
    id: 'code-assistant',
    name: 'Code Assistant',
    category: 'Development',
    description: 'Write, explain, and refactor code faster with an AI pair programmer.',
    icon: Code,
    href: '/signup',
  },
  {
    id: 'ai-code-generator',
    name: 'AI Code Generator',
    category: 'Development',
    description: 'Describe what you need in plain language and get production-ready code in seconds.',
    icon: Terminal,
    href: '/tools/ai-code-generator',
  },
  {
    id: 'ai-vision',
    name: 'AI Vision',
    category: 'Design',
    description: 'Upload any image and explore it through insightful conversations with an image expert.',
    icon: Eye,
    href: '/tools/ai-vision',
  },
  {
    id: 'consistent-icon-system',
    name: 'Consistent Icon System',
    category: 'Design & UX',
    description: 'One icon family, one stroke width, and a clear size scale for a cohesive, professional interface.',
    icon: Palette,
    href: '/tools/icon-system',
  },
];

/** Filter categories derived from the tool list (with "All" first). */
export const toolCategories = ['All', ...new Set(tools.map((tool) => tool.category))];
