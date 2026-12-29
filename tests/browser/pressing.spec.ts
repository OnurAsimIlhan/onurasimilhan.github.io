import { expect, test } from '@playwright/test';
import { en } from '../../content/en';
import { SCREENS } from '../../lib/screens';
import { isAt, jump, LARGE, open, PHONE } from './helpers';

const at = (name: (typeof SCREENS)[number]) => SCREENS.indexOf(name);

for (const [name, size] of [
  ['large', LARGE],
  ['phone', PHONE],
] as const) {
  const large = name === 'large';
  /** The part of the page the visitor sees: the one big picture, or the block of that picture. */
  const area = (i: number) => (large ? 'main' : `[data-picture="${i}"]`);

  test.describe(name, () => {
    test('your turn: both answers', async ({ page }) => {
      const problems = await open(page, '/', size);
      const i = at('your-turn');
      await jump(page, i);
      const part = page.locator(area(i));
      for (const [button, answer] of [
        [en.turn.ask, en.turn.asked],
        [en.turn.send, en.turn.sent],
      ] as const) {
        const b = part.getByRole('button', { name: button, exact: true }).filter({ visible: true });
        await b.click();
        await expect(b).toHaveAttribute('aria-pressed', 'true');
        await expect(part.getByText(answer.title, { exact: true }).filter({ visible: true })).toHaveCount(1);
      }
      expect(problems).toEqual([]);
    });

    test('break it: all three tricks', async ({ page }) => {
      await open(page, '/', size);
      const i = at('break-it');
      await jump(page, i);
      const part = page.locator(area(i));
      for (const trap of en.breakIt.traps) {
        await part.getByRole('button', { name: trap.label, exact: true }).filter({ visible: true }).click();
        await expect(part.getByText(trap.title, { exact: true }).filter({ visible: true })).toHaveCount(1);
      }
    });

    test('remind: every late team', async ({ page }) => {
      await open(page, '/', size);
      await jump(page, at('build'));
      const part = page.locator(area(at('build')));
      const buttons = part
        .getByRole('button', { name: new RegExp(en.plan.remind) })
        .filter({ visible: true });
      await expect(buttons).toHaveCount(3);
      await buttons.first().click();
      await expect(part.getByText(en.plan.reminded).filter({ visible: true })).toHaveCount(1);
    });

    test('the certificates open, and Escape closes them', async ({ page }) => {
      await open(page, '/', size);
      await jump(page, large ? at('education') : 22);
      const opener = page.getByRole('button', { name: en.ui.seeAll }).filter({ visible: true });
      await opener.click();
      const dialog = page.getByRole('dialog');
      await expect(dialog).toBeVisible();
      await expect(dialog.locator('.groups li')).toHaveCount(32);
      await page.keyboard.press('Escape');
      await expect(dialog).toBeHidden();
      await expect(opener).toBeFocused();
      await opener.click();
      await dialog.getByRole('button', { name: en.ui.close }).click();
      await expect(dialog).toBeHidden();
    });

    test('dark theme changes and stays', async ({ page }) => {
      await open(page, '/', size);
      await page.getByRole('button', { name: en.ui.toDark }).click();
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
      await page.goto('/tr/');
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    });

    test('next goes to the following screen', async ({ page }) => {
      await open(page, '/', size);
      await page.locator('.next').filter({ visible: true }).first().click();
      await isAt(page, 'complaint');
    });

    test('the CV can be downloaded, on both screens that offer it', async ({ page }) => {
      await open(page, '/', size);
      for (const [id, picture] of [
        ['cv', large ? at('cv') : 21],
        ['contact', large ? 21 : 24],
      ] as const) {
        await jump(page, picture);
        const button = page.locator(`#${id}`).getByRole('link', { name: en.ui.download });
        await expect(button).toBeInViewport({ ratio: 1 });
        const download = page.waitForEvent('download');
        await button.click();
        expect((await download).suggestedFilename()).toMatch(/\.pdf$/);
        await isAt(page, id);
      }
    });

    test('contact links are right', async ({ page }) => {
      await open(page, '/', size);
      await jump(page, large ? 21 : 24);
      const link = (n: string) => page.locator('#contact').getByRole('link', { name: n });
      await expect(link('LinkedIn')).toHaveAttribute('href', 'https://linkedin.com/in/onurasim');
      await expect(link('GitHub')).toHaveAttribute('href', 'https://github.com/OnurAsimIlhan');
      await expect(link('@')).toHaveAttribute('href', 'mailto:onurasimilhan01@gmail.com');
    });
  });
}

test('phone menu: opens, goes to a screen, and closes with Escape', async ({ page }) => {
  await open(page, '/', PHONE);
  await page.getByRole('button', { name: en.ui.menu }).click();
  await page.locator('#menu').getByRole('link', { name: en.nav.cv, exact: true }).click();
  await isAt(page, 'cv');
  await page.getByRole('button', { name: en.ui.menu }).click();
  await page.keyboard.press('Escape');
  await expect(page.locator('#menu')).toBeHidden();
  await expect(page.getByRole('button', { name: en.ui.menu })).toBeFocused();
});

test('large: a quick press works while the picture is still moving', async ({ page }) => {
  await open(page);
  await jump(page, at('build'));
  const box = (await page.locator('.wide-picture .remind').first().boundingBox())!;
  await jump(page, at('draw'));
  await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), at('build') * 370);
  await page.waitForTimeout(250);
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(page.locator('.wide-picture .remind.done')).toHaveCount(1);
  await isAt(page, 'build');
});

test('large: the bar and the steps go to their screens', async ({ page }) => {
  await open(page);
  await page.locator('.nav').getByRole('link', { name: en.nav.built }).click();
  await isAt(page, 'sourcing');
  await page.locator('.steps button').nth(3).click();
  await isAt(page, 'chat');
  await page.locator('.touch').click();
  await isAt(page, 'contact');
});

test('large: Space, Page Down and Page Up move one screen', async ({ page }) => {
  await open(page);
  await page.keyboard.press('Space');
  await isAt(page, 'complaint');
  await page.waitForTimeout(700);
  await page.keyboard.press('PageDown');
  await isAt(page, 'problem');
  await page.waitForTimeout(700);
  await page.keyboard.press('PageUp');
  await isAt(page, 'complaint');
});

test('large: Tab reaches only things that can be seen', async ({ page }) => {
  await open(page);
  const hidden: string[] = [];
  const seen = new Set<string>();
  for (let k = 0; k < 60; k++) {
    await page.keyboard.press('Tab');
    const f = await page.evaluate(async () => {
      const el = document.activeElement as HTMLElement;
      if (el === document.body) return null;
      // The page glides to the screen first. On a busy computer that takes longer.
      const visible = () => el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
      await new Promise((done) => setTimeout(done, 300));
      for (let n = 0; n < 40 && !visible(); n++) await new Promise((done) => setTimeout(done, 50));
      return {
        text: (el.textContent || el.ariaLabel || '').trim().slice(0, 30),
        ok: visible(),
      };
    });
    if (!f) break;
    seen.add(f.text);
    if (!f.ok) hidden.push(f.text);
  }
  expect(hidden).toEqual([]);
  expect([...seen]).toContain('LinkedIn');
});

test('less movement: jumps instead of gliding', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  await page.locator('.next').filter({ visible: true }).click();
  await page.waitForTimeout(80);
  expect(await page.evaluate(() => scrollY)).toBe(370);
});
