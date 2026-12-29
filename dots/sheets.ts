import type { Content } from '@/content/types';
import { GOLDEN, set, type Form } from './dot';
import { PER_TEAM } from './data';

/** The first screen: twelve spreadsheets and emails floating in space, each made of dots. */

export interface Sheet {
  x: number;
  y: number;
  /** Closer (positive) or further away (negative). */
  depth: number;
  yaw: number;
  roll: number;
}
export interface Mail {
  subject: string;
  /** The number in the orange badge. */
  unread: number;
}
export interface Pile {
  sheets: Sheet[];
  mails: Partial<Record<number, Mail>>;
  /** Distance of the eye. Smaller means stronger perspective. */
  eye: number;
  sway: number;
  mailSize: number;
  half: { w: number; h: number };
  /** Spacing and size of the cells in a spreadsheet. */
  cell: { x: number; y: number; w: number; h: number; faint: number };
}
/** Where the mouse is, from -1 to 1. The sheets lean towards it. */
export interface Tilt {
  x: number;
  y: number;
}

const sheets = (rows: number[][]): Sheet[] =>
  rows.map(([x, y, depth, yaw, roll]) => ({ x, y, depth, yaw, roll }));

export const widePile = (m: Content['mails']): Pile => ({
  // prettier-ignore
  sheets: sheets([
    [775, 130, 60, .2, -.12], [1010, 96, -120, -.4, .16], [1212, 152, 60, .2, .08], [1420, 90, -60, -.5, -.12],
    [690, 330, -90, -.3, .14], [912, 322, 130, .16, -.06], [1130, 345, -30, -.45, .2], [1360, 330, 110, .4, -.16],
    [800, 525, 60, .2, .09], [1025, 545, -140, -.35, -.18], [1218, 540, 90, .18, .06], [1445, 525, -40, -.4, .18],
  ]),
  mails: {
    0: { subject: m.numbers, unread: 9 },
    2: { subject: m.which, unread: 3 },
    5: { subject: m.use, unread: 12 },
    8: { subject: m.news, unread: 5 },
    10: { subject: m.file, unread: 7 },
  },
  eye: 900,
  sway: 7,
  mailSize: 1,
  half: { w: 101, h: 60 },
  cell: { x: 15.5, y: 14.5, w: 10.5, h: 5, faint: 0.35 },
});

export const smallPile = (m: Content['mails']): Pile => ({
  // prettier-ignore
  sheets: sheets([
    [62, 46, 10, .16, -.09], [202, 36, -40, -.35, .16], [322, 50, 10, .3, .1], [18, 142, -20, -.3, .14],
    [130, 136, -10, .3, -.1], [264, 146, 10, .14, .07], [66, 240, 10, .16, .08], [206, 238, -40, -.3, -.16],
    [322, 250, 10, .3, .08], [18, 336, -10, .35, -.12], [152, 338, 10, .14, -.06], [294, 340, -10, -.35, .14],
  ]),
  mails: {
    0: { subject: m.numbers, unread: 9 },
    5: { subject: m.which, unread: 3 },
    6: { subject: m.use, unread: 12 },
    10: { subject: m.file, unread: 7 },
  },
  eye: 520,
  sway: 4,
  mailSize: 0.74,
  half: { w: 56, h: 34 },
  cell: { x: 8.6, y: 8.2, w: 5.9, h: 3, faint: 0.4 },
});

export interface Spot {
  x: number;
  y: number;
  scale: number;
  yaw: number;
  roll: number;
}

/** Where a point on sheet s lands on the screen. */
export function project(pile: Pile, tilt: Tilt, s: number, lx: number, ly: number, t: number): Spot {
  const S = pile.sheets[s];
  const yaw = S.yaw + Math.sin(t * 0.5 + s) * 0.16 + tilt.x * 0.35;
  const pitch = 0.12 + Math.cos(t * 0.4 + s * 2) * 0.12 - tilt.y * 0.3;
  const roll = S.roll + Math.sin(t * 0.3 + s * 3) * 0.05;
  const x1 = lx * Math.cos(roll) - ly * Math.sin(roll);
  const y1 = lx * Math.sin(roll) + ly * Math.cos(roll);
  const x2 = x1 * Math.cos(yaw);
  const z2 = -x1 * Math.sin(yaw);
  const y3 = y1 * Math.cos(pitch) - z2 * Math.sin(pitch);
  const z3 = y1 * Math.sin(pitch) + z2 * Math.cos(pitch) + S.depth;
  const scale = pile.eye / (pile.eye - z3);
  return {
    x: S.x + tilt.x * S.depth * 0.25 + x2 * scale,
    y: S.y + tilt.y * S.depth * 0.2 + Math.sin(t * 0.6 + s * 1.7) * pile.sway + y3 * scale,
    scale,
    yaw,
    roll,
  };
}

const LINES = [13, 11, 13, 8, 13, 12];

/** Dot q of an email: first the round sender picture, then lines of text. */
function mailDot(q: number): { x: number; y: number; w: number; h: number; sender: boolean } {
  if (q < 14) {
    const a = q * GOLDEN;
    const d = 2.7 * Math.sqrt(q + 0.5);
    return { x: -80 + Math.cos(a) * d, y: -36 + Math.sin(a) * d, w: 4.6, h: 4.6, sender: true };
  }
  let n = q - 14;
  let line = 0;
  while (n >= LINES[line]) n -= LINES[line++];
  return { x: -86 + n * 13.6, y: -11 + line * 12.4, w: 12, h: 3.4, sender: false };
}

/** Columns in a team's block of dots. The last team has a few dots fewer. */
export const columns = (team: number) => (team === 11 ? 11 : 12);

export const pileForm =
  (pile: Pile, tilt: Tilt): Form =>
  (k, t, o) => {
    const s = Math.floor(k / PER_TEAM);
    const q = k % PER_TEAM;
    if (pile.mails[s]) {
      const m = mailDot(q);
      const z = pile.mailSize;
      const at = project(pile, tilt, s, m.x * z, m.y * z, t);
      const w = m.w * z * at.scale * Math.cos(at.yaw);
      return set(o, at.x, at.y, w, m.h * z * at.scale, m.sender ? 1 : 0, m.sender ? 1 : 0.5, at.roll);
    }
    const c = q % columns(s);
    const r = Math.floor(q / columns(s));
    const { cell } = pile;
    const at = project(pile, tilt, s, (c - 5.5) * cell.x * (s === 11 ? 1.1 : 1), (r - 3) * cell.y, t);
    const head = r === 0;
    const alpha = head ? 1 : cell.faint + 0.45 * Math.min(1, at.scale * 0.85);
    return set(
      o,
      at.x,
      at.y,
      cell.w * at.scale * Math.cos(at.yaw),
      cell.h * at.scale,
      head ? 1 : 0,
      alpha,
      at.roll,
    );
  };
