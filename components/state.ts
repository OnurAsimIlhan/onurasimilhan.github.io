import type { Content } from '@/content/types';
import type { Look } from '@/dots/dot';

/** What the visitor can change by pressing something in a picture. */
export interface Demo extends Look {
  /** Teams that got a reminder. */
  reminded: Record<number, boolean>;
}
export interface DemoProps {
  t: Content;
  demo: Demo;
  change: (part: Partial<Demo>) => void;
}
export const START: Demo = { said: null, trap: null, reminded: {} };
