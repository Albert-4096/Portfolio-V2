/* ─── Language ─────────────────────────────────────────── */
// Each language is its own page (scripts/build.mjs). The toggle remembers the choice (nginx.conf reads the cookie)
// and keeps the reader's place: the section at the top of the screen, and how far into it.
document.querySelectorAll('.lang-opt, .footer-links a[hreflang]').forEach(a => a.addEventListener('click', e => {
  if (a.hreflang === document.documentElement.lang) { e.preventDefault(); return; }
  document.cookie = `lang=${a.hreflang}; Path=/; Max-Age=31536000; SameSite=Lax; Secure`;
  const hh = document.querySelector('.site-header').offsetHeight;
  const secs = [...document.querySelectorAll('main section')];
  const at = secs.findLastIndex(s => s.getBoundingClientRect().top <= hh + 1);
  const r = at > 0 && secs[at].getBoundingClientRect();
  try { sessionStorage.setItem('lang-place', JSON.stringify(r ? [at, (hh - r.top) / r.height] : null)); } catch {}
}));
try {
  const place = JSON.parse(sessionStorage.getItem('lang-place'));
  sessionStorage.removeItem('lang-place');
  const sec = place && document.querySelectorAll('main section')[place[0]];
  if (sec) {
    const r = sec.getBoundingClientRect(), hh = document.querySelector('.site-header').offsetHeight;
    scrollTo({ top: scrollY + r.top + place[1] * r.height - hh, behavior: 'instant' });
  }
} catch {}

/* ─── Mobile menu (popover) ────────────────────────────── */
const nav = document.getElementById('site-nav');
const menuBtn = document.querySelector('.menu-btn');
if (nav && menuBtn && nav.showPopover) {
  nav.addEventListener('toggle', e => {
    const open = e.newState === 'open';
    menuBtn.setAttribute('aria-expanded', open);
    if (!open && nav.contains(document.activeElement)) menuBtn.focus();
  });
  menuBtn.setAttribute('aria-expanded', 'false');
  nav.querySelectorAll('a').forEach(a =>
    a.addEventListener('click', () => { if (nav.matches(':popover-open')) nav.hidePopover(); }));
  matchMedia('(min-width: 900px)').addEventListener('change', e => {
    if (e.matches && nav.matches(':popover-open')) nav.hidePopover();
  });
}

/* ─── Scrollspy (desktop nav) ──────────────────────────── */
const navLinks = [...document.querySelectorAll('.nav-links a[href^="#"]')];
const spy = new IntersectionObserver(entries => {
  for (const en of entries) {
    if (!en.isIntersecting) {
      const own = navLinks.find(a => a.getAttribute('href') === '#' + en.target.id);
      if (own && own.getAttribute('aria-current') && en.boundingClientRect.top > 0) own.removeAttribute('aria-current');
      continue;
    }
    navLinks.forEach(a => a.getAttribute('href') === '#' + en.target.id
      ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current'));
  }
}, { rootMargin: '-45% 0px -50% 0px' });
navLinks.forEach(a => {
  const sec = document.querySelector(a.getAttribute('href'));
  if (sec) spy.observe(sec);
});

/* ─── Scroll reveals ───────────────────────────────────── */
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const targets = [...document.querySelectorAll(
    'main [data-reveal]')]
    .filter(el => !el.closest('.hero'));
  const done = el => { el.classList.add('is-in'); el.removeAttribute('data-reveal'); };
  const seen = new Map();
  targets.forEach(el => {
    const i = seen.get(el.parentElement) || 0;
    seen.set(el.parentElement, i + 1);
    el.style.setProperty('--i', Math.min(i, 4));
  });
  // above-the-fold targets first, then switch reveals on: nothing flickers
  const below = targets.filter(el => {
    if (el.getBoundingClientRect().top < innerHeight) { done(el); return false; }
    return true;
  });
  document.documentElement.classList.add('reveal-on');
  const io = new IntersectionObserver(entries => {
    for (const en of entries) {
      if (!en.isIntersecting) continue;
      const el = en.target;
      io.unobserve(el);
      el.classList.add('is-in');
      // hand the element back to its own hover transitions once the reveal ends
      el.addEventListener('transitionend', ev => {
        if (ev.target === el && ev.propertyName === 'opacity') el.removeAttribute('data-reveal');
      }, { once: true });
    }
  }, { rootMargin: '0px 0px -8% 0px' });
  below.forEach(el => io.observe(el));
}

/* ─── Copy email ───────────────────────────────────────── */
document.querySelectorAll('[data-copy]').forEach(btn => {
  if (!navigator.clipboard) { btn.hidden = true; return; }
  const status = document.getElementById('copy-status');
  btn.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(btn.dataset.copy); } catch { return; }
    const orig = btn.innerHTML;
    btn.textContent = btn.dataset.copied;
    if (status) status.textContent = btn.dataset.statusText;
    clearTimeout(btn.t);
    btn.t = setTimeout(() => { btn.innerHTML = orig; if (status) status.textContent = ''; }, 1600);
  });
});

/* ─── The turnover chart: a year under the pointer shows its figure ── */
const bars = document.querySelector('.bars');
if (bars) {
  const n = document.querySelector('[data-n]'), y = document.querySelector('[data-y]');
  const lang = document.documentElement.lang === 'ro' ? 'ro' : 'en';
  const show = li => {
    bars.querySelector('.is-on').classList.remove('is-on');
    li.classList.add('is-on');
    n.textContent = li.dataset[lang]; y.textContent = li.dataset.year;
  };
  bars.querySelectorAll('li').forEach(li => li.addEventListener('pointerenter', () => show(li)));
  bars.addEventListener('pointerleave', () => show(bars.lastElementChild));
}
