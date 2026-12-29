/** The 22 screens in order. The names are also the links to them, such as /#sourcing. */
export const SCREENS = [
  'start',
  'complaint',
  'problem',
  'decide',
  'draw',
  'build',
  'ai',
  'your-turn',
  'ship',
  'dots',
  'sourcing',
  'quotes',
  'break-it',
  'spending',
  'chat',
  'company',
  'internships',
  'strengths',
  'cv',
  'education',
  'outside',
  'contact',
] as const;
export type ScreenName = (typeof SCREENS)[number];

export const LAST = SCREENS.length - 1;
export const at = (name: ScreenName) => SCREENS.indexOf(name);

/** Pixels of scrolling per screen on large screens. */
export const PACE = 370;

/** Small screens show 25 pictures: internships become three, strengths become two. */
export const PICTURES: number[] = SCREENS.flatMap((name, i) =>
  Array.from({ length: name === 'internships' ? 3 : name === 'strengths' ? 2 : 1 }, () => i),
);

/** The six steps under the picture, and which screens belong to each. */
const STORY: ScreenName[][] = [
  ['complaint', 'problem'],
  ['decide'],
  ['draw'],
  ['build'],
  ['ai', 'your-turn'],
  ['ship'],
];
const WORK: ScreenName[][] = [
  ['sourcing'],
  ['quotes', 'break-it'],
  ['spending'],
  ['chat'],
  ['company'],
  ['internships'],
];

export function progress(screen: number) {
  const name = SCREENS[screen];
  const story = screen <= at('dots');
  const steps = story ? STORY : WORK;
  const found = steps.findIndex((s) => s.includes(name));
  return {
    part: story ? ('story' as const) : ('work' as const),
    /** -1 before the first step. */
    step: found >= 0 ? found : screen > at('internships') ? steps.length - 1 : -1,
    visible: name !== 'dots' && screen <= at('internships'),
    targets: steps.map((s) => at(s[0])),
  };
}

/** The menu: name, first screen and last screen. */
export const MENU = {
  work: [at('start'), at('dots')],
  built: [at('sourcing'), at('internships')],
  strengths: [at('strengths'), at('strengths')],
  cv: [at('cv'), at('cv')],
  education: [at('education'), at('education')],
  outside: [at('outside'), at('outside')],
  contact: [at('contact'), at('contact')],
} as const;

/** From a list of resting positions to a position between them: 2.5 is halfway from 2 to 3. */
export function between(rests: number[], y: number) {
  if (y <= rests[0]) return 0;
  for (let i = 1; i < rests.length; i++)
    if (y < rests[i]) return i - 1 + (y - rests[i - 1]) / (rests[i] - rests[i - 1]);
  return rests.length - 1;
}
