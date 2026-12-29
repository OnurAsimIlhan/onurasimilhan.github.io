import type { Content } from '@/content/types';
import type { Form, Look } from './dot';
import type { Pile, Tilt } from './sheets';

export interface Setup {
  text: Content;
  font: string;
  look: Look;
  tilt: Tilt;
}
/** One set of pictures: a place for every dot on every screen. */
export interface Layout {
  forms: Form[];
  pile: Pile;
  /** How far the mouse pushes dots away, and how strongly. */
  push: { radius: number; force: number; hop: number };
  /** How far dots stray from the straight line between two pictures. */
  stray: number;
  /** Where the dots come from when the page opens. */
  start: { x: number; y: number; near: number; far: number };
  /** Pictures that take a moment to work out. Doing them early keeps scrolling smooth. */
  prepare: (() => void)[];
}

/** Remembers the result, and adds it to the list of things to prepare early. */
export function later<T>(list: (() => void)[], make: () => T): () => T {
  let value: T | undefined;
  const get = () => (value ??= make());
  list.push(get);
  return get;
}
