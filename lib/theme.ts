export type Theme = 'light' | 'dark';

/** Runs before the page is painted, so a saved dark theme does not flash white first. */
export const BOOT = `(function(d){d.classList.add('js');try{if(localStorage.getItem('theme')==='dark')d.dataset.theme='dark'}catch(e){}})(document.documentElement)`;

export const currentTheme = (): Theme =>
  document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';

export function saveTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem('theme', theme);
  } catch {
    // Private windows can refuse to store things. The theme still changes for this visit.
  }
}
