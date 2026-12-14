import { Bell, Calendar, Check, Download, Globe, Heart, Home, Lock, Mail, Search, Settings, Star, Upload, User, Zap } from 'lucide-react';
import Badge from '../components/ui/Badge';
import Card from '../components/ui/Card';
import Icon from '../components/ui/Icon';
import PageHeader from '../components/ui/PageHeader';
import Section from '../components/ui/Section';
import useDocumentMeta from '../hooks/useDocumentMeta';

/** Every icon in the system uses the same Lucide family, stroke width, and size scale (see Icon.jsx). */
const ICONS = [
  { name: 'Home', icon: Home },
  { name: 'Search', icon: Search },
  { name: 'User', icon: User },
  { name: 'Mail', icon: Mail },
  { name: 'Bell', icon: Bell },
  { name: 'Settings', icon: Settings },
  { name: 'Calendar', icon: Calendar },
  { name: 'Download', icon: Download },
  { name: 'Upload', icon: Upload },
  { name: 'Globe', icon: Globe },
  { name: 'Lock', icon: Lock },
  { name: 'Star', icon: Star },
  { name: 'Heart', icon: Heart },
  { name: 'Zap', icon: Zap },
  { name: 'Check', icon: Check },
];

const SIZES = [
  { label: 'Small', token: 'sm', px: '16 px', usage: 'Inline text, badges, list bullets' },
  { label: 'Medium', token: 'md', px: '20 px', usage: 'Buttons, form fields, navigation' },
  { label: 'Large', token: 'lg', px: '24 px', usage: 'Feature cards, section highlights' },
];

const COLORS = [
  { label: 'Default', classes: 'text-slate-700 dark:text-slate-300' },
  { label: 'Primary', classes: 'text-primary-600 dark:text-primary-400' },
  { label: 'Accent', classes: 'text-accent-600 dark:text-accent-400' },
  { label: 'Muted', classes: 'text-slate-500 dark:text-slate-400' },
];

export default function IconSystem() {
  useDocumentMeta({
    title: 'Consistent Icon System',
    description: 'One icon family, one stroke width, and a clear size scale used across the aiTransform.com platform.',
  });

  return (
    <>
      <PageHeader
        eyebrow="Design & UX"
        title="Consistent Icon System"
        description="A single icon family with one stroke width and a defined size scale, so every screen feels cohesive and easy to scan."
      />

      <Section title="Sizes" description="Use the size that matches the context. Never mix sizes inside the same component.">
        <div className="grid gap-6 md:grid-cols-3">
          {SIZES.map((size) => (
            <Card key={size.token} className="flex flex-col items-start gap-4 p-6">
              <Icon icon={Star} size={size.token} className="text-primary-600 dark:text-primary-400" />
              <div>
                <p className="font-semibold text-slate-900 dark:text-white">
                  {size.label} <Badge className="ml-1">{size.px}</Badge>
                </p>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{size.usage}</p>
              </div>
            </Card>
          ))}
        </div>
      </Section>

      <Section title="Colors" description="Icons take their color from the surrounding text, using these tokens.">
        <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
          {COLORS.map((color) => (
            <Card key={color.label} className="flex flex-col items-center gap-3 p-6 text-center">
              <Icon icon={Zap} size="lg" className={color.classes} />
              <p className="text-sm font-medium text-slate-900 dark:text-white">{color.label}</p>
            </Card>
          ))}
        </div>
      </Section>

      <Section title="Library" description="The core icon set. Every icon shares the same stroke width and grid.">
        <div className="grid grid-cols-3 gap-4 sm:grid-cols-5 lg:grid-cols-8">
          {ICONS.map((item) => (
            <Card key={item.name} className="flex flex-col items-center gap-3 p-5">
              <Icon icon={item.icon} size="lg" className="text-slate-700 dark:text-slate-300" label={item.name} />
              <p className="text-xs text-slate-600 dark:text-slate-400">{item.name}</p>
            </Card>
          ))}
        </div>
      </Section>
    </>
  );
}
