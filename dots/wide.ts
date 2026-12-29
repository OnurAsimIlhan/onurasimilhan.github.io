import { around, clamp, COUNT, ease, GOLDEN, random, set, share, type Form } from './dot';
import { GROUP, MONTH, OFFER, PER_TEAM, RING, SLOT, TIE, UNKNOWN } from './data';
import { later, type Layout, type Setup } from './layout';
import * as P from './pictures';
import { columns, pileForm, widePile } from './sheets';

/**
 * Large screens. Everything is drawn on an artboard of 1440 by 832.
 * The picture area starts at (LEFT, TOP) and is 864 wide.
 */
export const LEFT = 540;
export const TOP = 40;

/** Centres of the bubbles, and of the people in the company picture. The texts next to them use these too. */
export const BUBBLES = [
  [126, 118],
  [418, 118],
  [708, 118],
  [160, 400],
  [440, 400],
  [690, 400],
];
export const PEOPLE = [
  [432, 44],
  [160, 250],
  [432, 250],
  [704, 250],
  [70, 460],
  [250, 460],
  [432, 460],
  [614, 460],
  [794, 460],
];

/** The outlines of the rough drawing: x, y, width, height, orange or not. */
const OUTLINES: [number, number, number, number, 0 | 1][] = [
  [540, 40, 864, 604, 0],
  [568, 64, 230, 20, 0],
  [568, 112, 806, 40, 0],
  ...[0, 1, 2, 3].flatMap((i): [number, number, number, number, 0 | 1][] => [
    [564, 224 + i * 100, 816, 86, 0],
    [580, 255 + i * 100, 130, 20, 0],
    [1236, 242 + i * 100, 128, 46, 1],
  ]),
];

export function wide({ text, font, look, tilt }: Setup): Layout {
  const prepare: (() => void)[] = [];
  const pile = widePile(text.mails);
  const pick = (...a: Parameters<typeof P.pick>) => later(prepare, () => P.pick(...a));
  const big = (t: string, px: number, y: number, x = 0, align: CanvasTextAlign = 'left') =>
    P.word(t, px, y, font, x, align);
  const small = (d: P.Draw) => P.size(0.46, d);

  const question = pick(big('?', 540, 440, 170, 'center'), 340, 460, 1090, 120);
  const people = later(prepare, () => [
    ...P.pick(P.person, 150, 160, 566, 163, 500),
    ...P.pick(P.person, 150, 160, 1008, 163, 500),
  ]);
  const projects = later(prepare, () =>
    [
      P.pick(P.car, 142, 100, 564, 58, 340),
      P.pick(P.drone, 212, 108, 1004, 54, 340),
      P.pick(small(P.basket), 60, 50, 558, 517, 106),
      P.pick(small(P.lungs), 52, 50, 853, 517, 107),
      P.pick(small(P.plane), 49, 49, 1146, 517, 107),
    ].flatMap((points, which) => points.map(([x, y]) => ({ x, y, which }))),
  );
  const shield = pick(P.shield, 300, 370, LEFT + 514, TOP + 26, 880);
  const circles = later(prepare, () =>
    P.pick(
      (g) =>
        RING.forEach(([x, y]) => {
          g.beginPath();
          g.arc(x, y, 175, 0, 7);
          g.fill();
        }),
      540,
      550,
      LEFT,
      TOP,
    ).map(([x, y]) => ({
      x,
      y,
      shared: RING.filter((c) => Math.hypot(x - LEFT - c[0], y - TOP - c[1]) < 175).length,
    })),
  );
  const years = later(prepare, () =>
    text.life.flatMap((x, k) => P.pick(big(x.year, 82, 66), 236, 72, LEFT + 30, TOP + k * 166 + 43, 250)),
  );
  const top500 = pick(big('500', 150, 116), 318, 128, 566, 114, 520);
  const home = pick(P.house(13), 180, 156, 857, 108, 240);
  const film = pick(P.film(11, 6), 200, 130, 1150, 108, 240);
  const pad = pick(P.gamepad, 84, 56, 564, 520, 100);
  const tr = text.lang === 'tr';
  const hello = pick(tr ? big('Selam.', 226, 330) : big('Hi.', 555, 440), 800, 470, tr ? 622 : 660, 130);
  const helloDot = tr ? 7 : 11;
  const drawing = later(prepare, () => {
    const total = OUTLINES.reduce((s, b) => s + 2 * (b[2] + b[3]), 0);
    return Array.from({ length: COUNT }, (_, k) => {
      const [box, d] = share(
        (k * total) / COUNT,
        OUTLINES.map((b) => 2 * (b[2] + b[3])),
      );
      const [x, y, w, h, ink] = OUTLINES[box];
      const at = around(x, y, w, h, d);
      return { x: at[0], y: at[1], ink };
    });
  });

  const complaint: Form = (k, t, o) => {
    const [x, y] = question()[k];
    return set(o, x, y + Math.sin(t * 1.4 + x * 0.012) * 5, 5.6, 5.6, 1);
  };

  const teams: Form = (k, t, o) => {
    const s = Math.floor(k / PER_TEAM);
    const q = k % PER_TEAM;
    const late = s < 3;
    const x = LEFT + (SLOT[s] % 4) * 221 + 22 + ((q % columns(s)) * 156.2) / (columns(s) - 1);
    const y = 124 + Math.floor(SLOT[s] / 4) * 176 + 54 + Math.floor(q / columns(s)) * 9;
    if (!late) return set(o, x, y, 9.5, 4.5, 0, 0.6);
    return set(o, x + Math.sin(t * 5 + k * 2.1) * 3.4, y + Math.cos(t * 4.4 + k * 1.3) * 3.4, 4.5, 4.5, 1);
  };

  const decide: Form = (k, t, o) => {
    const ring = k % 3;
    const w = 702 + ring * 16;
    const h = 150 + ring * 16;
    const d = (Math.floor(k / 3) / 333.4) * 2 * (w + h) + t * (ring === 1 ? -26 : 26);
    const [x, y] = around(621 - ring * 8, 265 - ring * 8, w, h, d);
    return set(o, x, y, 4.4 - ring * 0.8, 4.4 - ring * 0.8, 1, 1 - ring * 0.28);
  };

  const draw: Form = (k, _, o) => {
    const a = drawing()[k];
    return a.ink ? set(o, a.x, a.y, 4, 4, 1) : set(o, a.x, a.y, 3.2, 3.2, 0, 0.75);
  };

  const bars =
    (waiting: boolean): Form =>
    (k, t, o) => {
      const s = Math.floor(k / PER_TEAM);
      const q = k % PER_TEAM;
      const late = waiting && s < 3;
      const x = 568 + (11 - s) * 67.7 + 4 + ((q % columns(s)) * 53.35) / (columns(s) - 1);
      const y = 115 + Math.floor(q / columns(s)) * 5.6;
      if (!late) return set(o, x, y, 4.2, 4.6);
      return set(o, x + Math.sin(t * 5 + k * 2.1) * 2, y + Math.cos(t * 4.4 + k) * 2, 3, 3, 1);
    };

  const reading: Form = (k, t, o) => {
    const run = random(k, 4) * 880 + t * 58;
    const v = run % 880;
    const odd = k % 11 === 0;
    const z = ease(clamp((v - 250) / 150));
    const lane = odd ? -4.6 : (k % 10) - 3.5;
    const loose = (random(k, 5) - 0.5) * 84 + Math.sin(t * 2 + k) * 6;
    const edge = Math.min(1, v / 40, (880 - v) / 40);
    const y = 446 + (1 - z) * loose + z * lane * 8.4;
    return set(
      o,
      532 + v,
      y,
      4.2 + z * 3.4,
      4.2,
      odd ? 1 : 0,
      edge * (odd ? 1 : 0.8),
      0,
      0,
      Math.floor(run / 880),
    );
  };

  const turn: Form = (k, t, o) => {
    const [x, y] = people()[k];
    const first = k < 500;
    if (look.said === 'send') {
      if (first) return set(o, x, y + Math.sin(t * 1.6) * 2, 4.8, 4.8, 1, 0.9);
      // Falls apart, but stays clear of the name next to it.
      const a = random(k, 6) * 6.28 + t * 0.3;
      const d = random(k, 7) * 30;
      return set(o, x - 6 + Math.cos(a) * d, y + Math.sin(a) * d, 4.8, 4.8, 0, 0.25);
    }
    return set(o, x, y + Math.sin(t * 1.6 + (first ? 0 : 2)) * 2, 4.8, 4.8, 0, 0.9);
  };

  const employees: Form = (k, t, o) => {
    const c = k % 40;
    const r = Math.floor(k / 40);
    return set(
      o,
      551 + c * 21.6,
      60 + r * 30.2 + Math.sin(t * 1.8 + c * 0.35 + r * 0.5) * 2.2,
      11.5,
      13,
      2,
      1,
      0,
      1,
    );
  };

  const sourcing: Form = (k, t, o) => {
    const [ring, q] = share(k, [916, 72, 9, 3]);
    const u = (k * 0.754878) % 1;
    const angle = [
      ((k * 0.56984) % 1) * 6.283 + t * 0.06,
      (q / 72) * 6.283 - t * 0.1,
      (q / 9) * 6.283 + t * 0.16,
      (q / 3) * 6.283 - 1.57 - t * 0.3,
    ][ring];
    const d = [156 + 128 * Math.sqrt(u), 106 + (k % 2) * 20, 70, 24][ring];
    const z = [3 + random(k, 13) * 2.4, 6.4, 11, 30][ring];
    const alpha = ring ? 1 : 0.3 + 0.45 * random(k, 14);
    return set(o, 836 + Math.cos(angle) * d, 330 + Math.sin(angle) * d, z, z, ring === 3 ? 1 : 0, alpha);
  };

  const quotes: Form = (k, t, o) => {
    if (k < 440) {
      // four letters, each written in its own way
      const n = Math.floor(k / 110);
      const c = (k % 110) % 11;
      const r = Math.floor((k % 110) / 11);
      const a = [-0.052, 0.044, -0.035, 0.052][n];
      const lx = [-96 + c * 18, -98 + c * 19.6, c < 5 ? -100 + c * 17 : 14 + (c - 5) * 17, -96 + c * 18][n];
      const ly = -43 + r * 9.6 + (n === 3 ? Math.sin(lx * 0.09 + r * 1.3) * 5 : 0);
      const x = 665 + lx * Math.cos(a) - ly * Math.sin(a);
      const y = 105 + n * 148 + lx * Math.sin(a) + ly * Math.cos(a);
      return set(o, x, y, [12, 6, 11, 14][n], [4, 6, 4, 3][n], 0, 0.62, a);
    }
    if (k < 600) {
      // moving from the letter into the table
      const n = Math.floor((k - 440) / 40);
      const run = random(k, 21) + t * 0.28;
      const f = run % 1;
      const y = 105 + n * 148 + (random(k, 22) - 0.5) * (78 - 58 * ease(f));
      return set(o, 804 + f * 110, y, 5, 5, 1, Math.min(1, f / 0.15, (1 - f) / 0.15), 0, 0, Math.floor(run));
    }
    const [n, q] = share(k - 600, OFFER);
    return set(o, 948 + Math.floor(q / 3) * 10.2, 128 + n * 148 + (q % 3) * 10, 7.6, 7.6);
  };

  const breakIt: Form = (k, t, o) => {
    if (k < 880) {
      const [x, y] = shield()[k];
      return set(o, x, y + Math.sin(t * 1.2 + x * 0.01) * 3, 8, 8, 0, 0.85);
    }
    if (look.trap !== null) {
      const bounce = Math.abs(Math.sin(t * 2.4 + random(k, 23) * 6)) * 34;
      return set(o, 1050 - bounce - random(k, 25) * 8, 126 + random(k, 24) * 150, 6, 6, 1);
    }
    const a = random(k, 23) * 6.283 + t * (0.5 + random(k, 24));
    const d = 8 + random(k, 25) * 20;
    return set(o, 1010 + Math.cos(a) * d, 250 + Math.sin(a) * d, 6, 6, 1);
  };

  const spending: Form = (k, t, o) => {
    const [n, q] = share(k, GROUP);
    const odd = n === 3 && q < 45;
    const a = q * GOLDEN + t * (n % 2 ? -0.07 : 0.07);
    const d = 7 * Math.sqrt(q + 0.5);
    const alpha = odd ? 1 : [0.95, 0.8, 0.65, 0.8, 0.65, 0.95][n];
    const [x, y] = BUBBLES[n];
    return set(o, LEFT + x + Math.cos(a) * d, TOP + y + Math.sin(a) * d, 9.4, 9.4, odd ? 1 : 0, alpha);
  };

  const chat: Form = (k, t, o) => {
    const [n, q] = share(
      k,
      MONTH.map((m) => m * 4),
    );
    const up = Math.floor(q / 4);
    const most = n === 10;
    const y = 566 - up * 8.7 + Math.sin(t * 1.6 + n * 0.6 + up * 0.12) * 1.6;
    return set(o, 573 + n * 61 + (q % 4) * 10.6, y, 7.6, 7.6, most ? 1 : 0, most ? 1 : 0.75);
  };

  const tie = (l: number, f: number) => {
    const a = PEOPLE[TIE[l][0]];
    const b = PEOPLE[TIE[l][1]];
    return [LEFT + a[0] + (b[0] - a[0]) * ease(f), TOP + a[1] + 72 + (b[1] - a[1] - 116) * f];
  };
  const company: Form = (k, t, o) => {
    if (k < 540) {
      const n = Math.floor(k / 60);
      const q = k % 60;
      const x = LEFT + PEOPLE[n][0];
      const y = TOP + PEOPLE[n][1];
      if (n === UNKNOWN) {
        const a = (q / 60) * 6.283 + t * 0.5;
        const z = q % 5 ? 3 : 6;
        return set(o, x + Math.cos(a) * 32, y + Math.sin(a) * 32, z, z, 1);
      }
      const a = q * GOLDEN + t * 0.15;
      const d = 4.1 * Math.sqrt(q + 0.5);
      return set(o, x + Math.cos(a) * d, y + Math.sin(a) * d, 6, 6);
    }
    if (k < 900) {
      const [x, y] = tie(Math.floor((k - 540) / 45), ((k - 540) % 45) / 44);
      return set(o, x, y, 3.6, 3.6, 0, 0.6);
    }
    const run = random(k, 26) + t * 0.22;
    const f = run % 1;
    const [x, y] = tie(6, f);
    const alpha = Math.min(1, f / 0.1, (1 - f) / 0.1);
    return set(o, x + (random(k, 27) - 0.5) * 12, y, 5, 5, 1, alpha, 0, 0, Math.floor(run));
  };

  const internships: Form = (k, t, o) => {
    const { x, y, which } = projects()[k];
    if (which > 1) return set(o, x, y, 3, 3, 0, 0.6);
    const lift = which === 1 ? Math.sin(t * 1.3) * 3 : 0;
    return set(o, x + Math.sin(t * 0.9 + which * 2) * 4, y + lift, 4.4, 4.4);
  };

  const strengths: Form = (k, t, o) => {
    const { x, y, shared } = circles()[k];
    const all = shared === 3;
    const wave = all ? Math.sin(t * 2.2 - Math.hypot(x - 810, y - 306) * 0.06) * 1.6 : 0;
    const z = [8, 8, 9.5, 12][shared] + wave;
    return set(o, x, y, z, z, all ? 1 : 0, [0.4, 0.4, 0.75, 1][shared]);
  };

  const cv: Form = (k, _, o) => {
    const [x, y] = years()[k];
    return k < 250 ? set(o, x, y, 4, 4, 1) : set(o, x, y, 4, 4, 0, 0.85);
  };

  const education: Form = (k, t, o) => {
    if (k < 520) {
      const [x, y] = top500()[k];
      return set(o, x, y, 4.2, 4.2, 1);
    }
    const n = Math.floor((k - 520) / 160);
    const [x, y] = P.seal(Math.floor(((k - 520) % 160) * 2.08), t);
    return set(o, LEFT + n * 293 + 222 + x * 0.72, TOP + 532 + y * 0.72, 2.8, 2.8, 1);
  };

  const outside: Form = (k, t, o) => {
    if (k < 100) {
      const [x, y] = around(568, 110, 132, 158, k * 5.8);
      return set(o, x, y, 5, 5);
    }
    if (k < 260) {
      // the two fans in the computer
      const n = k < 180 ? 0 : 1;
      const q = (k - 100) % 80;
      const d = 5 + (q % 16) * 1.75;
      const a = Math.floor(q / 16) * 1.2566 + d * 0.045 + t * (n ? -1.1 : 1.1);
      return set(o, 614 + Math.cos(a) * d, 152 + n * 74 + Math.sin(a) * d, 4.2, 4.2, n ? 0 : 1);
    }
    if (k < 300) {
      const q = k - 260;
      return set(o, 662 + (q % 4) * 7, 132 + Math.floor(q / 4) * 12.6, 4.4, 4.4, 0, 0.7);
    }
    if (k < 540) {
      const [x, y] = home()[k - 300];
      return set(o, x, y, 4.8, 4.8);
    }
    if (k < 600) {
      // three dots jumping inside the house, as if somebody is typing
      const n = Math.floor((k - 540) / 20);
      const q = (k - 540) % 20;
      const d = 2.3 * Math.sqrt(q + 0.5);
      const jump = Math.max(0, Math.sin(t * 2.6 - n * 0.8)) * 9;
      return set(
        o,
        947 + (n - 1) * 30 + Math.cos(q * GOLDEN) * d,
        208 - jump + Math.sin(q * GOLDEN) * d,
        4.4,
        4.4,
        1,
      );
    }
    if (k < 840) {
      const [x, y] = film()[k - 600];
      return set(o, x, y, 4.8, 4.8);
    }
    if (k < 900) {
      const c = (k - 840) % 30;
      const played = c / 30 < (t * 0.12 + 0.35) % 1;
      const y = 254 + Math.floor((k - 840) / 30) * 6.5;
      return set(o, 1156 + c * 6.5, y, 4.6, 4.6, played ? 1 : 0, played ? 1 : 0.35);
    }
    const [x, y] = pad()[k - 900];
    return set(o, x, y, 4.4, 4.4, 0, 0.8);
  };

  const contact: Form = (k, t, o) => {
    const [x, y] = hello()[k];
    const z = helloDot * (1 + Math.sin(t * 2.4 - x * 0.012 + y * 0.008) * 0.18);
    return set(o, x, y + Math.sin(t * 2 - x * 0.012) * 12, z, z, 1);
  };

  return {
    // prettier-ignore
    forms: [
      pileForm(pile, tilt), complaint, teams, decide, draw, bars(true), reading, turn, bars(false), employees,
      sourcing, quotes, breakIt, spending, chat, company, internships, strengths, cv, education, outside, contact,
    ],
    pile,
    push: { radius: 110, force: 46, hop: 9 },
    stray: 70,
    start: { x: 1050, y: 330, near: 500, far: 1200 },
    prepare,
  };
}
