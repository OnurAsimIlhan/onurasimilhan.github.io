import { around, clamp, COUNT, ease, GOLDEN, random, set, share, type Form } from './dot';
import { GROUP, MONTH, OFFER, PER_TEAM, RING, SLOT, TIE, UNKNOWN } from './data';
import { later, type Layout, type Setup } from './layout';
import * as P from './pictures';
import { columns, pileForm, smallPile } from './sheets';

/**
 * Phones and tablets. Every picture has its own area of 350 by 392.
 * There are 25 pictures here: internships take three, and strengths take two.
 */
export const BUBBLES = [
  [86, 54],
  [264, 54],
  [86, 182],
  [264, 182],
  [86, 310],
  [264, 310],
];
export const PEOPLE = [
  [175, 26],
  [58, 154],
  [175, 154],
  [292, 154],
  [32, 284],
  [104, 284],
  [175, 284],
  [246, 284],
  [318, 284],
];

const OUTLINES: [number, number, number, number, 0 | 1][] = [
  [0, 0, 350, 380, 0],
  [14, 18, 170, 14, 0],
  [14, 70, 322, 34, 0],
  ...[0, 1, 2, 3].flatMap((i): [number, number, number, number, 0 | 1][] => [
    [8, 116 + i * 65, 334, 58, 0],
    ...(i > 1 ? [[22, 138 + i * 65, 100, 14, 0] as [number, number, number, number, 0]] : []),
    [236, 123 + i * 65, 94, 44, 1],
  ]),
];

export function small({ text, font, look, tilt }: Setup): Layout {
  const prepare: (() => void)[] = [];
  const pile = smallPile(text.mails);
  const pick = (...a: Parameters<typeof P.pick>) => later(prepare, () => P.pick(...a));
  const big = (t: string, px: number, y: number, x = 0, align: CanvasTextAlign = 'left') =>
    P.word(t, px, y, font, x, align);
  const rings =
    (z: number): P.Draw =>
    (g) =>
      RING.forEach(([x, y]) => {
        g.beginPath();
        g.arc(x * z, y * z, 175 * z, 0, 7);
        g.fill();
      });

  const question = pick(big('?', 256, 188, 85, 'center'), 170, 200, 90, 186);
  const people = later(prepare, () => [
    ...P.pick(P.size(0.56, P.person), 84, 90, 42, 80, 500),
    ...P.pick(P.size(0.56, P.person), 84, 90, 224, 80, 500),
  ]);
  const shield = pick(P.size(0.35, P.shield), 105, 130, 248, 38, 880);
  const bigCar = pick(P.size(2.3, P.car), 327, 230, 12, 92);
  const bigDrone = pick(P.size(1.62, P.drone), 344, 176, 3, 92);
  const projects = later(prepare, () => [
    ...P.pick(P.size(0.8, P.basket), 105, 86, 14, 18, 333),
    ...P.pick(P.size(0.8, P.lungs), 94, 87, 24, 147, 333),
    ...P.pick(P.size(0.8, P.plane), 87, 87, 24, 275, 334),
  ]);
  const Z = 0.64;
  const circles = later(prepare, () =>
    P.pick(rings(Z), 346, 352, 2, 0).map(([x, y]) => ({
      x,
      y,
      shared: RING.filter((c) => Math.hypot(x - 2 - c[0] * Z, y - c[1] * Z) < 175 * Z).length,
    })),
  );
  const minis = later(prepare, () =>
    [0, 1, 2].flatMap((n) =>
      P.pick(rings(0.12), 66, 67, 12, n * 129 + 24, n < 2 ? 333 : 334).map(([x, y]) => ({
        x,
        y,
        own: Math.hypot(x - 12 - RING[n][0] * 0.12, y - n * 129 - 24 - RING[n][1] * 0.12) < 21,
      })),
    ),
  );
  const top500 = pick(big('500', 70, 57), 140, 62, 18, 23, 520);
  const years = later(prepare, () =>
    text.life.flatMap((x, k) => P.pick(big(x.year, 40, 32), 112, 36, 14, k * 96 + 27, 250)),
  );
  const home = pick(P.size(0.42, P.house(15)), 78, 68, 15, 109, 240);
  const film = pick(P.size(0.4, P.film(13, 8)), 80, 52, 14, 207, 240);
  const pad = pick(P.gamepad, 84, 56, 13, 311, 100);
  const tr = text.lang === 'tr';
  const hello = pick(tr ? big('Selam.', 101, 165) : big('Hi.', 262, 236), 352, 262, tr ? 2 : 12, 50);
  const helloDot = tr ? 3.1 : 5.4;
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
    return set(o, x, y + Math.sin(t * 1.4 + x * 0.024) * 3, 2.9, 2.9, 1);
  };

  const teams: Form = (k, t, o) => {
    const s = Math.floor(k / PER_TEAM);
    const q = k % PER_TEAM;
    const x = (SLOT[s] % 3) * 119 + 13 + ((q % columns(s)) * 86) / (columns(s) - 1);
    const y = Math.floor(SLOT[s] / 3) * 90 + 52 + Math.floor(q / columns(s)) * 5.6;
    if (s >= 3) return set(o, x, y, 5.2, 3, 0, 0.6);
    return set(o, x + Math.sin(t * 5 + k * 2.1) * 1.8, y + Math.cos(t * 4.4 + k * 1.3) * 1.8, 3, 3, 1);
  };

  const decide: Form = (k, t, o) => {
    const ring = k % 3;
    const w = 342 + ring * 9;
    const h = 92 + ring * 9;
    const d = (Math.floor(k / 3) / 333.4) * 2 * (w + h) + t * (ring === 1 ? -14 : 14);
    const [x, y] = around(4 - ring * 4.5, 138 - ring * 4.5, w, h, d);
    return set(o, x, y, 2.5 - ring * 0.4, 2.5 - ring * 0.4, 1, 1 - ring * 0.28);
  };

  const draw: Form = (k, _, o) => {
    const a = drawing()[k];
    return a.ink ? set(o, a.x, a.y, 2.8, 2.8, 1) : set(o, a.x, a.y, 2.2, 2.2, 0, 0.75);
  };

  const bars =
    (waiting: boolean): Form =>
    (k, t, o) => {
      const s = Math.floor(k / PER_TEAM);
      const q = k % PER_TEAM;
      const x = 16.6 + (11 - s) * 27.15 + (q % 7) * 3.05;
      const y = 73 + Math.floor(q / 7) * 2.55;
      if (!waiting || s >= 3) return set(o, x, y, 2.3, 2.3);
      return set(o, x + Math.sin(t * 5 + k * 2.1), y + Math.cos(t * 4.4 + k), 2.3, 2.3, 1);
    };

  const reading: Form = (k, t, o) => {
    const run = random(k, 4) * 70 + t * 11;
    const v = run % 70;
    const odd = k % 11 === 0;
    const z = ease(clamp((v - 18) / 26));
    const from = 6 + random(k, 5) * 338;
    const to = 9 + (k % 25) * 13.8;
    const x = from + (to - from) * z + (1 - z) * Math.sin(t * 2 + k) * 3;
    const alpha = Math.min(1, v / 10, (70 - v) / 10) * (odd ? 1 : 0.8);
    return set(o, x, 164 + v, 2.8, 2.8 + z * 2, odd ? 1 : 0, alpha, 0, 0, Math.floor(run / 70));
  };

  const turn: Form = (k, t, o) => {
    const [x, y] = people()[k];
    const first = k < 500;
    if (look.said === 'send') {
      if (first) return set(o, x, y + Math.sin(t * 1.6), 2.8, 2.8, 1, 0.9);
      // Falls apart, but stays clear of the name below it.
      const a = random(k, 6) * 6.28 + t * 0.3;
      const d = random(k, 7) * 18;
      return set(o, x + Math.cos(a) * d * 1.6, y - 5 + Math.sin(a) * d * 0.5, 2.8, 2.8, 0, 0.25);
    }
    return set(o, x, y + Math.sin(t * 1.6 + (first ? 0 : 2)), 2.8, 2.8, 0, 0.9);
  };

  const employees: Form = (k, t, o) => {
    const c = k % 40;
    const r = Math.floor(k / 40);
    const y = 10 + r * 15.3 + Math.sin(t * 1.8 + c * 0.35 + r * 0.5) * 1.2;
    return set(o, 1.5 + c * 8.9, y, 5.4, 6.6, 2, 1, 0, 0.58);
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
    const d = [84 + 66 * Math.sqrt(u), 57 + (k % 2) * 11, 38, 13][ring];
    const z = [1.9 + random(k, 13) * 1.4, 3.8, 6.4, 17][ring];
    const alpha = ring ? 1 : 0.35 + 0.45 * random(k, 14);
    return set(o, 175 + Math.cos(angle) * d, 152 + Math.sin(angle) * d, z, z, ring === 3 ? 1 : 0, alpha);
  };

  const quotes: Form = (k, t, o) => {
    if (k < 440) {
      const n = Math.floor(k / 110);
      const c = (k % 110) % 11;
      const r = Math.floor((k % 110) / 11);
      const a = [-0.052, 0.044, -0.035, 0.052][n];
      const lx = n === 2 ? (c < 5 ? -33 + c * 5.6 : 5 + (c - 5) * 5.6) : -32 + c * 6.4;
      const ly = -27 + r * 6 + (n === 3 ? Math.sin(lx * 0.25 + r * 1.3) * 2.6 : 0);
      const x = 42 + lx * Math.cos(a) - ly * Math.sin(a);
      const y = 44 + n * 97 + lx * Math.sin(a) + ly * Math.cos(a);
      return set(o, x, y, [4.4, 2.8, 3.8, 5][n], [2.2, 3.4, 2.2, 1.8][n], 0, 0.62, a);
    }
    if (k < 600) {
      const n = Math.floor((k - 440) / 40);
      const run = random(k, 21) + t * 0.28;
      const f = run % 1;
      const y = 44 + n * 97 + (random(k, 22) - 0.5) * (50 - 34 * ease(f));
      return set(
        o,
        86 + f * 34,
        y,
        2.8,
        2.8,
        1,
        Math.min(1, f / 0.15, (1 - f) / 0.15),
        0,
        0,
        Math.floor(run),
      );
    }
    const [n, q] = share(k - 600, OFFER);
    return set(o, 136 + Math.floor(q / 3) * 4.9, n * 97 + 65 + (q % 3) * 5, 3.9, 3.9);
  };

  const breakIt: Form = (k, t, o) => {
    if (k < 880) {
      const [x, y] = shield()[k];
      return set(o, x, y + Math.sin(t * 1.2 + x * 0.03) * 1.5, 2.9, 2.9, 0, 0.85);
    }
    if (look.trap !== null) {
      const bounce = Math.abs(Math.sin(t * 2.4 + random(k, 23) * 6)) * 14;
      return set(o, 248 - bounce - random(k, 25) * 4, 62 + random(k, 24) * 62, 3.4, 3.4, 1);
    }
    const a = random(k, 23) * 6.283 + t * (0.5 + random(k, 24));
    const d = 3 + random(k, 25) * 9;
    return set(o, 236 + Math.cos(a) * d, 168 + Math.sin(a) * d, 3.4, 3.4, 1);
  };

  const spending: Form = (k, t, o) => {
    const [n, q] = share(k, GROUP);
    const odd = n === 3 && q < 45;
    const a = q * GOLDEN + t * (n % 2 ? -0.07 : 0.07);
    const d = 3.25 * Math.sqrt(q + 0.5);
    const alpha = odd ? 1 : [0.95, 0.8, 0.65, 0.8, 0.65, 0.95][n];
    return set(
      o,
      BUBBLES[n][0] + Math.cos(a) * d,
      BUBBLES[n][1] + Math.sin(a) * d,
      4.6,
      4.6,
      odd ? 1 : 0,
      alpha,
    );
  };

  const chat: Form = (k, t, o) => {
    const [n, q] = share(
      k,
      MONTH.map((m) => m * 4),
    );
    const up = Math.floor(q / 4);
    const most = n === 10;
    const y = 348 - up * 5.6 + Math.sin(t * 1.6 + n * 0.6 + up * 0.12);
    return set(o, 18 + n * 27.2 + (q % 4) * 5.4, y, 4.5, 4.5, most ? 1 : 0, most ? 1 : 0.75);
  };

  const tie = (l: number, f: number) => {
    const a = PEOPLE[TIE[l][0]];
    const b = PEOPLE[TIE[l][1]];
    return [a[0] + (b[0] - a[0]) * ease(f), a[1] + 48 + (b[1] - a[1] - 74) * f];
  };
  const company: Form = (k, t, o) => {
    if (k < 540) {
      const n = Math.floor(k / 60);
      const q = k % 60;
      const [x, y] = PEOPLE[n];
      if (n === UNKNOWN) {
        const a = (q / 60) * 6.283 + t * 0.5;
        const z = q % 5 ? 2 : 4;
        return set(o, x + Math.cos(a) * 20, y + Math.sin(a) * 20, z, z, 1);
      }
      const a = q * GOLDEN + t * 0.15;
      const d = 2.6 * Math.sqrt(q + 0.5);
      return set(o, x + Math.cos(a) * d, y + Math.sin(a) * d, 3.8, 3.8);
    }
    if (k < 900) {
      const [x, y] = tie(Math.floor((k - 540) / 45), ((k - 540) % 45) / 44);
      return set(o, x, y, 2.2, 2.2, 0, 0.6);
    }
    const run = random(k, 26) + t * 0.22;
    const f = run % 1;
    const [x, y] = tie(6, f);
    const alpha = Math.min(1, f / 0.1, (1 - f) / 0.1);
    return set(o, x + (random(k, 27) - 0.5) * 7, y, 3, 3, 1, alpha, 0, 0, Math.floor(run));
  };

  const carForm: Form = (k, t, o) => {
    const [x, y] = bigCar()[k];
    return set(o, x + Math.sin(t * 0.9) * 5, y, 5.2, 5.2);
  };
  const droneForm: Form = (k, t, o) => {
    const [x, y] = bigDrone()[k];
    return set(o, x, y + Math.sin(t * 1.3 + x * 0.006) * 6, 3.7, 3.7);
  };
  const projectForm: Form = (k, _, o) => {
    const [x, y] = projects()[k];
    return set(o, x, y, 3.3, 3.3, 0, 0.8);
  };

  const strengths: Form = (k, t, o) => {
    const { x, y, shared } = circles()[k];
    const all = shared === 3;
    const wave = all ? Math.sin(t * 2.2 - Math.hypot(x - 175, y - 171) * 0.09) : 0;
    const z = [5, 5, 6, 7.6][shared] + wave;
    return set(o, x, y + 14, z, z, all ? 1 : 0, [0.4, 0.4, 0.75, 1][shared]);
  };
  const bring: Form = (k, _, o) => {
    const { x, y, own } = minis()[k];
    return set(o, x, y, 2.3, 2.3, own ? 1 : 0, own ? 1 : 0.4);
  };

  const cv: Form = (k, _, o) => {
    const [x, y] = years()[k];
    return k < 250 ? set(o, x, y, 2.1, 2.1, 1) : set(o, x, y, 2.1, 2.1, 0, 0.85);
  };

  const education: Form = (k, t, o) => {
    if (k < 520) {
      const [x, y] = top500()[k];
      return set(o, x, y, 2.3, 2.3, 1);
    }
    const n = Math.floor((k - 520) / 160);
    const [x, y] = P.seal(Math.floor(((k - 520) % 160) * 2.08), t);
    return set(o, n * 119.5 + 55.5 + x * 0.46, 300 + y * 0.46, 1.8, 1.8, 1);
  };

  const outside: Form = (k, t, o) => {
    if (k < 100) {
      const [x, y] = around(24, 11, 58, 70, k * 2.56);
      return set(o, x, y, 2.3, 2.3);
    }
    if (k < 260) {
      const n = k < 180 ? 0 : 1;
      const q = (k - 100) % 80;
      const d = 2.4 + (q % 16) * 0.74;
      const a = Math.floor(q / 16) * 1.2566 + d * 0.1 + t * (n ? -1.1 : 1.1);
      return set(o, 44 + Math.cos(a) * d, 30 + n * 32 + Math.sin(a) * d, 2, 2, n ? 0 : 1);
    }
    if (k < 300) {
      const q = k - 260;
      return set(o, 65 + (q % 4) * 3.4, 21 + Math.floor(q / 4) * 5.6, 2.1, 2.1, 0, 0.7);
    }
    if (k < 540) {
      const [x, y] = home()[k - 300];
      return set(o, x, y, 2.3, 2.3);
    }
    if (k < 600) {
      const n = Math.floor((k - 540) / 20);
      const q = (k - 540) % 20;
      const d = 1.1 * Math.sqrt(q + 0.5);
      const jump = Math.max(0, Math.sin(t * 2.6 - n * 0.8)) * 4;
      return set(
        o,
        53 + (n - 1) * 13 + Math.cos(q * GOLDEN) * d,
        154 - jump + Math.sin(q * GOLDEN) * d,
        2.2,
        2.2,
        1,
      );
    }
    if (k < 840) {
      const [x, y] = film()[k - 600];
      return set(o, x, y, 2.3, 2.3);
    }
    if (k < 900) {
      const c = (k - 840) % 30;
      const played = c / 30 < (t * 0.12 + 0.35) % 1;
      const y = 267 + Math.floor((k - 840) / 30) * 3;
      return set(o, 16 + c * 2.62, y, 2, 2, played ? 1 : 0, played ? 1 : 0.35);
    }
    const [x, y] = pad()[k - 900];
    return set(o, x, y, 4.2, 4.2, 0, 0.8);
  };

  const contact: Form = (k, t, o) => {
    const [x, y] = hello()[k];
    const z = helloDot * (1 + Math.sin(t * 2.4 - x * 0.026 + y * 0.017) * 0.18);
    return set(o, x, y + Math.sin(t * 2 - x * 0.026) * 6, z, z, 1);
  };

  return {
    // prettier-ignore
    forms: [
      pileForm(pile, tilt), complaint, teams, decide, draw, bars(true), reading, turn, bars(false), employees,
      sourcing, quotes, breakIt, spending, chat, company, carForm, droneForm, projectForm, strengths, bring, cv,
      education, outside, contact,
    ],
    pile,
    push: { radius: 60, force: 24, hop: 5 },
    stray: 34,
    start: { x: 175, y: 188, near: 260, far: 560 },
    prepare,
  };
}
