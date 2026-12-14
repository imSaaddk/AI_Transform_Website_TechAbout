import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import Icon from './Icon';
import { siteConfig } from '../../config/site';

/** Brand logo linking back to the homepage. */
export default function Logo({ className = '' }) {
  return (
    <Link
      to="/"
      aria-label={`${siteConfig.name} — home`}
      className={`focus-ring group inline-flex items-center gap-2.5 rounded-lg ${className}`}
    >
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary-600 to-accent-600 text-white shadow-sm transition-transform duration-300 group-hover:rotate-6">
        <Icon icon={Sparkles} />
      </span>
      <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
        ai<span className="text-primary-600 dark:text-primary-400">Transform</span>
        <span className="text-slate-500 dark:text-slate-400">.com</span>
      </span>
    </Link>
  );
}
