import { useEffect, useRef, useState, type MouseEvent } from 'react';
import type { Content } from '@/content/types';
import { site } from '@/content/site';
import { LAST, MENU, SCREENS } from '@/lib/screens';
import { currentTheme, saveTheme, type Theme } from '@/lib/theme';
import { Icon } from './Icon';

type Item = keyof typeof MENU;
const ON_BAR: Item[] = ['work', 'built', 'strengths', 'cv'];
const IN_MENU: Item[] = ['work', 'built', 'strengths', 'cv', 'education', 'outside', 'contact'];

export function Header(p: {
  t: Content;
  screen: number;
  /** 0 to 1, for the line under the bar on small screens. */
  progress: number;
  go: (screen: number) => void;
  onTheme: () => void;
}) {
  const { t, screen, go } = p;
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState<Theme>('light');
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => setTheme(currentTheme()), []);

  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      toggle.current?.focus();
    };
    const root = document.documentElement;
    root.style.overflow = 'hidden';
    window.addEventListener('keydown', close);
    return () => {
      root.style.overflow = '';
      window.removeEventListener('keydown', close);
    };
  }, [open]);

  const link = (item: Item, first: number, last: number) => ({
    href: `#${SCREENS[first]}`,
    'aria-current': screen >= first && screen <= last ? ('true' as const) : undefined,
    onClick: (e: MouseEvent) => {
      e.preventDefault();
      setOpen(false);
      // Wait until the page can scroll again.
      requestAnimationFrame(() => go(first));
    },
    children: t.nav[item],
  });
  // On the large bar “CV” also stands for education, which has no button of its own there.
  const barEnd = (item: Item) => (item === 'cv' ? MENU.education[1] : MENU[item][1]);
  const flip = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    saveTheme(next);
    setTheme(next);
    p.onTheme();
  };

  return (
    <header className="head">
      <a className="name" {...link('work', 0, 0)} aria-current={undefined}>
        {site.name}
      </a>
      <span className="tagline">{t.ui.tagline}</span>
      <nav className="nav" aria-label={site.name}>
        {ON_BAR.map((item) => (
          <a key={item} {...link(item, MENU[item][0], barEnd(item))} />
        ))}
      </nav>
      <div className="langs" role="group" aria-label="Language / Dil">
        {(
          [
            ['en', '/', 'English'],
            ['tr', '/tr/', 'Türkçe'],
          ] as const
        ).map(([lang, path, label]) => (
          <a
            key={lang}
            href={screen ? `${path}#${SCREENS[screen]}` : path}
            hrefLang={lang}
            lang={lang}
            aria-label={label}
            aria-current={t.lang === lang ? 'true' : undefined}
          >
            {lang.toUpperCase()}
          </a>
        ))}
      </div>
      <button
        type="button"
        className="round"
        onClick={flip}
        aria-label={theme === 'dark' ? t.ui.toLight : t.ui.toDark}
      >
        <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
      </button>
      <a className="touch" {...link('contact', LAST, LAST)} aria-current={undefined}>
        {t.ui.touch}
      </a>
      <button
        ref={toggle}
        type="button"
        className="round menu-button"
        aria-expanded={open}
        aria-controls="menu"
        aria-label={open ? t.ui.close : t.ui.menu}
        onClick={() => setOpen(!open)}
      >
        <Icon name={open ? 'close' : 'menu'} line={2} />
      </button>
      <span className="progress" aria-hidden="true" style={{ transform: `scaleX(${p.progress})` }} />
      <nav id="menu" className="menu" data-open={open} aria-label={t.ui.menu}>
        {IN_MENU.map((item) => (
          <a key={item} {...link(item, MENU[item][0], MENU[item][1])} />
        ))}
      </nav>
    </header>
  );
}
