# Personal portfolio

One scrolling page about how Onur works, in English (`/`) and Turkish (`/tr/`), light by default with a dark option.
Built with Next.js, React and TypeScript. The result is plain files, so any web host can serve it.

## Run it

| Command                | What it does                                                              |
| ---------------------- | ------------------------------------------------------------------------- |
| `npm install`          | Once, after copying the project                                           |
| `npm run dev`          | Work on it, at http://localhost:3000. Changes show at once                |
| `npm run build`        | Make the finished site in `out/`                                          |
| `npm run preview`      | Look at the finished site, at http://localhost:4173                       |
| `npm test`             | Quick checks of the texts and rules                                       |
| `npm run test:browser` | Opens the finished site in Chrome at 10 window sizes. Run the build first |
| `npm run typecheck`    | Type check                                                                |

## Change something

| What                                    | Where                                                                                 |
| --------------------------------------- | ------------------------------------------------------------------------------------- |
| Words                                   | `content/en.ts` and `content/tr.ts`. Both must have the same parts                    |
| Email, LinkedIn, GitHub                 | `content/site.ts`                                                                     |
| Your CV                                 | Edit the Google document. The button downloads it as a PDF, link in `content/site.ts` |
| The picture shown next to a shared link | Words in `scripts/share-picture.mjs`, then `npm run picture` while the preview runs   |
| Web address                             | `url` in `content/site.ts`                                                            |
| Colours and sizes                       | `app/globals.css`                                                                     |
| The order of the screens                | `lib/screens.ts`                                                                      |
| What the dots draw                      | `dots/wide.ts` (large screens), `dots/small.ts` (phones, tablets)                     |

The CV document has to stay open to “anyone with the link”, or the download stops working.

## How it works

- There are always 1,000 dots, drawn on one canvas (`dots/field.ts`). Every screen says where each dot belongs. Scrolling moves the dots from one screen's places to the next.
- Large windows (at least 1120 x 580) keep one picture in place and change it. Smaller ones show 25 blocks below each other. The rule is in `app/globals.css` and in `lib/useDots.ts`, keep them the same.
- Without JavaScript all the words are still there. With “reduce motion” switched on, the dots jump instead of flying.

## Publishing

Every push to `main` runs the checks, builds the site and puts it on GitHub Pages, at https://onurasimilhan.github.io.
See `.github/workflows/pages.yml`. If a check fails, the site that is online stays as it was.

With a domain of your own: set it under Settings, Pages in the GitHub project, and write it in `url` in `content/site.ts`.
