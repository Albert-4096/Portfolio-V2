import { frame } from '/vendor/motion-kit.min.js';

const list = document.querySelector('main.writing .posts');
const articles = [...list.children];
const mobile = matchMedia('(max-width: 899px)');
let current = articles[0];

function select(article) {
  if (article === current) return;
  current.classList.remove('current');
  current = article;
  list.style.setProperty('--at', articles.indexOf(article));
  current.classList.add('current');
}

// On phones the six sheets sit beside their own reading times. Follow the
// nearest title unless the reader is navigating the links with the keyboard.
function readingPosition() {
  if (!mobile.matches || list.querySelector(':focus-visible')) return;
  const line = innerHeight * .42;
  let nearest, distance = Infinity;
  for (const article of articles) {
    const rect = article.getBoundingClientRect();
    const d = Math.abs(rect.top + rect.height / 2 - line);
    if (d < distance) { nearest = article; distance = d; }
  }
  select(nearest);
}

function connect() {
  for (const article of articles) {
    const svg = article.querySelector('.sheet');
    const box = svg.getBoundingClientRect();
    const unit = svg.viewBox.baseVal.width / box.width;
    // The title can wrap. Leave from the last printed line.
    const anchor = article.querySelector(mobile.matches ? '.duration' : 'h2 a');
    const last = [...anchor.getClientRects()].at(-1);
    const x = (last.right + 14 - box.left) * unit;
    const y = (last.top + last.height / 2 - box.top) * unit;
    const bend = Math.min(Math.abs(y - 144), -52 - x);
    svg.querySelector('path').setAttribute('d', `M${x} ${y}H${-32 - bend}L-32 144H27`);
  }
  readingPosition();
}

for (const article of articles) {
  article.querySelector('.entry').addEventListener('pointerenter', e => {
    if (e.pointerType === 'mouse') select(article);
  });
  article.addEventListener('focusin', () => select(article));
}
const layout = new ResizeObserver(connect);
layout.observe(list);
document.fonts.ready.then(connect);
addEventListener('scroll', () => {
  if (mobile.matches) frame.read(readingPosition);
}, { passive: true });
