import type { Content } from '@/content/types';
import { at } from '@/lib/screens';
import { BUBBLES, PEOPLE } from '@/dots/wide';
import { RING, UNKNOWN } from '@/dots/data';
import { HOT, SOFT, type Box, type SceneData, type Tag } from './Scene';

const box = (x: number, y: number, w: number, h: number, o: Partial<Box> = {}): Box => ({ x, y, w, h, ...o });
const tag = (x: number, y: number, text: string, o: Partial<Tag> = {}): Tag => ({ x, y, text, ...o });
const foot = (text: string) => tag(0, 596, text, { ...SOFT, w: 864, align: 'center' });
const COLUMN = 293;

/** The pictures on large screens that are only boxes and words, in units of an 864 wide picture. */
export function wideScenes(t: Content): Record<number, SceneData> {
  const { sourcing, quotes, spending, chat, company, internships, strengths, life, education, outside } = t;
  return {
    [at('sourcing')]: {
      boxes: [],
      tags: [
        ...sourcing.counts.flatMap((n, k) => [
          tag(630, 84 + k * 108, n, { size: 44, ...(k === 3 && HOT) }),
          tag(632, 138 + k * 108, sourcing.labels[k], SOFT),
        ]),
        foot(sourcing.note),
      ],
    },
    [at('quotes')]: {
      boxes: quotes.offers.flatMap((_, k) => [
        box(0, k * 148, 250, 130, { turn: [-3, 2.5, -2, 3][k], radius: 8 }),
        box(384, k * 148, 480, 130),
      ]),
      tags: [
        ...quotes.offers.flatMap((x, k) => [
          tag(404, k * 148 + 10, x.name),
          tag(404, k * 148 + 32, x.price, { size: 30 }),
          tag(604, k * 148 + 10, x.ready, { w: 240, align: 'right', ...(k === 3 ? HOT : SOFT) }),
        ]),
        foot(quotes.note),
      ],
    },
    [at('spending')]: {
      boxes: [],
      tags: [
        ...spending.groups.map((text, k) => {
          const [x, y] = BUBBLES[k];
          return tag(x - 120, y + (y < 200 ? 120 : 94), text, { w: 240, align: 'center' });
        }),
        tag(20, 520, spending.odd, { w: 280, align: 'center', ...HOT }),
        foot(spending.note),
      ],
    },
    [at('chat')]: {
      boxes: [
        box(400, 0, 464, 60, { radius: 20, fill: 'var(--ink)', line: 'var(--ink)' }),
        box(0, 80, 780, 500, { radius: 20 }),
      ],
      tags: [
        tag(400, 14, chat.ask, { size: 21, w: 464, align: 'center', color: 'var(--bg)' }),
        tag(28, 98, chat.answer, { size: 26 }),
        tag(28, 138, chat.source, SOFT),
        ...[...chat.months].map((m, k) =>
          tag(28 + k * 61, 540, m, { w: 42, align: 'center', quiet: true, ...(k === 10 ? HOT : SOFT) }),
        ),
        foot(chat.note),
      ],
    },
    [at('company')]: {
      boxes: [],
      tags: [
        ...company.people.map((text, k) =>
          tag(PEOPLE[k][0] - 80, PEOPLE[k][1] + 38, text, {
            w: 160,
            align: 'center',
            ...(k === UNKNOWN && HOT),
          }),
        ),
        tag(584, 438, '?', { w: 60, align: 'center', size: 32, quiet: true, ...HOT }),
        foot(company.note),
      ],
    },
    [at('internships')]: {
      boxes: [
        ...[0, 440].map((x) => box(x, 0, 424, 386)),
        ...internships.projects.map((_, k) => box(k * COLUMN, 446, 278, 112)),
      ],
      tags: [
        ...internships.jobs.flatMap((job, k) => {
          const x = k * 440 + 24;
          return [
            tag(x, 130, job.name, { size: 30 }),
            tag(x, 174, job.role, SOFT),
            tag(x, 200, job.team),
            ...job.lines.map((line, n) => tag(x, 242 + n * 29, line, { weight: 400, wrap: true, w: 380 })),
            tag(x, 342, job.tools, { ...SOFT, size: 16 }),
          ];
        }),
        tag(0, 408, internships.also),
        ...internships.projects.flatMap((p, k) => [
          tag(k * COLUMN + 92, 464, p.name),
          tag(k * COLUMN + 92, 490, p.text, { ...SOFT, size: 16, wrap: true, w: 176 }),
        ]),
      ],
    },
    [at('strengths')]: {
      boxes: RING.map(([x, y]) =>
        box(x - 180, y - 180, 360, 360, { radius: 180, fill: 'transparent', line: 'var(--wire)' }),
      ),
      tags: [
        tag(100, 0, strengths.list[0].name, { w: 160, align: 'center', size: 21 }),
        tag(280, 0, strengths.list[1].name, { w: 160, align: 'center', size: 21 }),
        tag(190, 556, strengths.list[2].name, { w: 160, align: 'center', size: 21 }),
        tag(0, 612, strengths.note, { ...SOFT, w: 540, align: 'center' }),
        ...strengths.list.flatMap((x, k) => [
          tag(596, 36 + k * 212, x.name, { size: 30 }),
          tag(596, 82 + k * 212, x.text, { ...SOFT, size: 18, wrap: true, w: 268 }),
        ]),
      ],
    },
    [at('cv')]: {
      boxes: life.map((_, k) => box(0, k * 166, 864, 150)),
      tags: life.flatMap((x, k) => [
        tag(270, k * 166 + 20, x.name, { size: 27 }),
        tag(270, k * 166 + 63, x.role),
        tag(270, k * 166 + 93, x.text, SOFT),
      ]),
    },
    [at('education')]: {
      boxes: [
        box(0, 30, 571, 196),
        box(586, 30, 278, 196),
        ...education.won.map((_, k) => box(k * COLUMN, 241, 278, 112)),
        ...education.programs.flatMap((_, k) => [
          box(k * COLUMN, 368, 278, 226, { line: 'var(--wire)', fill: 'var(--bg)' }),
          box(k * COLUMN + 8, 376, 262, 210, { radius: 8, fill: 'transparent' }),
        ]),
        box(0, 609, 864, 66),
      ],
      tags: [
        tag(384, 72, education.top, { size: 20 }),
        tag(384, 106, education.topText, { ...SOFT, wrap: true, w: 170 }),
        tag(610, 54, education.school, { size: 23 }),
        tag(610, 98, education.degree),
        tag(610, 128, education.years, SOFT),
        tag(610, 172, education.scholarship, HOT),
        ...education.won.flatMap((x, k) => [
          tag(k * COLUMN + 24, 258, x.name),
          tag(k * COLUMN + 24, 287, x.text, { ...SOFT, size: 16, wrap: true, w: 236 }),
        ]),
        ...education.programs.flatMap((x, k) => [
          tag(k * COLUMN + 26, 392, x.by, { size: 16 }),
          tag(k * COLUMN + 26, 418, x.name, { size: 23 }),
          tag(k * COLUMN + 26, 454, x.kind, HOT),
          tag(k * COLUMN + 26, 479, x.when, { ...SOFT, size: 16 }),
        ]),
        tag(24, 629, education.moreCourses),
        tag(172, 629, education.moreFrom, SOFT),
      ],
    },
    [at('outside')]: {
      boxes: [...outside.things.map((_, k) => box(k * COLUMN, 50, 278, 338)), box(0, 452, 864, 112)],
      tags: [
        ...outside.things.flatMap((x, k) => [
          tag(k * COLUMN + 24, 252, x.name, { size: 21 }),
          tag(k * COLUMN + 24, 290, x.text, { ...SOFT, wrap: true, w: 236 }),
        ]),
        tag(0, 414, outside.games),
        tag(132, 478, outside.wow),
        tag(132, 508, outside.also, SOFT),
      ],
    },
  };
}
