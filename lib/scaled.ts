import type { CSSProperties } from 'react';

/**
 * Pictures are drawn in their own units, so they can grow and shrink with the window.
 * One unit is the CSS variable --s, set on the picture.
 */
export const u = (...n: number[]) => n.map((v) => (v ? `calc(${v} * var(--s))` : '0')).join(' ');

const PLAIN = new Set(['opacity', 'zIndex', 'fontWeight', 'lineHeight', 'flex']);

/** Like a normal style, but plain numbers are picture units and not pixels. */
export function scaled(style: CSSProperties): CSSProperties {
  return Object.fromEntries(
    Object.entries(style).map(([key, v]) => [key, typeof v === 'number' && !PLAIN.has(key) ? u(v) : v]),
  );
}
