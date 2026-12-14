// Shared icon defaults so every Lucide icon uses the same size scale and stroke width.
const ICON_SIZES = { sm: 16, md: 20, lg: 24 };
const ICON_STROKE_WIDTH = 1.75;

/**
 * Wrapper around Lucide icons.
 * Icons are decorative (aria-hidden) by default; pass `label` to expose them to assistive tech.
 *
 * @example <Icon icon={Sparkles} size="lg" />
 */
export default function Icon({ icon: IconComponent, size = 'md', label, className = '', ...rest }) {
  if (!IconComponent) return null;

  const pixelSize = typeof size === 'number' ? size : ICON_SIZES[size] ?? ICON_SIZES.md;

  return (
    <IconComponent
      size={pixelSize}
      strokeWidth={ICON_STROKE_WIDTH}
      className={className}
      aria-hidden={label ? undefined : 'true'}
      aria-label={label}
      role={label ? 'img' : undefined}
      focusable="false"
      {...rest}
    />
  );
}
