// What a visitor does on a page, besides opening another one, as Umami events. The same file runs on several sites; the source
// is the umami-setup project. Only fixed names go out: no typed text. A button with data-umami-event is counted by Umami itself.
(() => {
  const send = (name, data) => window.umami?.track(name, data);
  const place = el => (el.closest('header, nav') ? 'header' : el.closest('footer') ? 'footer' : 'page');

  document.addEventListener('click', event => {
    const link = event.target.closest?.('a[href]');
    if (!link || link.closest('[data-umami-event]')) return;
    const to = new URL(link.href, location.href);
    const via = { 'mailto:': 'email', 'tel:': 'phone' }[to.protocol] || (to.hostname === 'wa.me' && 'whatsapp');
    if (via) send('contact', { via, place: place(link) });
    else if (to.hostname === 'cal.alberyt.xyz') send('book-call', { place: place(link) });
    else if (link.hasAttribute('download') || /\.(pdf|apk|zip|csv|mp4)$/.test(to.pathname)) send('download', { file: to.pathname.split('/').pop() });
    else if (to.hostname !== location.hostname) send('outbound', { to: to.hostname, place: place(link) });
  }, true);

  // A film the visitor started; one that plays by itself says nothing.
  const films = new Set();
  for (const [event, name] of [['play', 'film-start'], ['ended', 'film-end']]) document.addEventListener(event, ({ target }) => {
    if (target.autoplay || films.has(name)) return;
    films.add(name);
    send(name);
  }, true);

  // How much of a page was read, and 30 seconds with it in view: a visit of one page gets a depth and a duration.
  // A single-page site changes the path without a load, so both start again with each path.
  let path, marks, seconds;
  const fresh = () => { if (path !== location.pathname) { path = location.pathname; marks = [50, 90]; seconds = 0; } };
  addEventListener('scroll', () => {
    fresh();
    const seen = (scrollY + innerHeight) / document.documentElement.scrollHeight * 100;
    while (marks.length && seen >= marks[0]) send('read', { percent: marks.shift() });
  }, { passive: true });
  setInterval(() => {
    fresh();
    if (document.visibilityState === 'visible' && ++seconds === 30) send('stay-30s');
  }, 1000);
})();
