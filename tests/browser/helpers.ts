import { expect, type Page } from '@playwright/test';

export const LARGE = { width: 1440, height: 900 };
export const PHONE = { width: 390, height: 844 };

/** Opens a page and collects everything that goes wrong on it. */
export async function open(page: Page, path = '/', size = LARGE) {
  const problems: string[] = [];
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && problems.push(m.text()));
  page.on('pageerror', (e) => problems.push(String(e)));
  page.on('response', (r) => r.status() >= 400 && problems.push(`${r.status()} ${r.url()}`));
  await page.setViewportSize(size);
  await page.goto(path);
  await expect(page.locator('.screen[data-place="now"]')).toHaveCount(1);
  await page.waitForTimeout(300);
  return problems;
}
export const now = (page: Page) => page.locator('.screen[data-place="now"]').getAttribute('id');
export const isAt = (page: Page, id: string) =>
  expect(page.locator('.screen[data-place="now"]')).toHaveAttribute('id', id);

/** Jumps to a screen (large) or a picture (small). */
export async function jump(page: Page, i: number) {
  await page.evaluate((n) => {
    const large = matchMedia('(min-width: 1120px) and (min-height: 580px)').matches;
    const block = document.querySelector(`[data-picture="${n}"]`)!;
    const top = large ? n * 370 : block.getBoundingClientRect().top + scrollY - 56;
    scrollTo({ top, behavior: 'instant' });
  }, i);
  await settle(page);
}

/**
 * Waits until everything on the page has stopped moving. Without this Playwright scrolls to a button that still
 * moves, and here scrolling changes the screen.
 */
export async function settle(page: Page) {
  await page.waitForTimeout(100);
  await page.evaluate(() =>
    Promise.allSettled(
      document
        .getAnimations()
        .filter((a) => a instanceof CSSTransition)
        .map((a) => a.finished),
    ),
  );
}
