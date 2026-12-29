import type { Content } from '@/content/types';
import { BUBBLES, PEOPLE } from '@/dots/small';
import { RING, UNKNOWN } from '@/dots/data';
import { HOT, SOFT, type Box, type SceneData, type Tag } from './Scene';

const box = (x: number, y: number, w: number, h: number, o: Partial<Box> = {}): Box => ({ x, y, w, h, ...o });
const tag = (x: number, y: number, text: string, o: Partial<Tag> = {}): Tag => ({ x, y, text, ...o });
const middle = (x: number, y: number, w: number, text: string, o: Partial<Tag> = {}) =>
  tag(x - w / 2, y, text, { w, align: 'center', size: 14, ...o });
const PROGRAM = 119.5;

/** The pictures on phones that are only boxes and words, by picture number, in an area of 350 by 392. */
export function smallScenes(t: Content): Record<number, SceneData> {
  const { sourcing, quotes, spending, chat, company, internships, strengths, life, education, outside } = t;
  return {
    10: {
      boxes: [],
      tags: sourcing.counts.flatMap((n, k) => [
        middle(44 + k * 87.5, 310, 86, n, { size: 24, ...(k === 3 && HOT) }),
        middle(44 + k * 87.5, 342, 82, sourcing.labels[k], { ...SOFT, wrap: true, leading: 1.25 }),
      ]),
    },
    11: {
      boxes: quotes.offers.flatMap((_, k) => [
        box(0, k * 97 + 4, 84, 80, { turn: [-3, 2.5, -2, 3][k], radius: 6 }),
        box(122, k * 97, 228, 88, { radius: 12 }),
      ]),
      tags: quotes.offers.flatMap((x, k) => [
        tag(134, k * 97 + 9, x.name, { size: 15 }),
        tag(218, k * 97 + 6, x.price, { size: 19, w: 120, align: 'right' }),
        tag(134, k * 97 + 32, x.ready, { size: 14, ...(k === 3 ? HOT : SOFT) }),
      ]),
    },
    13: {
      boxes: [],
      tags: [
        ...spending.groups.map((text, k) =>
          middle(BUBBLES[k][0], BUBBLES[k][1] + [55, 52, 50, 44, 40, 40][k], 170, text),
        ),
        middle(252, 245, 210, spending.odd, { size: 13, ...HOT }),
      ],
    },
    14: {
      boxes: [
        box(28, 0, 322, 46, { radius: 18, fill: 'var(--ink)', line: 'var(--ink)' }),
        box(0, 58, 350, 322, { radius: 16 }),
      ],
      tags: [
        middle(189, 12, 322, chat.ask, { size: 15, color: 'var(--bg)' }),
        tag(16, 70, chat.answer, { size: 19 }),
        tag(16, 98, chat.source, { ...SOFT, size: 14 }),
        ...[...chat.months].map((m, k) =>
          middle(26 + k * 27.2, 354, 24, m, { quiet: true, ...(k === 10 ? HOT : SOFT) }),
        ),
      ],
    },
    15: {
      boxes: [],
      tags: [
        ...company.people.map((text, k) =>
          middle(PEOPLE[k][0], PEOPLE[k][1] + 24, k > 3 ? 76 : 150, text, {
            wrap: k === UNKNOWN,
            size: 13.5,
            leading: 1.25,
            ...(k === UNKNOWN && HOT),
          }),
        ),
        middle(246, 270, 40, '?', { size: 20, quiet: true, ...HOT }),
      ],
    },
    18: {
      boxes: internships.projects.map((_, k) => box(0, k * 129, 350, 120)),
      tags: internships.projects.flatMap((x, k) => [
        tag(138, k * 129 + 26, x.name, { size: 18 }),
        tag(138, k * 129 + 53, x.text, { ...SOFT, size: 15, wrap: true, w: 200 }),
      ]),
    },
    19: {
      boxes: RING.map(([x, y]) =>
        box(2 + x * 0.64 - 115.2, 14 + y * 0.64 - 115.2, 230.4, 230.4, {
          radius: 116,
          fill: 'transparent',
          line: 'var(--wire)',
        }),
      ),
      tags: [
        middle(110, 8, 110, strengths.list[0].name, { size: 16 }),
        middle(240, 8, 110, strengths.list[1].name, { size: 16 }),
        middle(175, 368, 120, strengths.list[2].name, { size: 16 }),
      ],
    },
    20: {
      boxes: strengths.list.map((_, k) => box(0, k * 129, 350, 120)),
      tags: strengths.list.flatMap((x, k) => [
        tag(92, k * 129 + 8, x.name, { size: 17 }),
        tag(92, k * 129 + 33, x.text, { ...SOFT, size: 14.5, wrap: true, w: 248, leading: 1.32 }),
      ]),
    },
    21: {
      boxes: life.map((_, k) => box(0, k * 96, 350, 88)),
      tags: life.flatMap((x, k) => [
        tag(142, k * 96 + 9, x.name, { size: 17 }),
        tag(142, k * 96 + 35, x.role, { ...SOFT, size: 14, wrap: true, w: 200, leading: 1.32 }),
      ]),
    },
    22: {
      boxes: [
        box(0, 0, 350, 108),
        box(0, 116, 350, 68),
        box(0, 192, 171, 68),
        box(179, 192, 171, 68),
        ...education.programs.map((_, k) =>
          box(k * PROGRAM, 268, 111, 112, { fill: 'var(--bg)', line: 'var(--wire)' }),
        ),
      ],
      tags: [
        tag(176, 14, education.top, { size: 17 }),
        tag(176, 38, education.topText, { ...SOFT, size: 14, wrap: true, w: 156, leading: 1.32 }),
        tag(18, 126, education.school, { size: 17 }),
        tag(18, 151, education.degreeSmall, { ...SOFT, size: 14 }),
        ...education.wonSmall.flatMap((x, k) => [
          tag(14 + k * 179, 202, x.name, { size: 14 }),
          tag(14 + k * 179, 226, x.text, { ...SOFT, size: 14 }),
        ]),
        ...education.programs.map((x, k) =>
          middle(k * PROGRAM + 55.5, 339, 104, x.name, { size: 13.5, wrap: true, leading: 1.25 }),
        ),
      ],
    },
    23: {
      boxes: [...outside.things.map((_, k) => box(0, k * 97, 350, 91)), box(0, 291, 350, 95)],
      tags: [
        ...outside.things.flatMap((x, k) => [
          tag(110, k * 97 + 4, x.name, { size: 16 }),
          tag(110, k * 97 + 27, x.text, { ...SOFT, size: 14, wrap: true, w: 232, leading: 1.32 }),
        ]),
        tag(110, 296, outside.wow, { size: 14.5 }),
        tag(110, 320, outside.also, { ...SOFT, size: 14, wrap: true, w: 232, leading: 1.32 }),
      ],
    },
  };
}
