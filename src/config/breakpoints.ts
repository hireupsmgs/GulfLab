/**
 * Breakpoints in CSS px (mobile-first minimum widths). The smallest supported viewport is 320px.
 * CSS uses the same values via @custom-media in src/styles/media.css.
 */
export const BREAKPOINTS = {
  xs: 480,
  sm: 768,
  md: 1024,
  lg: 1280,
  xl: 1536,
  '2xl': 1920,
  '3xl': 2560,
} as const;

export type Breakpoint = keyof typeof BREAKPOINTS;

/** Root font size used to express breakpoints in em, so they scale with browser zoom. */
const ROOT_FONT_SIZE_PX = 16;

/** Media query string for "this breakpoint and wider", e.g. for window.matchMedia. */
export function minWidthQuery(breakpoint: Breakpoint): string {
  return `(min-width: ${String(BREAKPOINTS[breakpoint] / ROOT_FONT_SIZE_PX)}em)`;
}
