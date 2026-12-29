'use client';

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import type { Content } from '@/content/types';
import type { Look } from '@/dots/dot';
import { LAST, PICTURES, progress, SCREENS } from '@/lib/screens';
import { restoreBoot } from '@/lib/theme';
import { useDots } from '@/lib/useDots';
import { Certificates } from './Certificates';
import { Header } from './Header';
import { Icon, type IconName } from './Icon';
import { SmallPicture } from './SmallPicture';
import { START, type Demo } from './state';
import { WidePicture } from './WidePicture';
import { JobWords, PlainWords, Words } from './Words';

const STEP_ICONS: Record<'story' | 'work', IconName[]> = {
  story: ['listen', 'decide', 'draw', 'build', 'ai', 'ship'],
  work: ['sourcing', 'quotes', 'spending', 'chat', 'company', 'internships'],
};
const FIRST_PICTURE = SCREENS.map((_, i) => PICTURES.indexOf(i));
const INTERACTIVE = 'a, button, input, select, textarea, dialog, [contenteditable]';

export function Story({ t }: { t: Content }) {
  const view = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const list = useRef<HTMLDialogElement>(null);
  const look = useRef<Look>({ said: null, trap: null });
  const [demo, setDemo] = useState<Demo>(START);
  useLayoutEffect(restoreBoot, []);
  const { screen, picture, large, go, field } = useDots({ view, canvas }, t, look);

  const change = useCallback(
    (part: Partial<Demo>) => {
      setDemo((d) => ({ ...d, ...part }));
      Object.assign(look.current, part);
      field.current?.wake();
    },
    [field],
  );
  const openList = useCallback(() => list.current?.showModal(), []);
  const goScreen = useCallback(
    (i: number, smooth = true) => go(large ? i : FIRST_PICTURE[i], smooth),
    [go, large],
  );

  // A link such as /#sourcing opens at that screen. On small screens the browser does this by itself.
  useEffect(() => {
    const open = () => {
      const i = SCREENS.findIndex((name) => `#${name}` === location.hash);
      if (large && i >= 0) goScreen(i, false);
    };
    open();
    window.addEventListener('hashchange', open);
    return () => window.removeEventListener('hashchange', open);
  }, [large, goScreen]);

  // On large screens one press of Space or Page Down would jump over a screen. Make it go to the next one.
  useEffect(() => {
    if (!large) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || (e.target as Element).closest?.(INTERACTIVE)) return;
      const by = { PageDown: 1, PageUp: -1, ' ': e.shiftKey ? -1 : 1 }[e.key];
      if (!by) return;
      e.preventDefault();
      go(Math.min(LAST, Math.max(0, screen + by)));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [large, screen, go]);

  // Moving with Tab walks through the whole story: the screen follows the focus.
  const follow = (e: React.FocusEvent) => {
    const own = (e.target as Element).closest('[data-screen]');
    const to = Number(own?.getAttribute('data-screen'));
    if (large && own && to !== screen) go(to, false);
  };

  const now = progress(screen);
  const answers = useMemo(() => {
    const { asked, sent } = t.turn;
    return {
      [SCREENS.indexOf('your-turn')]: demo.said && (demo.said === 'ask' ? asked : sent),
      [SCREENS.indexOf('break-it')]: demo.trap === null ? null : t.breakIt.traps[demo.trap],
    };
  }, [t, demo.said, demo.trap]);

  const words = (i: number, part: number) => {
    const name = SCREENS[i];
    if (name === 'internships' && part < 2)
      return (
        <>
          {part === 0 && (
            <div className="wide-only">
              <Words t={t} screen={i} answer={null} openList={openList} />
            </div>
          )}
          <div className="small-only">
            <JobWords t={t} job={part} />
          </div>
        </>
      );
    if (name === 'internships') return <PlainWords title={`${t.internships.also}.`} />;
    if (part === 1) return <PlainWords title={t.strengths.bring}>{t.strengths.bringText}</PlainWords>;
    return <Words t={t} screen={i} answer={answers[i] || null} openList={openList} />;
  };

  return (
    <>
      <a className="skip" href="#start">
        {t.ui.skip}
      </a>
      <Header
        t={t}
        screen={screen}
        progress={picture / (PICTURES.length - 1)}
        go={goScreen}
        onTheme={() => field.current?.recolor()}
      />
      <main className="track">
        <div className="view" ref={view} onFocus={follow}>
          <div className="flood wide-only" data-on={SCREENS[screen] === 'dots'} />
          <WidePicture t={t} demo={demo} change={change} screen={screen} openList={openList} />
          {SCREENS.map((name, i) => (
            <section
              key={name}
              id={name}
              className="screen"
              data-screen={i}
              data-place={i === screen ? 'now' : i < screen ? 'before' : 'after'}
            >
              {PICTURES.flatMap((of, k) => {
                if (of !== i) return [];
                const part = k - FIRST_PICTURE[i];
                return (
                  <div key={k} className={part ? 'block small-only' : 'block'} data-picture={k}>
                    <div className="small-picture small-only">
                      <SmallPicture k={k} t={t} demo={demo} change={change} />
                    </div>
                    <div className="words">{words(i, part)}</div>
                    <SmallNext t={t} k={k} go={go} />
                  </div>
                );
              })}
            </section>
          ))}
          <nav className="steps wide-only" aria-label={t.ui.step} data-on={now.visible}>
            {t.steps[now.part].map((label, k) => (
              <button
                key={label}
                type="button"
                className={k <= now.step ? 'done' : undefined}
                aria-label={`${t.ui.goTo} ${label}`}
                aria-current={k === now.step ? 'step' : undefined}
                onClick={() => goScreen(now.targets[k])}
              >
                <span className="dot">
                  <Icon name={STEP_ICONS[now.part][k]} />
                </span>
                <span>{label}</span>
              </button>
            ))}
          </nav>
          <canvas ref={canvas} aria-hidden="true" />
          <button
            type="button"
            className="next wide-only"
            data-on={screen < LAST}
            onClick={() => goScreen(Math.min(LAST, screen + 1))}
          >
            <span className="arrow">
              <Icon name="down" line={2.2} />
            </span>
            {t.screens[Math.min(screen, LAST - 1)].next}
          </button>
        </div>
      </main>
      <Certificates ref={list} t={t} />
    </>
  );
}

/** The button under each block on small screens, with the step the reader is at. */
function SmallNext({ t, k, go }: { t: Content; k: number; go: (k: number) => void }) {
  if (k === PICTURES.length - 1) return null;
  const { part, step, visible } = progress(PICTURES[k]);
  const press = (e: MouseEvent) => {
    e.preventDefault();
    go(k + 1);
  };
  return (
    <div className="block-foot small-only">
      <a className="next" href={`#${SCREENS[PICTURES[k + 1]]}`} onClick={press}>
        <span className="arrow">
          <Icon name="down" line={2.2} />
        </span>
        {k ? t.ui.next : t.screens[0].next}
      </a>
      {visible && step >= 0 && (
        <span className="where">
          {t.ui.step} {step + 1} / 6<b>{t.steps[part][step]}</b>
        </span>
      )}
    </div>
  );
}
