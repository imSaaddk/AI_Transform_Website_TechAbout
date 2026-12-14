import { Loader2 } from 'lucide-react';
import Icon from './Icon';

/** Fallback shown while a lazily-loaded page is being fetched. */
export default function PageLoader() {
  return (
    <div role="status" className="flex min-h-[50vh] items-center justify-center">
      <Icon icon={Loader2} size="lg" className="animate-spin text-primary-600 dark:text-primary-400" />
      <span className="sr-only">Loading page…</span>
    </div>
  );
}
