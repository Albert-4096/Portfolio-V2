/* The pure part of the Lab: the same rules as the tools it links to. js/lab.js runs them in the page, and
   scripts/build.mjs runs them once, so that every specimen is complete without JavaScript. */

/* LCG Visualizer: x → (21x + 7) mod m, one dot for each number, from left to right. */
export const A = 21, C = 7, COLS = 56, ROWS = 42, LEVELS = 10;
export function field(m) {
  const paths = Array(LEVELS).fill('');
  let x = 1;
  for (let i = 0; i < COLS * ROWS; i++) {
    x = (A * x + C) % m;
    paths[Math.floor(x / m * LEVELS)] += `M${i % COLS * 10 + 5} ${Math.floor(i / COLS) * 10 + 5}h0`;
  }
  return paths;
}
export function period(m) {
  const seen = new Map();
  for (let x = 1, i = 0; ; i++) {
    x = (A * x + C) % m;
    if (seen.has(x)) return i - seen.get(x);
    seen.set(x, i);
  }
}

/* Still in you: one filter coffee (96 mg), a half-life of 5 hours, absorption at 4.9 per hour. */
export const DOSE = 96;
export function inYou(hours) {
  if (hours < 0) return 0;
  const ka = 4.9, ke = Math.LN2 / 5;
  return DOSE * (Math.exp(-ka * hours) + ka / (ka - ke) * (Math.exp(-ke * hours) - Math.exp(-ka * hours)));
}
// The chart runs from 8:00 to 2:00 at night: 36 units an hour, 2.4 units a milligram.
export const chartX = t => (t - 8) * 36, chartY = mg => 250 - mg * 2.4;
export function curve(at) {
  let d = `M0 250H${chartX(at)}`;
  for (let t = at; t <= 26; t += .25) d += `L${chartX(t)} ${chartY(inYou(t - at)).toFixed(1)}`;
  return d;
}
export const clock = t => `${Math.floor(t) % 24}:${t % 1 ? '30' : '00'}`;

/* Block Bloom: an 8×8 board and one piece. Full rows and columns clear. */
export const PIECE = [[0, 0], [0, 1], [0, 2], [1, 1]];
export const START = [
  '........',
  '.##..#..',
  '##...##.',
  '.....#..',
  '##...###',
  '###.####',
  '.##..##.',
  '#....#..',
];
export const MOVE = [4, 2];
export function place(board, row, col) {
  const cells = PIECE.map(([r, c]) => [row + r, col + c]);
  if (!cells.every(([r, c]) => board[r]?.[c] === '.')) return null;
  const next = board.map(line => [...line]);
  for (const [r, c] of cells) next[r][c] = '#';
  const cleared = [];
  for (let i = 0; i < 8; i++) {
    if (next[i].every(c => c === '#')) for (let c = 0; c < 8; c++) cleared.push([i, c]);
    if (next.every(line => line[i] === '#')) for (let r = 0; r < 8; r++) cleared.push([r, i]);
  }
  return { cells, cleared };
}
