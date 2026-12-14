import { AlertCircle, CheckCircle2 } from 'lucide-react';
import Icon from './Icon';

const VARIANTS = {
  success: {
    icon: CheckCircle2,
    classes:
      'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200',
  },
  error: {
    icon: AlertCircle,
    classes: 'border-red-200 bg-red-50 text-red-900 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200',
  },
};

/** Inline feedback message. Errors use role="alert"; success uses role="status". */
export default function Alert({ variant = 'success', title, children, className = '' }) {
  const { icon, classes } = VARIANTS[variant];

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={`flex gap-3 rounded-xl border p-4 text-sm ${classes} ${className}`}
    >
      <Icon icon={icon} className="mt-0.5 flex-none" />
      <div>
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className={title ? 'mt-1' : ''}>{children}</div>}
      </div>
    </div>
  );
}
