import { cx } from '@/utils/cx';
import { ICONS, STROKE_WIDTH, type IconName } from './icons';
import styles from './Icon.module.css';

export type IconSize = 'sm' | 'md' | 'lg' | 'xl';

export interface IconProps {
  name: IconName;
  size?: IconSize;
  /** Accessible name. Omit for decorative icons next to visible text (the common case). */
  label?: string;
  className?: string;
}

/** Inline SVG icon drawn in currentColor, so it always matches the surrounding text colour. */
export function Icon({ name, size = 'md', label, className }: IconProps) {
  const icon = ICONS[name];
  const paint =
    icon.mode === 'fill'
      ? { fill: 'currentColor' }
      : {
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: STROKE_WIDTH,
          strokeLinecap: 'round' as const,
          strokeLinejoin: 'round' as const,
        };
  const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true };

  return (
    <svg
      className={cx(styles.icon, styles[size], className)}
      viewBox={icon.viewBox}
      focusable="false"
      data-icon={name}
      {...a11y}
    >
      <path d={icon.d} transform={'transform' in icon ? icon.transform : undefined} {...paint} />
    </svg>
  );
}
