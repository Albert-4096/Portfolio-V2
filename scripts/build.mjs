/* Builds dist/: one complete static page per language from the bilingual sources in pages/ and partials/,
   minified CSS and JS, and sitemap.xml. Both languages sit next to each other in the sources, marked
   data-i18n="en|ro" (or data-aria-*, data-alt-* and data-copied-* for attributes); each built page keeps one. */
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { parse } from 'node-html-parser';
import { buildSync, transformSync } from 'esbuild';
import { MODIFIED, ORIGIN, PAGES, jsonld } from './site.mjs';
import { PIECE, START, chartY, curve, field, inYou } from '../js/specimens.js';

const ROOT = join(import.meta.dirname, '..'), OUT = join(ROOT, 'dist');
const LANGS = ['en', 'ro'];
const read = f => readFileSync(join(ROOT, f), 'utf8');
const write = (f, s) => { mkdirSync(dirname(join(OUT, f)), { recursive: true }); writeFileSync(join(OUT, f), s); };
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const text = el => el.textContent.replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const exhibit = read('partials/exhibit.svg')
  .replace('@firmat', read('partials/firmat.svg')).replace('@clipa', read('partials/clipa.svg'));
// The close-ups in Selected work carry text in both languages, so they go in before localise().
const withScenes = html => html.replace(/@work-(\w+)/g, (_, name) => read(`partials/work-${name}.svg`));
// Rows of the lattice between the sections: css/style.css sets how far the arms of each row reach.
const rows = n => Array.from({ length: n }, (_, i) => `<path style="--r:${i}" d="M0 0H4200"/>`).join('');
const lattice = ['h', 'v'].map(k => `<div><svg class="${k}"><g>${rows(34)}</g></svg></div>`).join('');
const header = read('partials/header.html'), footer = read('partials/footer.html');
const halftone = `<svg class="halftone" aria-hidden="true"><g>${rows(16)}</g></svg>`;
// Drawings that are data: the Lab specimens at rest (js/lab.js runs them), and one block for each container (About).
const block = (r, c, on) => `<rect x="${c * 50 + 2}" y="${r * 50 + 2}" width="46" height="46"${on ? ' class="on"' : ''}/>`;
const figures = {
  ext: '<svg class="i-ext" aria-hidden="true" viewBox="0 0 16 16" width="12" height="12"><path d="M3 13 13 3M3 3h10v10" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>',
  lcg: field(160).map((d, i) => `<path style="--l:${i + 1}" d="${d}"/>`).join(''),
  sample: `Invoice INV-2041 went to ana@example.com on 2026-12-09.
Login from 203.0.113.24 at 14:32, second try from 198.51.100.7.
Reminder on 2026-12-11, copy to office@example.com.`,
  coffee: curve(16), y: chartY(inYou(7)).toFixed(1),
  board: START.map((line, r) => [...line].map((cell, c) => block(r, c, cell === '#')).join('')).join(''),
  piece: PIECE.map(([r, c]) => block(r, c, true)).join(''),
  rack: (() => {
    const at = (r, c) => [((r - c) * 30.36).toFixed(1), ((r + c) * 14.52).toFixed(1)];
    const blocks = Array.from({ length: 189 }, (_, i) => [Math.floor(i / 27), i % 27]);
    const [x, y] = at(3, 11).map(Number), up = y - 62;
    return blocks.map(([r, c]) => {
      const [bx, by] = at(r, c);
      return r === 3 && c === 11
        ? `<g class="served__one"><path class="lift" d="M${x - 22} ${up + 24.5}V${y + 24.5}M${x} ${up + 35}V${y + 35}M${x + 22} ${up + 24.5}V${y + 24.5}"/><use href="#box" x="${x}" y="${up}"/></g>`
        : `<use href="#box" x="${bx}" y="${by}"/>`;
    }).join('') + `<path class="lead" pathLength="1" d="M${x} ${up + 10.5}V-44H${x + 26}"/><circle cx="${x}" cy="${up + 10.5}" r="4"/><text x="${x + 34}" y="-39"><tspan data-i18n="en">this page</tspan><tspan data-i18n="ro">această pagină</tspan><tspan class="served__name">: portfolio-v2</tspan></text>`;
  })(),
};
const withFigures = html => html.replace(/@(ext|lcg|sample|coffee|y|board|piece|rack)(?=\W|V250)/g, (_, name) => figures[name]);

rmSync(OUT, { recursive: true, force: true });

function localise(html, name, lang) {
  const other = lang === 'en' ? 'ro' : 'en';
  const root = parse(html, { comment: false });
  root.querySelectorAll(`[data-i18n="${other}"]`).forEach(e => e.remove());
  // innermost first, so an unwrapped outer span keeps its already unwrapped children
  root.querySelectorAll('[data-i18n]').reverse().forEach(e => {
    e.removeAttribute('data-i18n');
    if (e.rawTagName === 'span' && !e.rawAttrs.trim()) e.replaceWith(e.innerHTML);
  });
  for (const [data, attr] of [['aria', 'aria-label'], ['alt', 'alt'], ['copied', 'data-copied'], ['status', 'data-status-text']])
    root.querySelectorAll(`[data-${data}-${lang}]`).forEach(e => {
      const v = e.getAttribute(`data-${data}-${lang}`);
      LANGS.forEach(l => e.removeAttribute(`data-${data}-${l}`));
      e.setAttribute(attr, v);
    });
  root.querySelectorAll('.lang-opt').forEach(a => { if (a.getAttribute('hreflang') === lang) a.setAttribute('aria-current', 'true'); });
  root.querySelectorAll('a[href^="@"]').forEach(a => {
    const [target, hash = ''] = a.getAttribute('href').slice(1).split('#');
    const to = LANGS.includes(target) ? PAGES[name][target] : PAGES[target]?.[lang];
    if (!to) throw new Error(`${name}: unknown link @${target}`);
    // on the page itself an anchor stays an anchor: no reload, and js/main.js's scrollspy finds it
    if (target === name && !hash) a.setAttribute('aria-current', 'page');
    a.setAttribute('href', hash && target === name ? '#' + hash : to.path + (hash && hash !== 'top' ? '#' + hash : ''));
  });
  return root;
}

function build(name, lang) {
  const page = PAGES[name], p = page[lang], url = ORIGIN + p.path, home = name === 'home';
  if (p.title.length > 65 || p.desc.length > 160) console.warn(`${name}.${lang}: title ${p.title.length}, description ${p.desc.length}`);
  const crumbs = p.crumb ? `<nav class="crumbs" data-aria-en="Breadcrumb" data-aria-ro="Navigare"><a href="@home">alberyt.xyz</a> <span aria-hidden="true">/</span> <span aria-current="page">${p.crumb}</span></nav>` : '';
  const body = localise(`${header}\n${withFigures(withScenes(read('pages/' + page.src))).replace('@crumbs', crumbs)}\n${home ? footer : footer.replace('>', `>${halftone}`)}`, name, lang);

  const faq = body.querySelectorAll('.faq__item').map(e => [text(e.querySelector('h3')), text(e.querySelector('p'))]);
  const items = body.querySelectorAll('[data-item]').map(e => {
    const a = e.querySelector('.log__title a, .name a, .links a');
    const item = { type: e.getAttribute('data-item'), name: text(e.querySelector('.log__title, .name')), url: a.getAttribute('href'), desc: text(e.querySelector('.log__note, .note')) };
    e.removeAttribute('data-item');
    return item;
  });
  const alternates = page.noindex ? '' : `
  <link rel="canonical" href="${url}">
  <link rel="alternate" hreflang="en" href="${ORIGIN + page.en.path}">
  <link rel="alternate" hreflang="ro" href="${ORIGIN + page.ro.path}">
  <link rel="alternate" hreflang="x-default" href="${ORIGIN + page.en.path}">
  <meta property="og:title" content="${esc(p.title)}">
  <meta property="og:description" content="${esc(p.desc)}">
  <meta property="og:url" content="${url}">
  <meta property="og:type" content="${home ? 'profile' : 'website'}">
  <meta property="og:site_name" content="alberyt.xyz">
  <meta property="og:image" content="${ORIGIN}/assets/og.jpg?v=3">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${lang === 'ro' ? 'alberyt.xyz: Construiesc și operez sisteme AI pentru companii, cu schema EHDS-Service.' : "alberyt.xyz: I build and run AI systems for companies, with the EHDS-Service diagram."}">
  <meta property="og:locale" content="${lang === 'ro' ? 'ro_RO' : 'en_US'}">
  <meta property="og:locale:alternate" content="${lang === 'ro' ? 'en_US' : 'ro_RO'}">
  <meta name="twitter:card" content="summary_large_image">
  <script type="application/ld+json">${JSON.stringify(jsonld(name, lang, { faq, items })).replace(/</g, '\\u003c')}</script>`;

  write(p.path.endsWith('/') ? p.path + 'index.html' : p.path, `<!doctype html>
<html lang="${lang}" data-lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(p.title)}</title>
  <meta name="description" content="${esc(p.desc)}">
  <meta name="robots" content="${page.noindex ? 'noindex' : 'index, follow, max-image-preview:large, max-snippet:-1'}">
  <meta name="author" content="Albert Gabor">
${alternates}
  <meta name="color-scheme" content="light dark">
  <meta name="theme-color" media="(prefers-color-scheme: light)" content="#fafaf8">
  <meta name="theme-color" media="(prefers-color-scheme: dark)" content="#101613">
  <link rel="icon" type="image/svg+xml" href="/assets/favicon.svg?v=3">
  <link rel="apple-touch-icon" href="/assets/apple-touch-icon.png?v=3">
  <link rel="preload" href="/fonts/geist-latin-variable.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/fonts/geist-ro-variable.woff2" as="font" type="font/woff2" crossorigin>
  ${home ? `<script>/cookie_consent=/.test(document.cookie)||navigator.doNotTrack==='1'||document.documentElement.classList.add('consent-open')</script>
  ` : ''}<link rel="stylesheet" href="/css/style.css">${home ? '\n  <link rel="modulepreload" href="/vendor/motion-kit.min.js" media="(prefers-reduced-motion: no-preference)">' : ''}
</head>
<body${home ? ' class="home"' : ''}>

${home ? body.toString().replace('@exhibit', exhibit).replace('@lattice', lattice).replace('@halftone', halftone) : body}
<script type="module" src="/js/shaders.js"></script>
<script src="/js/consent.js" defer></script>
<script src="/js/main.js" defer></script>${home ? `
<script type="module" src="/js/motion.js"></script>
<script type="module" src="/js/scenes.js"></script>` : ''}${page.script ? `
<script type="module" src="/js/${page.script}"></script>` : ''}
</body>
</html>
`);
}

for (const name in PAGES) for (const lang of LANGS) build(name, lang);

for (const dir of ['css', 'js'])
  for (const f of readdirSync(join(ROOT, dir)))
    write(`${dir}/${f}`, transformSync(read(`${dir}/${f}`), { loader: dir, minify: true, target: 'es2022', legalComments: 'none' }).code);
buildSync({ entryPoints: ['scripts/shaders.entry.js'], outfile: join(OUT, 'js/shaders.js'),
  bundle: true, format: 'esm', minify: true, target: 'es2022' });
for (const file of ['LICENSE', 'NOTICE'])
  write('vendor/paper-' + file + '.txt', read('node_modules/@paper-design/shaders/' + file));
for (const dir of ['fonts', 'assets', 'vendor'])
  cpSync(join(ROOT, dir), join(OUT, dir), { recursive: true });
cpSync(join(ROOT, 'favicon.ico'), join(OUT, 'favicon.ico'));
// llms.txt, robots.txt and the IndexNow key (scripts/indexnow.sh)
for (const f of readdirSync(ROOT).filter(f => f.endsWith('.txt'))) cpSync(join(ROOT, f), join(OUT, f));

write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${Object.values(PAGES).filter(p => !p.noindex).flatMap(p => LANGS.map(l => `  <url>
    <loc>${ORIGIN + p[l].path}</loc>
    <lastmod>${MODIFIED}</lastmod>
    <xhtml:link rel="alternate" hreflang="en" href="${ORIGIN + p.en.path}"/>
    <xhtml:link rel="alternate" hreflang="ro" href="${ORIGIN + p.ro.path}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${ORIGIN + p.en.path}"/>
  </url>`)).join('\n')}
</urlset>
`);
