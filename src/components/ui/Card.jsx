/**
 * Surface container with consistent radius, border, and shadow.
 * Set `interactive` for hover lift on clickable/explorable cards.
 */
export default function Card({ as: Tag = 'div', interactive = false, className = '', children, ...rest }) {
  const classes = [
    'rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900',
    interactive
      ? 'transition-all duration-300 hover:-translate-y-1 hover:border-primary-200 hover:shadow-lg dark:hover:border-primary-800'
      : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Tag className={classes} {...rest}>
      {children}
    </Tag>
  );
}
