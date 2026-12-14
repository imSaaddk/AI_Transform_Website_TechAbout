/** Shared Tailwind classes for text inputs, selects, and textareas. */
export function inputClass(hasError = false) {
  return [
    'block w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm transition-colors duration-200',
    'placeholder:text-slate-500 focus:outline-none focus:ring-4',
    'dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-400',
    hasError
      ? 'border-red-600 focus:border-red-600 focus:ring-red-500/20 dark:border-red-400 dark:focus:border-red-400'
      : 'border-slate-400 focus:border-primary-600 focus:ring-primary-500/20 dark:border-slate-600 dark:focus:border-primary-400',
  ].join(' ');
}
