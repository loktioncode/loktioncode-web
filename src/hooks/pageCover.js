/* While pages change, coloured blocks cover the screen (see components/PageTransition.js).
   Entrance animations wait for them to clear. */
let covered = false;
let waiting = [];

export function setCovered(next) {
  covered = next;
  document.documentElement.classList.toggle("page-covered", next);
  if (next) return;
  waiting.forEach((resolve) => resolve());
  waiting = [];
}

/** Resolves at once, or as soon as the blocks start to lift. */
export const whenUncovered = () =>
  new Promise((resolve) => {
    if (covered) waiting.push(resolve);
    else resolve();
  });
