export const ICONS = {
  listen: 'M4 5h16v11H11l-5 4v-4H4z',
  decide: 'M10 6h10M10 12h10M10 18h10M4 6l1.2 1.2L7.5 5M4 12l1.2 1.2L7.5 11M4 18l1.2 1.2L7.5 17',
  draw: 'M4 20l1.2-4.6L16 4.6l3.4 3.4L8.6 18.8zM13.6 7l3.4 3.4',
  build: 'M3 5h18v14H3zM3 9.5h18M6.5 7.3h.01M9.5 7.3h.01',
  ai: 'M9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0M12 9V5M9.4 13.6L5.5 17M14.6 13.6l3.9 3.4M10.5 4h3M3 18.5h4M17 18.5h4',
  ship: 'M12 15V4M7.5 8.5L12 4l4.5 4.5M4 15v5h16v-5',
  sourcing: 'M4 12a8 8 0 1 0 16 0a8 8 0 1 0-16 0M8.5 12a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0',
  quotes: 'M4 5h16v14H4zM4 10h16M4 14.5h16M10 5v14',
  spending: 'M4 20h16M7.5 16.5v-4M12 16.5v-10M16.5 16.5v-7',
  chat: 'M4 5h16v11H11l-5 4v-4H4z',
  company: 'M9 4h6v4H9zM3 16h6v4H3zM15 16h6v4h-6zM12 8v4M6 16v-4h12v4',
  internships: 'M4.5 4.5h6v6h-6zM13.5 4.5h6v6h-6zM4.5 13.5h6v6h-6zM13.5 13.5h6v6h-6z',
  sun: 'M8 12a4 4 0 1 0 8 0a4 4 0 1 0-8 0M12 3v1.5M12 19.5V21M3 12h1.5M19.5 12H21M5.6 5.6l1.1 1.1M17.3 17.3l1.1 1.1M18.4 5.6l-1.1 1.1M6.7 17.3l-1.1 1.1',
  moon: 'M20 14.5A8.5 8.5 0 1 1 9.5 4A6.8 6.8 0 0 0 20 14.5z',
  menu: 'M4 8h16M4 16h16',
  close: 'M6 6l12 12M18 6L6 18',
  down: 'M12 5v14M6 13l6 6 6-6',
} as const;
export type IconName = keyof typeof ICONS;

export function Icon({ name, line = 1.8 }: { name: IconName; line?: number }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={line}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={ICONS[name]} />
    </svg>
  );
}
