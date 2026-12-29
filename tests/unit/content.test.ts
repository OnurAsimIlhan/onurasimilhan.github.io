import { describe, expect, it } from 'vitest';
import { en } from '@/content/en';
import { site } from '@/content/site';
import { tr } from '@/content/tr';
import type { Content } from '@/content/types';
import { SCREENS } from '@/lib/screens';

/** The same keys and list lengths, whatever the words are. */
const shape = (v: unknown): unknown =>
  Array.isArray(v)
    ? v.map(shape)
    : v && typeof v === 'object'
      ? Object.fromEntries(
          Object.entries(v)
            .map(([k, x]) => [k, shape(x)])
            .sort(),
        )
      : typeof v;
const all = (v: unknown): string[] =>
  typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(all) : [];
const has = (t: Content, word: RegExp) => all(t).filter((s) => word.test(s));

describe('texts', () => {
  it('has the same parts in both languages', () => expect(shape(tr)).toEqual(shape(en)));

  describe.each([
    ['English', en],
    ['Turkish', tr],
  ])('%s', (_, t) => {
    it('has a text for every screen, and no empty text', () => {
      expect(t.screens).toHaveLength(SCREENS.length);
      // Only the last screen has no “next”.
      expect(
        all({ ...t, screens: t.screens.map((s, i) => ({ ...s, next: i < 21 ? s.next : '-' })) }).filter(
          (s) => !s.trim() || /undefined|TODO|lorem/i.test(s),
        ),
      ).toEqual([]);
    });
    it('lists 35 different certificates, as the texts say', () => {
      // Each of the three programs has a certificate of its own, on top of one for every course.
      const { programs, others } = t.education;
      const list = [...programs.map((p) => p.name), ...[...programs, ...others].flatMap((g) => g.courses)];
      expect(list).toHaveLength(35);
      expect(new Set(list).size).toBe(35);
      expect(t.ui.seeAll).toContain('35');
    });
    it('checks certificates on Coursera only', () => {
      expect(t.education.programs).toHaveLength(3);
      for (const p of t.education.programs) expect(p.url).toMatch(/^https:\/\/(www\.)?coursera\.org\//);
    });
    it('names the current employer only in the short CV', () => {
      expect(has(t, /Eluvium/)).toHaveLength(t.life.filter((l) => /Eluvium/.test(JSON.stringify(l))).length);
    });
  });

  it('says “yapay zekâ” in Turkish, except in the name of the step', () => {
    expect(has(tr, /\bAI\b/).filter((s) => s !== 'AI ekle' && !/DeepLearning\.AI|Everyone/.test(s))).toEqual(
      [],
    );
  });
  it('uses the private address, not the one from work', () => {
    expect(site.email).toBe('onurasimilhan01@gmail.com');
    expect([...has(en, /@/), ...has(tr, /@/)]).toEqual([]);
  });
});
