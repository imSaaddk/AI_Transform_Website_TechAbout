import { Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import Icon from './Icon';

const BASE =
  'focus-ring group inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl font-semibold transition-all duration-200 disabled:pointer-events-none disabled:opacity-60';

const VARIANTS = {
  primary:
    'bg-primary-600 text-white shadow-sm hover:bg-primary-700 hover:shadow-md active:bg-primary-800',
  secondary:
    'border border-slate-300 bg-white text-slate-900 shadow-sm hover:border-slate-400 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-slate-600 dark:hover:bg-slate-800',
  ghost:
    'text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white',
  // For use on dark / colored backgrounds (e.g. the CTA banner).
  inverse: 'bg-white text-primary-700 shadow-sm hover:bg-primary-50 hover:shadow-md',
  outlineInverse: 'border border-white/50 text-white hover:border-white hover:bg-white/10',
};

const SIZES = {
  sm: 'h-9 px-4 text-sm',
  md: 'h-11 px-5 text-sm',
  lg: 'h-12 px-6 text-base',
};

/**
 * Reusable button.
 * Renders a React Router <Link> when `to` is set, an <a> when `href` is set, otherwise a <button>.
 */
export default function Button({
  to,
  href,
  variant = 'primary',
  size = 'md',
  leftIcon,
  rightIcon,
  loading = false,
  fullWidth = false,
  type = 'button',
  disabled,
  className = '',
  children,
  ...rest
}) {
  const classes = [BASE, VARIANTS[variant], SIZES[size], fullWidth ? 'w-full' : '', className]
    .filter(Boolean)
    .join(' ');

  const content = (
    <>
      {loading ? (
        <Icon icon={Loader2} size="sm" className="animate-spin" />
      ) : (
        leftIcon && <Icon icon={leftIcon} size="sm" />
      )}
      <span>{children}</span>
      {rightIcon && (
        <Icon
          icon={rightIcon}
          size="sm"
          className="transition-transform duration-200 group-hover:translate-x-0.5"
        />
      )}
    </>
  );

  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {content}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} className={classes} {...rest}>
        {content}
      </a>
    );
  }

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {content}
    </button>
  );
}
