/* Builds dist/: one complete static page per language from the bilingual sources in pages/ and partials/,
   minified CSS and JS, and sitemap.xml. Both languages sit next to each other in the sources, marked
   data-i18n="en|ro" (or data-aria-*, data-alt-* and data-copied-* for attributes); each built page keeps one. */
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { parse } from 'node-html-parser';
import { transformSync } from 'esbuild';
import { MODIFIED, ORIGIN, PAGES, jsonld } from './site.mjs';

const ROOT = join(import.meta.dirname, '..'), OUT = join(ROOT, 'dist');
const LANGS = ['en', 'ro'];
const read = f => readFileSync(join(ROOT, f), 'utf8');
const write = (f, s) => { mkdirSync(dirname(join(OUT, f)), { recursive: true }); writeFileSync(join(OUT, f), s); };
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const text = el => el.textContent.replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const header = read('partials/header.html'), footer = read('partials/footer.html'), headHome = read('partials/head-home.html');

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
  const body = localise(`${header}\n${read('pages/' + page.src).replace('@crumbs', crumbs)}\n${footer}`, name, lang);

  const faq = body.querySelectorAll('.faq__item').map(e => [text(e.querySelector('h3')), text(e.querySelector('p'))]);
  const items = body.querySelectorAll('[data-item]').map(e => {
    const a = e.querySelector('.log__title a');
    const item = { type: e.getAttribute('data-item'), name: text(a), url: a.getAttribute('href'), desc: text(e.querySelector('.log__note')) };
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
  <meta property="og:image" content="${ORIGIN}/assets/og.jpg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${lang === 'ro' ? 'alberyt.xyz: numele Albert Gabor peste o hartă verde cu curbe de nivel a munților Retezat.' : "alberyt.xyz: Albert Gabor's name over a green contour map of the Retezat mountains."}">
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
${home ? headHome : ''}${alternates}
  <meta name="theme-color" content="#fafaf8" media="(prefers-color-scheme: light)">
  <meta name="theme-color" content="#111110" media="(prefers-color-scheme: dark)">
  <link rel="icon" type="image/svg+xml" href="/assets/favicon.svg">
  <link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
  <link rel="preload" href="/fonts/geist-latin-variable.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/fonts/geist-mono-latin-variable.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/fonts/geist-ro-variable.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/fonts/geist-mono-ro-variable.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/css/style.css">${home ? '\n  <link rel="modulepreload" href="/vendor/motion-kit.min.js" media="(prefers-reduced-motion: no-preference)">' : ''}
</head>
<body${home ? ' class="home"' : ''}>

${body}
<script src="/js/consent.js" defer></script>
<script src="/js/main.js" defer></script>${home ? `
<script type="module" src="/js/terrain.js"></script>
<script type="module" src="/js/motion.js"></script>` : ''}
</body>
</html>
`);
}

for (const name in PAGES) for (const lang of LANGS) build(name, lang);

for (const dir of ['css', 'js'])
  for (const f of readdirSync(join(ROOT, dir)))
    write(`${dir}/${f}`, transformSync(read(`${dir}/${f}`), { loader: dir, minify: true, target: 'es2022', legalComments: 'none' }).code);
// the two large terrain PNGs are sources: the site loads their WebP versions
for (const dir of ['fonts', 'assets', 'vendor'])
  cpSync(join(ROOT, dir), join(OUT, dir), { recursive: true, filter: f => !/retezat-\w+\.png$/.test(f) });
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
