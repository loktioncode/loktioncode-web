/* The letters that leave the hero travel down the home page as a group, and every
   section keeps a few. Which ones, and how many, is drawn again on each visit. */
const STOPS = ["recent", "software", "devices", "about", "work"];
const TRAVELLERS = [1, 3, 4, 5, 6, 7, 8, 9]; // places in LOXIONCODE; L and X stay in the hero
const RED_C = 6; // would vanish on the red devices card

const shuffle = (list) => {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

const drawPlan = () => {
  /* One each, then the rest at random, three at most. */
  const counts = STOPS.map(() => 1);
  for (let left = TRAVELLERS.length - STOPS.length; left > 0; ) {
    const i = Math.floor(Math.random() * STOPS.length);
    if (counts[i] < 3) {
      counts[i] += 1;
      left -= 1;
    }
  }
  const order = shuffle(TRAVELLERS);
  const start = STOPS.map((_, i) => counts.slice(0, i).reduce((a, b) => a + b, 0));
  const red = STOPS.indexOf("devices");
  const c = order.indexOf(RED_C);
  if (c >= start[red] && c < start[red] + counts[red]) [order[0], order[c]] = [order[c], order[0]];
  return Object.fromEntries(
    STOPS.map((stop, i) => [stop, { letters: order.slice(start[i]), stay: counts[i] }]),
  );
};

/** For each stop: the letters that arrive there, the ones that stay first. */
export const BLOCK_PLAN = drawPlan();
