import { describe, expect, it } from 'vitest';
import { at, between, LAST, MENU, PICTURES, progress, SCREENS } from '@/lib/screens';
import { scaled, u } from '@/lib/scaled';

describe('screens', () => {
  it('has 22 screens, and 25 pictures in the same order', () => {
    expect(SCREENS).toHaveLength(22);
    expect(LAST).toBe(21);
    expect(PICTURES).toHaveLength(25);
    expect([...PICTURES].sort((a, b) => a - b)).toEqual(PICTURES);
    expect(new Set(PICTURES).size).toBe(22);
  });
  it('covers every screen once in the menu', () => {
    const covered = Object.values(MENU).flatMap(([a, b]) =>
      Array.from({ length: b - a + 1 }, (_, i) => a + i),
    );
    expect(covered).toEqual(SCREENS.map((_, i) => i));
  });
  it('knows the step of each screen', () => {
    const step = (name: (typeof SCREENS)[number]) => progress(at(name));
    expect(step('start')).toMatchObject({ part: 'story', step: -1, visible: true });
    expect(step('problem')).toMatchObject({ part: 'story', step: 0 });
    expect(step('your-turn')).toMatchObject({ part: 'story', step: 4 });
    expect(step('dots').visible).toBe(false);
    expect(step('sourcing')).toMatchObject({ part: 'work', step: 0, visible: true });
    expect(step('internships')).toMatchObject({ part: 'work', step: 5, visible: true });
    expect(step('strengths').visible).toBe(false);
  });
  it('finds the place between two resting positions', () => {
    expect(between([0, 100, 300], -5)).toBe(0);
    expect(between([0, 100, 300], 50)).toBe(0.5);
    expect(between([0, 100, 300], 100)).toBe(1);
    expect(between([0, 100, 300], 250)).toBe(1.75);
    expect(between([0, 100, 300], 999)).toBe(2);
  });
});

describe('picture units', () => {
  it('scales sizes, and leaves other numbers alone', () => {
    expect(u(10, 0)).toBe('calc(10 * var(--s)) 0');
    expect(scaled({ left: 5, fontWeight: 600, opacity: 0.5, color: 'red' })).toEqual({
      left: 'calc(5 * var(--s))',
      fontWeight: 600,
      opacity: 0.5,
      color: 'red',
    });
  });
});
