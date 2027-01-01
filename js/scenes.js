import { animate, frame } from '/vendor/motion-kit.min.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const stacked = matchMedia('(max-width: 899px)');
const clamp = n => Math.max(0, Math.min(1, n));

function scene(article) {
  const result = article.querySelector('.case__result strong');
  const svg = article.querySelector('.case__scene svg');
  const layer = svg.querySelector('[data-shift]');
  const [dx, dy] = layer.dataset.shift.split(' ').map(Number);
  const thread = svg.querySelector('.thread');
  const target = svg.querySelector('.target');
  const ring = target.querySelector('circle');
  const source = svg.querySelector('.record-source');
  const x = ring.cx.baseVal.value, y = ring.cy.baseVal.value;
  const files = article.classList.contains('case--files');
  const firmat = article.classList.contains('case--firmat');

  // Extend the engraved line into the margin using the actual typeset result.
  function connect() {
    const box = svg.getBoundingClientRect();
    const label = result.getBoundingClientRect();
    const unit = svg.viewBox.baseVal.width / box.width;
    const mid = (label.top + label.height / 2 - box.top) * unit;
    let d;
    if (stacked.matches) {
      const start = (label.left + label.width / 2 - box.left) * unit;
      const top = (label.bottom + 5 - box.top) * unit;
      if (files) {
        const edge = (label.right + 10 - box.left) * unit;
        d = `M${edge} ${mid}H513L600 ${mid + 87}V211H519`;
      } else if (firmat) {
        d = `M${start} ${top}V-18L${start + 53} ${y}`;
      } else {
        d = `M${start} ${top}V-28L${start + 18} -10H${x}`;
      }
    } else {
      const start = ((files ? label.left - 14 : label.right + 14) - box.left) * unit;
      if (files) {
        d = `M${start} ${mid}H${Math.min(start - 32, 590 + mid - 211)}L590 211H519`;
      } else {
        const elbow = firmat ? -84 : -120;
        d = `M${start} ${mid}H${elbow}L${elbow + mid - y} ${y}`;
      }
    }
    thread.setAttribute('d', `${d}L${x} ${y}`);
  }
  article.classList.add('linked');
  const layout = new ResizeObserver(connect);
  layout.observe(article);
  layout.observe(result);
  layout.observe(svg);

  let still, replay, progress, previous;
  function paint(t) {
    if (t === previous) return;
    previous = t;
    // The paper settles before the leading edge of the line reaches its mark.
    const u = clamp(t / .78);
    const offset = 1 - u * u * (3 - 2 * u);
    layer.setAttribute('transform', `translate(${dx * offset} ${dy * offset})`);
    thread.style.strokeDashoffset = 1 - clamp(t / .94);
    target.style.opacity = clamp((t - .88) / .12);
    if (source) source.style.opacity = clamp((t - .77) / .23);
  }
  function read() {
    const top = result.getBoundingClientRect().top;
    // Stacked: done once the mark is 48px inside the screen, so the line never waits half drawn.
    const travel = stacked.matches ? ring.getBoundingClientRect().bottom + 48 - top : innerHeight * .35;
    const next = still ? 1 : clamp((innerHeight - top) / travel);
    if (replay && next !== progress) replay.complete();
    progress = next;
    if (!replay && progress !== previous) frame.render(render);
  }
  function render() { paint(progress); }

  function play() {
    if (still || replay || !progress) return;
    const state = { t: progress };
    replay = animate(state, {
      t: [{ to: 0, duration: 230 }, { to: progress, duration: 820 }],
      ease: 'inOutSine', onUpdate: () => paint(state.t),
      onComplete: () => { replay = null; render(); }
    });
  }
  result.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') play(); });
  function sync() {
    still = reduced.matches || document.documentElement.classList.contains('paused');
    if (still) replay?.complete();
    read();
  }
  reduced.addEventListener('change', sync);
  document.addEventListener('motionchange', sync);
  sync();
  return { connect, read };
}

const scenes = [...document.querySelectorAll('.case')].map(scene);
function update() {
  for (const item of scenes) frame.read(item.read);
}
addEventListener('scroll', update, { passive: true });
addEventListener('resize', update);
document.fonts.ready.then(() => {
  for (const item of scenes) item.connect();
  update();
});
