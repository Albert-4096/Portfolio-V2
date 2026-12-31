/* ─── Motion layer ───────────────────────────────────────
   Crafted moments on top of the CSS entrances and reveals.
     anime.js  · the mark draws itself (once per session)
     Motion    · buttons press on a spring
               · the bars of the turnover chart follow the scroll
   js/block.js moves the green block between its places on the home page.

   Both libraries ship as one tree-shaken file, /vendor/motion-kit.min.js
   (scripts/build_motion_kit.sh), fetched only when motion is allowed.
   Start states are set here, never in CSS, so no-JS shows everything.
   ─────────────────────────────────────────────────────── */

import { travel } from '/js/block.js';

const root = document.documentElement;
const motionOK = !matchMedia('(prefers-reduced-motion: reduce)').matches;
// the mark never stays held back longer than this, however slow the kit
const ENTRANCE_BUDGET = 1200;

if (motionOK) {
  travel([...document.querySelectorAll('[data-block]')]);
  const hold = [holdMark()].filter(Boolean);
  const giveUp = () => hold.forEach(h => h.restore());
  const deadline = setTimeout(giveUp, ENTRANCE_BUDGET);
  const kit = import('/vendor/motion-kit.min.js');
  kit.then(k => { springButtons(k); growBars(k); });
  kit.then(k => {
    clearTimeout(deadline);
    hold.forEach(h => h.play(k));
  }, () => { clearTimeout(deadline); giveUp(); });
}

/* ── The bars grow while they arrive, one year after the other ── */
function growBars({ mapValue, motionValue, scroll, styleEffect }) {
  const box = document.querySelector('.bars');
  if (!box) return;
  const seen = motionValue(0);
  [...box.querySelectorAll('i')].forEach((bar, i) => styleEffect(bar, { scaleY: mapValue(seen, [i * 0.05, 0.4 + i * 0.05], [0, 1]) }));
  scroll(p => seen.set(p), { target: box, offset: ['start 95%', 'end 85%'] });
}

/* A held element: blanked now, played once the kit lands, or restored as-is if it doesn't in time */
function held(blank, restore, play) {
  let done = false;
  blank();
  const finish = () => { if (!done) { done = true; restore(); } };
  return {
    restore: finish,
    play(kit) { if (!done) play(kit).then(finish); },
  };
}

/* Everything still running finishes before printing */
const running = new Set();
function track(anim, done) {
  running.add(anim);
  anim.then(() => { running.delete(anim); done && done(); });
  return anim;
}
addEventListener('beforeprint', () => running.forEach(a => a.complete()));

/* ── Mark: stroke traces the A, fill lands, cursor blinks ── */
function holdMark() {
  const svg = document.querySelector('.site-header .alberyt-mark');
  try { if (!svg || sessionStorage.getItem('mark-drawn')) return null; } catch { return null; }
  const [a, cursor] = svg.querySelectorAll('path');
  return held(
    () => { a.style.visibility = 'hidden'; cursor.style.opacity = 0; },
    () => { a.removeAttribute('style'); a.removeAttribute('pathLength'); cursor.removeAttribute('style'); },
    async ({ animate, createDrawable }) => {
      try { sessionStorage.setItem('mark-drawn', '1'); } catch {}
      const [line] = createDrawable(a);
      a.style.cssText = 'fill-opacity:0;stroke:currentColor;stroke-width:1.1;stroke-linejoin:round';
      await track(animate(line, { draw: ['0 0', '0 1'], duration: 900, delay: 100, ease: 'inOut(3)' }));
      await track(animate(a, { fillOpacity: 1, strokeOpacity: 0, duration: 320, ease: 'out(2)' }));
      // two blinks, then the cursor goes back to the stylesheet
      await track(animate(cursor, {
        opacity: [{ to: 1, duration: 1 }, { to: 0, delay: 220, duration: 1 }, { to: 1, delay: 220, duration: 1 }],
      }));
    },
  );
}

/* ── Buttons: a short squash on press, a little overshoot on release ── */
function springButtons({ animateMini, press, spring }) {
  root.classList.add('springs');
  press('.btn', el => {
    animateMini(el, { transform: 'scale(0.96)' }, { type: spring, visualDuration: 0.12, bounce: 0 });
    return () => animateMini(el, { transform: 'scale(1)' }, { type: spring, visualDuration: 0.18, bounce: 0 });
  });
}
