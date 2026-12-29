export type Theme = 'light' | 'dark';

/** Runs before the page is painted, so a saved dark theme does not flash white first. */
export const BOOT = `(function(d){d.classList.add('js');try{if(localStorage.getItem('theme')==='dark')d.dataset.theme='dark'}catch(e){}})(document.documentElement)`;

/**
 * Does the same again once React runs. Some browser extensions add a box to the page before that. React then draws
 * the page anew, and without this the large layout and the saved theme would be gone.
 */
export function restoreBoot() {
  const root = document.documentElement;
  root.classList.add('js');
  try {
    if (localStorage.getItem('theme') === 'dark') root.dataset.theme = 'dark';
  } catch {
    // Private windows can refuse to read things.
  }
}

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
