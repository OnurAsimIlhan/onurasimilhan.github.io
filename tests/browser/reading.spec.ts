import { expect, test } from '@playwright/test';
import { SCREENS } from '../../lib/screens';
import { isAt, jump, LARGE, open, PHONE } from './helpers';

const SIZES = [
  LARGE,
  { width: 1280, height: 650 },
  { width: 1120, height: 580 },
  { width: 2560, height: 1300 },
  { width: 1024, height: 768 },
  { width: 768, height: 1024 },
  { width: 844, height: 390 },
  PHONE,
  { width: 360, height: 640 },
  { width: 320, height: 568 },
];

for (const path of ['/', '/tr/'])
  for (const size of SIZES)
    test(`${path} at ${size.width}x${size.height}: nothing is cut off`, async ({ page }) => {
      const problems = await open(page, path, size);
      const large = size.width >= 1120 && size.height >= 580;
      const wrong: string[] = [];
      for (let i = 0; i < (large ? 22 : 25); i++) {
        await jump(page, i);
        wrong.push(
          ...(await page.evaluate(
            ([i, large]) => {
              const out: string[] = [];
              const root = document.documentElement;
              if (root.scrollWidth > innerWidth) out.push(`${i}: page is ${root.scrollWidth} wide`);
              const area = large
                ? [...document.querySelectorAll('[data-place="now"] .words, .wide-picture')]
                : [document.querySelector(`[data-picture="${i}"]`)!];
              const view = document.querySelector('.view')!.getBoundingClientRect();
              for (const el of area.flatMap((a) => [...a.querySelectorAll<HTMLElement>('*')])) {
                const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim());
                if (!own || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true }))
                  continue;
                const range = document.createRange();
                range.selectNodeContents(el);
                const r = range.getBoundingClientRect();
                const text = el.textContent!.trim().slice(0, 30);
                // The pile of mails on the first screen runs off the edge on purpose.
                if (i && (r.left < -1 || r.right > innerWidth + 1))
                  out.push(`${i}: “${text}” is off the side`);
                if (large && i && (r.bottom > view.bottom + 1 || r.top < view.top - 1))
                  out.push(`${i}: “${text}” is off the top or bottom`);
                const button = el.closest('button, .button, .choice')?.getBoundingClientRect();
                if (button && (r.width > button.width + 1 || r.height > button.height + 1))
                  out.push(`${i}: “${text}” is too big for its button`);
              }
              return out;
            },
            [i, large] as const,
          )),
        );
      }
      expect(wrong).toEqual([]);
      expect(problems).toEqual([]);
    });

test('a link opens at its screen, on large and small', async ({ page }) => {
  await open(page, '/#sourcing');
  await isAt(page, 'sourcing');
  await open(page, '/tr/#education', PHONE);
  await isAt(page, 'education');
});

test('the language switch keeps the place', async ({ page }) => {
  await open(page);
  await jump(page, SCREENS.indexOf('chat'));
  await isAt(page, 'chat');
  await page.getByRole('link', { name: 'Türkçe' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'tr');
  await isAt(page, 'chat');
});

for (const path of ['/', '/tr/'])
  for (const viewport of [LARGE, { width: 390, height: 844 }])
    test(`${path} at ${viewport.width} px keeps every text inside its card`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto(path);
      await page.waitForTimeout(500);
      const outside = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('.tag')].flatMap((tag) => {
          const range = document.createRange();
          range.selectNodeContents(tag);
          const text = range.getBoundingClientRect();
          if (!text.width) return [];
          const cards = [...tag.parentElement!.querySelectorAll('.box')].map((x) =>
            x.getBoundingClientRect(),
          );
          const over = cards.filter(
            (c) => text.left > c.left && text.left < c.right && text.top >= c.top && text.top < c.bottom - 4,
          );
          return over.some((c) => text.right > c.right - 4 || text.bottom > c.bottom)
            ? [tag.textContent]
            : [];
        }),
      );
      expect(outside).toEqual([]);
    });

test('an extension that adds a box to the page does not break it', async ({ page }) => {
  await page.setViewportSize(LARGE);
  await page.addInitScript(() => {
    localStorage.setItem('theme', 'dark');
    document.addEventListener('DOMContentLoaded', () => document.body.prepend(document.createElement('div')));
  });
  await page.goto('/');
  await expect(page.locator('.steps')).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.locator('.next').filter({ visible: true }).click();
  await isAt(page, 'complaint');
});

for (const path of ['/', '/tr/'])
  test(`${path} has a picture for shared links`, async ({ page, request, baseURL }) => {
    await page.goto(path);
    const tag = (name: string) => page.locator(`meta[property="og:${name}"]`).getAttribute('content');
    const address = new URL((await tag('image'))!);
    expect(address.origin).toBe('https://onurasimilhan.github.io');
    expect([await tag('image:width'), await tag('image:height')]).toEqual(['1200', '630']);
    expect(await tag('image:alt')).toBeTruthy();
    const picture = await request.get(baseURL + address.pathname + address.search);
    expect(picture.status()).toBe(200);
    expect(picture.headers()['content-type']).toBe('image/png');
    expect((await picture.body()).length).toBeLessThan(300_000);
  });

test('all the words are there without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: LARGE });
  const page = await context.newPage();
  await page.goto('/');
  for (const name of SCREENS)
    await expect(page.locator(`#${name} .title`).filter({ visible: true }).first()).toBeVisible();
  await expect(page.getByRole('link', { name: 'LinkedIn' })).toBeVisible();
  await context.close();
});

test('the canvas draws something on every screen', async ({ page }) => {
  await open(page);
  const empty: number[] = [];
  for (let i = 0; i < 22; i++) {
    await jump(page, i);
    await page.waitForTimeout(250);
    const painted = await page.evaluate(() => {
      const c = document.querySelector('canvas')!;
      const d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
      let n = 0;
      for (let k = 3; k < d.length; k += 4) if (d[k]) n++;
      return n;
    });
    if (painted < 3000) empty.push(i);
  }
  expect(empty).toEqual([]);
});

test('a wrong address gets a page with a way back', async ({ page }) => {
  const answer = await page.goto('/nothing-here');
  expect(answer!.status()).toBe(404);
  await expect(page.getByRole('heading')).toHaveText('This page does not exist.');
  await page.getByRole('link', { name: 'Başa dön' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'tr');
});
