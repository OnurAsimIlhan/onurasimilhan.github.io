import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import type { Content } from '@/content/types';
import type { Look } from '@/dots/dot';
import { DotField, type Place } from '@/dots/field';
import { small } from '@/dots/small';
import { LEFT, TOP, wide } from '@/dots/wide';
import { at, between, LAST, PACE, PICTURES } from './screens';

/** The same rule as in globals.css. */
export const WIDE = '(min-width: 1120px) and (min-height: 580px)';
/** The canvas on small screens reaches this far above and below the window. */
const MARGIN = 160;
const LARGE_PICTURE = 864;
/** 25 rows of people, in units of the large picture. */
const PEOPLE_HEIGHT = 752;
const SMALL_PICTURE = 350;

interface Refs {
  view: RefObject<HTMLDivElement | null>;
  canvas: RefObject<HTMLCanvasElement | null>;
}

/**
 * Connects the scroll position to the dots, and tells which picture the reader is at.
 * Large screens: one picture stays in place and changes while scrolling.
 * Small screens: every picture has its own place on the page, and the dots travel between them.
 */
export function useDots({ view, canvas }: Refs, t: Content, look: RefObject<Look>) {
  const [picture, setPicture] = useState(0);
  const [large, setLarge] = useState(false);
  const field = useRef<DotField | null>(null);
  const rests = useRef<number[]>([]);
  const isLarge = useRef(false);

  const scrolled = useCallback(
    () =>
      isLarge.current
        ? Math.min(LAST, Math.max(0, window.scrollY / PACE))
        : between(rests.current.length ? rests.current : [0], window.scrollY),
    [],
  );

  const go = useCallback((to: number, smooth = true) => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const top = isLarge.current ? to * PACE : (rests.current[to] ?? 0);
    window.scrollTo({ top, behavior: smooth && !calm ? 'smooth' : 'instant' });
  }, []);

  useLayoutEffect(() => {
    const query = matchMedia(WIDE);
    const update = () => {
      isLarge.current = query.matches;
      setLarge(query.matches);
    };
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const area = view.current!;
    const paper = canvas.current!;
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    const blocks = [...area.querySelectorAll<HTMLElement>('[data-picture]')];
    let width = 0;
    let height = 0;
    let travel = 0;
    let shift = -1;

    const measure = () => {
      const box = area.getBoundingClientRect();
      const places: Place[] = [];
      if (large) {
        const r = area.querySelector('.wide-picture')!.getBoundingClientRect();
        const scale = r.width / LARGE_PICTURE;
        const place = { x: r.left - box.left - LEFT * scale, y: r.top - box.top - TOP * scale, scale };
        for (let i = 0; i <= LAST; i++) places.push(place);
        // The 1,000 people are taller than the other pictures. In a low window they get smaller to fit.
        const fits = Math.min(scale, (box.height - 24) / PEOPLE_HEIGHT);
        places[at('dots')] = {
          x: r.right - box.left - (LEFT + LARGE_PICTURE) * fits,
          y: (box.height - PEOPLE_HEIGHT * fits) / 2 - (TOP + 4) * fits,
          scale: fits,
        };
        width = box.width;
        height = box.height;
        travel = 0;
        paper.style.transform = '';
      } else {
        const head = parseFloat(getComputedStyle(area).scrollMarginTop) || 0;
        rests.current = blocks.map((b) => b.getBoundingClientRect().top + window.scrollY - head);
        for (const b of blocks) {
          const r = b.querySelector('.small-picture')!.getBoundingClientRect();
          places.push({ x: r.left - box.left, y: r.top - box.top, scale: r.width / SMALL_PICTURE });
        }
        width = box.width;
        height = Math.min(box.height, window.innerHeight + MARGIN * 2);
        travel = box.height - height;
      }
      paper.style.width = `${width}px`;
      paper.style.height = `${height}px`;
      shift = -1;
      field.current?.fit(width, height, places);
    };

    // The canvas is part of the page and scrolls with it, so the dots never lag behind the text.
    const top = () => {
      if (!travel) return 0;
      const y = Math.round(Math.min(travel, Math.max(0, window.scrollY - area.offsetTop - MARGIN + 60)));
      if (y !== shift) paper.style.transform = `translateY(${(shift = y)}px)`;
      return y;
    };

    const start = () => {
      field.current?.stop();
      field.current = new DotField(paper, {
        build: large ? wide : small,
        text: t,
        look: look.current!,
        still: calm.matches,
        scroll: scrolled,
        top,
      });
      measure();
    };
    const onScroll = () => {
      setPicture(Math.round(scrolled()));
      field.current?.wake();
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const box = area.getBoundingClientRect();
      field.current?.point({ x: e.clientX - box.left, y: e.clientY - box.top });
    };
    const onLeave = () => field.current?.point(null);

    // On phones the address bar changes the window height all the time. That alone is no reason to redo this.
    let seen = [innerWidth, innerHeight];
    const onResize = () => {
      if (innerWidth === seen[0] && !large && Math.abs(innerHeight - seen[1]) < 140) return;
      seen = [innerWidth, innerHeight];
      measure();
    };

    start();
    onScroll();
    const observer = new ResizeObserver(measure);
    observer.observe(area);
    calm.addEventListener('change', start);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    area.addEventListener('pointermove', onMove, { passive: true });
    area.addEventListener('pointerleave', onLeave);
    return () => {
      observer.disconnect();
      calm.removeEventListener('change', start);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      area.removeEventListener('pointermove', onMove);
      area.removeEventListener('pointerleave', onLeave);
      field.current?.stop();
      field.current = null;
    };
  }, [large, t, look, scrolled, view, canvas]);

  return {
    /** The current screen, 0 to 21. */
    screen: large ? picture : PICTURES[Math.min(picture, PICTURES.length - 1)],
    /** The current picture. The same as the screen on large screens, 0 to 24 on small ones. */
    picture,
    large,
    go,
    field,
  };
}
