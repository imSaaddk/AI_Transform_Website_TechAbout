import { ArrowRight } from 'lucide-react';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import Card from '../ui/Card';
import IconBadge from '../ui/IconBadge';

/** Card for a single AI tool in the showcase grid. */
export default function ToolCard({ tool }) {
  return (
    <Card as="article" interactive className="flex h-full flex-col p-6">
      <div className="flex items-start justify-between gap-4">
        <IconBadge icon={tool.icon} />
        <Badge>{tool.category}</Badge>
      </div>
      <h3 className="mt-5 text-lg font-semibold text-slate-900 dark:text-white">{tool.name}</h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{tool.description}</p>
      <Button to={tool.href} variant="secondary" size="sm" rightIcon={ArrowRight} className="mt-6 self-start">
        Try now<span className="sr-only">: {tool.name}</span>
      </Button>
    </Card>
  );
}
