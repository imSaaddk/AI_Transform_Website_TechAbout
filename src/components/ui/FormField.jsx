import { AlertCircle } from 'lucide-react';
import Icon from './Icon';
import { inputClass } from './formStyles';

/**
 * Accessible labeled form control with hint and error messaging.
 * Works with `as="input" | "textarea" | "select"`; any extra props go to the control.
 */
export default function FormField({
  id,
  label,
  error,
  hint,
  as: Control = 'input',
  trailing,
  required = false,
  className = '',
  inputClassName = '',
  ...props
}) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={className}>
      <label htmlFor={id} className="block text-sm font-medium text-slate-800 dark:text-slate-200">
        {label}
        {required ? (
          <span className="text-red-700 dark:text-red-400" aria-hidden="true">
            {' '}
            *
          </span>
        ) : (
          <span className="font-normal text-slate-500 dark:text-slate-400"> (optional)</span>
        )}
      </label>

      <div className="relative mt-1.5">
        <Control
          id={id}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={[
            inputClass(Boolean(error)),
            Control === 'textarea' ? 'min-h-[140px] resize-y' : '',
            trailing ? 'pr-12' : '',
            inputClassName,
          ]
            .filter(Boolean)
            .join(' ')}
          {...props}
        />
        {trailing && <div className="absolute inset-y-0 right-0 flex items-center pr-1.5">{trailing}</div>}
      </div>

      {hint && (
        <p id={hintId} className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="mt-1.5 flex items-center gap-1.5 text-sm text-red-700 dark:text-red-400">
          <Icon icon={AlertCircle} size="sm" className="flex-none" />
          {error}
        </p>
      )}
    </div>
  );
}
