/* The specimens of the Lab. Each one is complete in the HTML (scripts/build.mjs), this makes them answer. */
import { MOVE, chartX, chartY, clock, curve, field, inYou, period, place, START } from './specimens.js';

const $ = s => document.querySelector(s);
const ro = document.documentElement.lang === 'ro';

/* ─── LCG Visualizer ───────────────────────────────────── */
const modulus = $('#modulus'), dots = document.querySelectorAll('.lcg svg path');
function generate() {
  const m = +modulus.value, n = period(m);
  field(m).forEach((d, i) => dots[i].setAttribute('d', d));
  $('#modulus-value').textContent = m;
  $('#period').textContent = n;
  modulus.setAttribute('aria-valuetext', ro ? `${m}, se reia după ${n} de numere` : `${m}, starts again after ${n} numbers`);
}
modulus.addEventListener('input', generate);
generate();

/* ─── regex-extractor: three of its detectors ──────────── */
const octet = '(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]?\\d)';
const detectors = [
  /(?<![\w.%+-])[A-Za-z0-9._%+-]+@(?:[A-Za-z0-9-]+\.)+[A-Za-z]{2,}(?!\w)/g,
  new RegExp(`(?<![\\w.])${octet}(?:\\.${octet}){3}(?!\\w|\\.\\d)`, 'g'),
  /(?<!\w)\d{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\d|3[01])(?!\w)/g,
];
const realDate = s => new Date(s + 'T00:00Z').toISOString().startsWith(s);
const input = $('.extract textarea'), mirror = $('.extract pre'), lists = document.querySelectorAll('.extract dl > div');
function extract() {
  const text = input.value, found = [];
  detectors.forEach((detector, i) => {
    const hits = [...text.matchAll(detector)].filter(h => i < 2 || realDate(h[0]));
    found.push(...hits);
    lists[i].querySelectorAll('dd').forEach(dd => dd.remove());
    lists[i].append(...(hits.length ? hits.map(h => h[0]) : ['–']).map(value => {
      const dd = document.createElement('dd');
      dd.textContent = value;
      return dd;
    }));
  });
  found.sort((a, b) => a.index - b.index);
  mirror.replaceChildren();
  let at = 0;
  for (const hit of found) {
    const mark = document.createElement('mark');
    mark.textContent = hit[0];
    mirror.append(text.slice(at, hit.index), mark);
    at = hit.index + hit[0].length;
  }
  mirror.append(text.slice(at) + '\n');
}
input.addEventListener('input', extract);
input.addEventListener('scroll', () => { mirror.scrollTop = input.scrollTop; });
extract();

/* ─── Still in you ─────────────────────────────────────── */
const hour = $('#hour'), chart = $('.coffee svg');
function brew() {
  const at = +hour.value, left = inYou(23 - at), y = chartY(left);
  chart.querySelector('.line').setAttribute('d', curve(at));
  chart.querySelector('.area').setAttribute('d', curve(at) + 'V250Z');
  chart.querySelector('.drop').setAttribute('d', `M${chartX(23)} ${y}V250`);
  chart.querySelector('.ring').setAttribute('cy', y);
  $('#cup').textContent = clock(at);
  $('#left').textContent = Math.round(left);
  hour.setAttribute('aria-valuetext', ro ? `${clock(at)}, mai rămân ${Math.round(left)} mg la 23:00` : `${clock(at)}, ${Math.round(left)} mg left at 23:00`);
}
hour.addEventListener('input', brew);
brew();

/* ─── Block Bloom: one move ────────────────────────────── */
const board = $('.board'), say = $('.bloom__say'), again = $('.bloom button');
const cell = (r, c) => board.children[r * 8 + c];
const first = again.textContent;
let over = false;
function spot(e) {
  // the piece hangs from the pointer by its middle cell
  const box = board.getBoundingClientRect(), unit = box.width / 8;
  return [Math.floor((e.clientY - box.top) / unit), Math.floor((e.clientX - box.left) / unit) - 1];
}
function ghost(at) {
  board.querySelectorAll('.ghost').forEach(el => el.classList.remove('ghost'));
  const move = at && !over && place(START, ...at);
  move?.cells?.forEach(([r, c]) => cell(r, c).classList.add('ghost'));
}
function drop(row, col) {
  const move = place(START, row, col);
  if (over) return;
  if (!move) { say.textContent = ro ? 'Aici nu încape.' : 'It does not fit there.'; return; }
  const lines = move.cleared.length / 8;
  ghost();
  if (!lines) { say.textContent = ro ? 'Încape, dar nu se completează nicio linie.' : 'It fits, but no line is full.'; return; }
  over = true;
  for (const [r, c] of move.cells) cell(r, c).classList.add('on', 'new');
  move.cleared.forEach(([r, c], i) => { cell(r, c).style.setProperty('--i', i % 8); cell(r, c).classList.add('clear'); });
  const points = 40 + lines * 100 + (lines - 1) * 50; // the rule of the game
  say.textContent = lines > 1
    ? (ro ? `${lines} linii, ${points} de puncte. Cea mai bună mutare.` : `${lines} lines, ${points} points. The best move.`)
    : (ro ? `O linie, ${points} de puncte. Există o mutare mai bună.` : `1 line, ${points} points. There is a better move.`);
  again.textContent = ro ? 'Încă o dată' : 'Play it again';
}
function reset() {
  over = false;
  say.textContent = '';
  again.textContent = first;
  [...board.children].forEach((el, i) => el.setAttribute('class', START[i >> 3][i & 7] === '#' ? 'on' : ''));
}
board.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') ghost(spot(e)); });
board.addEventListener('pointerleave', () => ghost());
board.addEventListener('click', e => drop(...spot(e)));
again.addEventListener('click', () => over ? reset() : drop(...MOVE));
again.hidden = false;
