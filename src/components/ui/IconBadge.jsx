import Icon from './Icon';

const TONES = {
  primary:
    'bg-primary-50 text-primary-700 ring-primary-600/10 dark:bg-primary-500/10 dark:text-primary-300 dark:ring-primary-400/20',
  accent:
    'bg-accent-50 text-accent-700 ring-accent-600/10 dark:bg-accent-500/10 dark:text-accent-300 dark:ring-accent-400/20',
};

/** Rounded tile that frames an icon — used for features, tools, and contact channels. */
export default function IconBadge({ icon, tone = 'primary', className = '' }) {
  return (
    <span
      className={`inline-flex h-12 w-12 flex-none items-center justify-center rounded-xl ring-1 ring-inset ${TONES[tone]} ${className}`}
    >
      <Icon icon={icon} size="lg" />
    </span>
  );
}
