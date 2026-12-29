// Draws the picture that LinkedIn, WhatsApp and others show next to a link to the site, from the site's own dots.
// Usage: npm run build, npm run preview in a second window, then npm run picture. Uses the installed Chrome.
import { chromium } from '@playwright/test';

const SITE = 'http://localhost:4173';
const SIZE = { width: 1200, height: 630 };
const NAME = 'Onur Asım İlhan';
const PICTURES = [
  {
    path: '/',
    file: 'app/(en)/opengraph-image.png',
    title: 'AI engineer\nwith a product mind',
    line: 'From the idea to the shipped app.',
  },
  {
    path: '/tr/',
    file: 'app/(tr)/tr/opengraph-image.png',
    title: 'Ürün odaklı\nyapay zekâ\nmühendisi',
    line: 'Fikirden yayına kadar.',
  },
];
const CSS = `
  html.js {
    --head: 0px; --t: 1px; --p: 0.76px; --above: 90; --side: 56px;
    --bg: #cf4210; --ink: #fff; --sub: #fff; --hot: #fff;
  }
  .head, .steps, html.js .view button.next, .js .words > * { display: none !important; }
  .js .screen .block, .js .screen .words { width: 660px !important; max-width: none !important; }
  .js .words .share { display: block !important; margin: 0; font-weight: 600; font-size: 26px; }
  .js .words .share.title {
    margin: 26px 0 24px; font-size: 58px; line-height: 1.04; letter-spacing: -0.045em; white-space: pre;
  }
  .js .words .share.line { font-size: 28px; font-weight: 500; letter-spacing: -0.01em; }
`;

const browser = await chromium.launch({ channel: 'chrome' });
for (const { path, file, title, line } of PICTURES) {
  // A little too high at first: the change to the right size makes the page measure itself with the new styles.
  const page = await browser.newPage({ viewport: { ...SIZE, height: SIZE.height + 10 } });
  await page.addInitScript((css) => {
    const style = document.createElement('style');
    style.textContent = css;
    document.addEventListener('DOMContentLoaded', () => document.head.append(style));
  }, CSS);
  await page.goto(SITE + path);
  // Wait until the page is running, or React would throw the added words away.
  await page.waitForTimeout(1000);
  await page.evaluate(
    (texts) => {
      scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
      const words = document.querySelector('#contact .words');
      for (const [name, text] of Object.entries(texts)) {
        const p = document.createElement('p');
        p.className = `share ${name}`;
        p.textContent = text;
        words.append(p);
      }
    },
    { name: NAME, title, line },
  );
  await page.setViewportSize(SIZE);
  // The dots need a moment to fly into place.
  await page.waitForTimeout(3500);
  await page.screenshot({ path: file });
  await page.close();
  console.log(file);
}
await browser.close();
