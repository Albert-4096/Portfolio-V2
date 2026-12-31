/* ─── The stage: a workspace in 2.5D ─────────────────────
   Scroll unfolds it, holds it on the screen and advances the steps; the pointer leans it; the cards in front drift at
   their own depth. What happens inside a step runs on its own clock, once: each beat adds a class (b1, b2, b3) and the
   stylesheet moves the rest. Without JavaScript or with reduced motion it is a flat picture, and the steps are buttons.
   `motion` holds the functions of the Motion library, `script` has one function per step. */
const clamp = (n, low = 0, high = 1) => Math.min(high, Math.max(low, n));

export function stage(show, { lengths, script, locale = 'en-GB' }, motion) {
  const all = q => [...show.querySelectorAll(q)], one = q => show.querySelector(q);
  const panes = all('.pane'), steps = all('.show-rail > li'), layers = all('.show-float'), meters = all('.show-rail i.meter');
  const last = panes.length - 1;
  let step = -1;
  const select = next => {
    if (next === step) return false;
    step = next;
    show.dataset.step = step;
    panes.forEach((p, i) => { p.classList.toggle('is-on', i === step); p.classList.toggle('is-past', i < step); });
    steps.forEach((s, i) => { s.classList.toggle('is-on', i === step); s.querySelector('button').toggleAttribute('aria-current', i === step); });
    return true;
  };

  if (!motion) {
    const pick = i => { select(i); layers.forEach((l, k) => l.classList.toggle('is-on', k === i)); };
    steps.forEach((s, i) => s.querySelector('button').addEventListener('click', () => pick(i)));
    pick(0);
    return;
  }

  const { mapValue, motionValue, scroll, springValue, styleEffect } = motion;
  const box = one('.show-stage'), scene = one('.show-scene'), frame = one('.show-frame'), cursor = one('.show-cursor');
  const total = lengths.reduce((a, b) => a + b);
  const from = lengths.map((_, i) => lengths.slice(0, i).reduce((a, b) => a + b, 0) / total);
  const small = matchMedia('(max-width: 719px)');
  show.style.setProperty('--length', total);
  show.classList.add('is-live');

  /* the clock of a step */
  let timers = [];
  const at = (s, run) => timers.push(setTimeout(run, s * 1000));
  const format = (v, d) => v.toLocaleString(locale, { minimumFractionDigits: d, maximumFractionDigits: d });
  const tools = {
    at, small,
    count(el, s) {
      const end = +el.dataset.count, d = +(el.dataset.dec ?? 0), v = springValue(0, { visualDuration: 0.9, bounce: 0 });
      el.textContent = format(0, d);
      v.on('change', now => { el.textContent = format(Math.min(now, end), d); });
      at(s, () => v.set(end));
      at(s + 1.4, () => { v.stop(); el.textContent = format(end, d); });
    },
    type(el, s, each = 0.05) {
      const text = el.dataset.text ??= el.textContent;
      el.textContent = '';
      el.classList.add('is-typing');
      for (let i = 1; i <= text.length; i++) at(s + i * each, () => { el.textContent = text.slice(0, i); });
      at(s + text.length * each + 0.4, () => el.classList.remove('is-typing'));
    },
    beat(pane, name, s) { at(s, () => pane.classList.add(name)); },
    layer(i, s) { at(s, () => layers[i]?.classList.add('is-on')); },
    // the cursor comes from below, presses the element and leaves
    press(target, s) {
      at(s - 0.75, () => {
        const a = scene.getBoundingClientRect(), b = target.getBoundingClientRect();
        const x = b.left - a.left + Math.min(b.width * 0.6, 220), y = b.top - a.top + b.height * 0.55;
        cursor.animate([
          { transform: `translate3d(${x + 110}px,${y + 140}px,0)`, opacity: 0 },
          { opacity: 1, offset: 0.25 },
          { transform: `translate3d(${x}px,${y}px,0)`, opacity: 1, offset: 0.62, easing: 'ease-in' },
          { transform: `translate3d(${x}px,${y}px,0) scale(.8)`, opacity: 1, offset: 0.7 },
          { transform: `translate3d(${x}px,${y}px,0)`, opacity: 1, offset: 0.8 },
          { transform: `translate3d(${x + 20}px,${y + 40}px,0)`, opacity: 0 },
        ], { duration: 1150, easing: 'cubic-bezier(.22,1,.36,1)' });
        at(0.72, () => { target.classList.add('is-pressed'); at(0.16, () => target.classList.remove('is-pressed')); });
      });
    },
  };
  const played = new Set();
  const finish = pane => {
    pane.classList.add('b1', 'b2', 'b3');
    pane.querySelectorAll('.sc-typed').forEach(el => { if (el.dataset.text) el.textContent = el.dataset.text; el.classList.remove('is-typing'); });
    pane.querySelectorAll('[data-count]').forEach(el => { el.textContent = format(+el.dataset.count, +(el.dataset.dec ?? 0)); });
  };
  const enter = next => {
    if (!select(next)) return;
    timers.forEach(clearTimeout);
    timers = [];
    layers.forEach((l, i) => { if (i !== next) l.classList.remove('is-on'); });
    panes.forEach((p, i) => { if (played.has(i)) finish(p); }); // a step cut short, or seen before, shows its end
    if (played.has(next)) return tools.layer(next, 0.1);
    played.add(next);
    script[next](panes[next], tools);
  };

  /* scroll */
  const smooth = { stiffness: 260, damping: 38 };
  const lift = springValue(0, smooth);
  styleEffect(one('.show-lift'), { rotateX: mapValue(lift, [0, 1], [26, 0]), scale: mapValue(lift, [0, 1], [0.9, 1]), y: mapValue(lift, [0, 1], [24, 0]) });
  if (one('.show-plate')) styleEffect(one('.show-plate'), { y: mapValue(lift, [0, 1], [70, 16]), z: motionValue(-70) });
  const drift = layers.map((l, i) => {
    const y = springValue(0, smooth);
    styleEffect(l, { y, z: motionValue(small.matches ? 12 : 44 + i * 10) });
    return y;
  });
  let top = 0, start = 0, length = 0, y = 0;
  const update = () => {
    lift.set(clamp((y - start) / (top - start)));
    const done = clamp((y - top) / length);
    let next = 0;
    while (next < last && done >= from[next + 1]) next++;
    panes.forEach((_, i) => {
      const part = (done - from[i]) * total / lengths[i];
      meters[i]?.style.setProperty('--p', clamp(part).toFixed(3));
      drift[i]?.set((0.5 - clamp(part, -0.5, 1.5)) * (small.matches ? 14 : 48 + i * 10));
    });
    if (y >= top - innerHeight * 0.6) enter(next);
  };
  new ResizeObserver(() => {
    top = show.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(box).top);
    start = Math.max(0, top - innerHeight * 0.8);
    length = show.offsetHeight - box.offsetHeight;
    update();
  }).observe(document.body);
  scroll((_, info) => { y = info.y.current; if (length) update(); });
  steps.forEach((s, i) => s.querySelector('button').addEventListener('click', () => scrollTo({ top: top + (from[i] + 0.06) * length, behavior: 'smooth' })));

  /* pointer */
  const lean = { stiffness: 120, damping: 18 };
  const rotateX = springValue(0, lean), rotateY = springValue(0, lean);
  styleEffect(one('.show-tilt'), { rotateX, rotateY });
  scene.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const r = scene.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    rotateX.set((0.5 - py) * 4);
    rotateY.set((px - 0.5) * 6);
    frame.style.setProperty('--glow', 1);
    frame.style.setProperty('--mx', `${px * 100}%`);
    frame.style.setProperty('--my', `${py * 100}%`);
  });
  scene.addEventListener('pointerleave', () => { rotateX.set(0); rotateY.set(0); frame.style.setProperty('--glow', 0); });
}

/* A dark ground opens from the column to the full screen as it arrives, and closes again as it leaves. */
export function grounds(els, { scroll }) {
  for (const el of els) scroll((_, info) => {
    const r = el.getBoundingClientRect(), h = innerHeight;
    const open = clamp((h - r.top) / (h * 0.75)), close = el.nextElementSibling ? clamp(r.bottom / (h * 0.5)) : 1;
    el.style.setProperty('--open', Math.min(open, close).toFixed(4));
  });
}
