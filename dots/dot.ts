/** How many dots there are. The story says 1,000, so it is exactly 1,000. */
export const COUNT = 1000;

/** 0 is the text colour, 1 is orange, 2 is the colour used on top of orange. */
export type Ink = 0 | 1 | 2;

export interface Dot {
  x: number;
  y: number;
  w: number;
  h: number;
  /** Rotation in radians. */
  turn: number;
  ink: Ink;
  alpha: number;
  /** Above 0 the dot grows a head and looks like a person. */
  person: number;
  /** Counts restarts. A dot that starts its path again jumps there and does not fly back. */
  lap: number;
}

/** Puts dot number k where it belongs at time t. */
export type Form = (k: number, t: number, o: Dot) => Dot;

/** What the visitor has pressed so far. The dots react to it. */
export interface Look {
  said: 'ask' | 'send' | null;
  trap: number | null;
}

export const blank = (): Dot => ({ x: 0, y: 0, w: 4, h: 4, turn: 0, ink: 0, alpha: 0, person: 0, lap: 0 });

export function set(
  o: Dot,
  x: number,
  y: number,
  w: number,
  h: number,
  ink: Ink = 0,
  alpha = 1,
  turn = 0,
  person = 0,
  lap = 0,
): Dot {
  o.x = x;
  o.y = y;
  o.w = w;
  o.h = h;
  o.turn = turn;
  o.ink = ink;
  o.alpha = alpha;
  o.person = person;
  o.lap = lap;
  return o;
}

/** A fixed random number from 0 to 1, always the same for the same dot and seed. */
export function random(k: number, seed: number) {
  const v = Math.sin(k * 12.9898 + seed * 78.233) * 43758.5453;
  return v - Math.floor(v);
}

export const ease = (t: number) => t * t * (3 - 2 * t);
export const clamp = (v: number, low = 0, high = 1) => Math.min(high, Math.max(low, v));

/** The golden angle: dots placed with it fill a circle evenly, like seeds in a sunflower. */
export const GOLDEN = 2.39996;

/** The point at distance d along the edge of a rectangle. */
export function around(x: number, y: number, w: number, h: number, d: number): [number, number] {
  const length = 2 * (w + h);
  d = ((d % length) + length) % length;
  if (d < w) return [x + d, y];
  if (d < w + h) return [x + w, y + d - w];
  if (d < 2 * w + h) return [x + w - (d - w - h), y + h];
  return [x, y + h - (d - 2 * w - h)];
}

/** Finds which group item k falls into, and its place inside the group. */
export function share(k: number, sizes: readonly number[]): [group: number, index: number] {
  let group = 0;
  while (group < sizes.length - 1 && k >= sizes[group]) k -= sizes[group++];
  return [group, k];
}
