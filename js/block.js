/* ─── The block ──────────────────────────────────────────
   One green rectangle, the cursor of the mark, works its way down the page. Each element marked data-block is a place
   where it stands: a caret, a line it found, an answer, a whole screen (data-block="ground"). Scroll decides the place,
   so going back up undoes the work. Between two small places it jumps; to and from a whole screen it follows the scroll.
   The front edge runs ahead of the back edge: that is all the character it has.
   Positions are page coordinates, so a block that stands still never trembles while the page scrolls. */
const clamp = n => Math.min(1, Math.max(0, n));
const ease = n => n * n * (3 - 2 * n);
const FRONT = 15, BACK = 8.5; // how fast an edge closes in, per second

export function travel(places) {
  if (places.length < 2) return;
  const block = document.createElement('div');
  block.className = 'block';
  block.setAttribute('aria-hidden', 'true');
  document.body.append(block);
  document.documentElement.classList.add('travels');

  let spots = [], legs = [], at = null, running = 0, last = 0, place = -1;

  function measure() {
    const vh = innerHeight, sx = scrollX, sy = scrollY;
    spots = places.map(el => {
      const r = el.getBoundingClientRect(), ground = el.dataset.block === 'ground';
      return { x0: r.left + sx, y0: r.top + sy, x1: r.right + sx, y1: r.bottom + sy + ground, ground }; // 1px more: no seam
    });
    if (spots.at(-1).ground) spots.at(-2).last = true; // the place before the end gets a longer stay
    // a leg is the stretch of scroll in which the block goes from one place to the next
    legs = spots.slice(1).map((to, i) => {
      const from = spots[i];
      if (to.ground) return [Math.max(0, to.y0 - vh * 0.86), to.y0 - vh * 0.12];
      if (from.ground) return [from.y1 - vh * 0.72, Math.max(from.y1 - vh * 0.3, to.y1 - vh * 0.55)];
      const mid = to.y0 - vh * (to.last ? 0.85 : 0.62);
      return [mid, mid];
    });
    kick();
  }

  function aim() {
    const s = scrollY;
    let i = 0;
    while (i < legs.length && s >= legs[i][1]) i++;
    if (i === legs.length || s <= legs[i][0]) return [spots[i], i];
    const [a, b] = legs[i], p = (s - a) / (b - a), from = spots[i], to = spots[i + 1];
    const front = ease(clamp(p / 0.8)), back = ease(clamp((p - 0.2) / 0.8)), side = ease(p);
    return [{
      x0: from.x0 + (to.x0 - from.x0) * side, x1: from.x1 + (to.x1 - from.x1) * side,
      y0: from.y0 + (to.y0 - from.y0) * back, y1: from.y1 + (to.y1 - from.y1) * front,
    }, p > 0.5 ? i + 1 : i];
  }

  function draw() {
    block.style.transform = `translate(${at.x0}px,${at.y0}px) scale(${Math.max(0, at.x1 - at.x0) / 100},${Math.max(0, at.y1 - at.y0) / 100})`;
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    const [to, i] = aim();
    if (!at) at = { ...to };
    if (i !== place) {
      place = i;
      places.forEach((el, k) => { el.classList.toggle('is-done', k < i); el.classList.toggle('is-here', k === i); });
    }
    const down = to.y1 - at.y1 + to.y0 - at.y0 >= 0;
    const right = to.x1 - at.x1 + to.x0 - at.x0 >= 0;
    let rest = 0;
    for (const [k, front] of [['y0', !down], ['y1', down], ['x0', !right], ['x1', right]]) {
      const d = to[k] - at[k];
      at[k] += d * (1 - Math.exp(-(front ? FRONT : BACK) * dt));
      rest = Math.max(rest, Math.abs(d));
    }
    if (rest < 0.4) { for (const k of ['x0', 'x1', 'y0', 'y1']) at[k] = to[k]; running = 0; } else running = requestAnimationFrame(frame);
    block.classList.toggle('is-idle', !running && place === 0);
    draw();
  }
  function kick() { if (!running) { last = performance.now(); running = requestAnimationFrame(frame); } }

  addEventListener('scroll', kick, { passive: true });
  new ResizeObserver(measure).observe(document.body);
  document.fonts?.ready.then(() => { at = null; measure(); });
  measure();
}
