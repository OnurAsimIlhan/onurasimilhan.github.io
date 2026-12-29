import type { CSSProperties, ReactNode } from 'react';

/** An orange button that stays filled once it is pressed, and glows until one of its group is. */
export function Choice(p: {
  on: boolean;
  waiting: boolean;
  pick: () => void;
  style?: CSSProperties;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      className={`choice${p.waiting ? ' waiting' : ''}`}
      aria-pressed={p.on}
      onClick={p.pick}
      style={p.style}
    >
      {p.children}
    </button>
  );
}
