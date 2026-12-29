export type Lang = 'en' | 'tr';

export interface Screen {
  title: string;
  lead?: string;
  text: string;
  /** The one sentence to remember, in bold. */
  more?: string;
  /** Used instead of `more` on small screens, where part of the picture is left out. */
  moreSmall?: string;
  /** Small print under the text on small screens. Large screens show it inside the picture. */
  note?: string;
  /** Label of the button that goes to the following screen. */
  next: string;
}
export interface Named {
  name: string;
  text: string;
}
export interface Answer {
  title: string;
  text: string;
}
export interface Program {
  name: string;
  by: string;
  kind: string;
  when: string;
  url: string;
  courses: string[];
}

export interface Content {
  lang: Lang;
  meta: { title: string; description: string };
  ui: Record<
    | 'tagline'
    | 'touch'
    | 'menu'
    | 'close'
    | 'toLight'
    | 'toDark'
    | 'goTo'
    | 'next'
    | 'step'
    | 'skip'
    | 'download'
    | 'seeAll'
    | 'allCertificates'
    | 'verify'
    | 'verifyOn',
    string
  >;
  nav: Record<'work' | 'built' | 'strengths' | 'cv' | 'education' | 'outside' | 'contact', string>;
  screens: Screen[];
  steps: { story: string[]; work: string[] };
  pile: string;
  mails: Record<'numbers' | 'which' | 'use' | 'news' | 'file', string>;
  talk: Record<'customer' | 'me' | 'ask' | 'question' | 'answer' | 'again', string>;
  plan: Record<
    | 'title'
    | 'found'
    | 'howMany'
    | 'some'
    | 'all'
    | 'someText'
    | 'allText'
    | 'noNumber'
    | 'noAnswer'
    | 'ready'
    | 'answered'
    | 'remind'
    | 'reminded',
    string
  > & { ideas: string[]; teams: { name: string; value?: string; late?: string }[] };
  wishes: { yes: string; no: string; list: string[] };
  reading: Record<'from' | 'hello' | 'need' | 'about' | 'comma' | 'laptops' | 'ask' | 'best', string> & {
    facts: { label: string; value: string; note: string }[];
    limits: Answer[];
  };
  turn: Record<'task' | 'two' | 'should' | 'ask' | 'send', string> & {
    teams: string[];
    asked: Answer;
    sent: Answer;
  };
  sourcing: { counts: string[]; labels: string[]; note: string };
  quotes: { offers: { name: string; price: string; ready: string }[]; note: string };
  breakIt: Record<'from' | 'hello' | 'line' | 'ready' | 'best' | 'note', string> & {
    traps: { label: string; line: string; title: string; text: string }[];
  };
  spending: { groups: string[]; odd: string; note: string };
  chat: Record<'ask' | 'answer' | 'source' | 'months' | 'note', string>;
  company: { people: string[]; note: string };
  internships: {
    jobs: { name: string; role: string; team: string; lines: string[]; tools: string }[];
    also: string;
    projects: Named[];
  };
  strengths: { bring: string; bringText: string; note: string; list: Named[] };
  life: { year: string; name: string; role: string; text: string }[];
  education: Record<
    | 'top'
    | 'topText'
    | 'school'
    | 'degree'
    | 'years'
    | 'scholarship'
    | 'degreeSmall'
    | 'moreCourses'
    | 'moreFrom',
    string
  > & {
    won: Named[];
    wonSmall: Named[];
    programs: Program[];
    others: { name: string; courses: string[] }[];
  };
  outside: { things: Named[]; games: string; wow: string; also: string };
}
