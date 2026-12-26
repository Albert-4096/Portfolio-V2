/* Every page of the site: its source in pages/, its address, title and description in each language.
   Links in the sources use the names below: href="@projects", href="@home#work". */
export const ORIGIN = 'https://alberyt.xyz';
export const MODIFIED = '2026-12-26'; // sitemap lastmod and dateModified: change it with the content

export const PAGES = {
  home: {
    src: 'index.html',
    en: { path: '/', title: 'Albert Gabor · I build and run AI systems for companies',
      desc: 'I take repetitive work with documents, data and processes and turn it into a system that runs every day. I build it, then keep it running. Based in Timișoara.' },
    ro: { path: '/ro/', title: 'Albert Gabor · Construiesc și operez sisteme AI pentru companii',
      desc: 'Preiau munca repetitivă cu documente, date și procese și o transform într-un sistem care rulează zilnic. Îl construiesc, apoi îl operez. Timișoara.' },
  },
  documents: {
    src: 'documents.html', service: true,
    en: { path: '/document-search/', crumb: 'document search', title: 'AI document search for companies · Albert Gabor',
      desc: 'Turn scanned and digital files into one archive your team can question in plain words. Every answer opens the exact page it came from. Timișoara, Romania.' },
    ro: { path: '/ro/cautare-documente/', crumb: 'căutare în documente', title: 'Căutare AI în documentele firmei · Albert Gabor',
      desc: 'Dosare scanate și digitale într-o singură arhivă, pe care echipa o întreabă în cuvinte obișnuite. Fiecare răspuns deschide pagina exactă din care provine.' },
  },
  automation: {
    src: 'automation.html', service: true,
    en: { path: '/process-automation/', crumb: 'process automation', title: 'Business process automation with AI · Albert Gabor',
      desc: 'Registrations, approvals, documents and reports that run on their own. Every run is logged, and the decisions that matter stay with a person. Timișoara.' },
    ro: { path: '/ro/automatizare-procese/', crumb: 'automatizarea proceselor', title: 'Automatizarea proceselor cu AI pentru firme · Albert Gabor',
      desc: 'Înscrieri, aprobări, documente și rapoarte care rulează singure. Fiecare execuție este înregistrată, iar deciziile importante rămân la un om. Timișoara.' },
  },
  data: {
    src: 'data.html', service: true,
    en: { path: '/data-platforms/', crumb: 'data platforms', title: 'Searchable data platforms for companies · Albert Gabor',
      desc: 'Companies, contracts, laws and your own records in one place you can search, rank and watch. Every answer keeps its source. Built: Firmat and legi.' },
    ro: { path: '/ro/platforme-de-date/', crumb: 'platforme de date', title: 'Platforme de date pentru firme · Albert Gabor',
      desc: 'Firme, contracte, legi și propriile evidențe într-un singur loc, în care puteți căuta, compara și urmări. Fiecare răspuns își păstrează sursa.' },
  },
  projects: {
    src: 'projects.html',
    en: { path: '/projects/', crumb: 'projects', title: 'Projects and live services · Albert Gabor',
      desc: 'Every live service Albert Gabor has built: Firmat, legi, Clipă, EHDS-Service, orar, free tools, games and guides, plus open-source code and writing.' },
    ro: { path: '/ro/proiecte/', crumb: 'proiecte', title: 'Proiecte și servicii online · Albert Gabor',
      desc: 'Toate serviciile online construite de Albert Gabor: Firmat, legi, Clipă, EHDS-Service, orar, instrumente gratuite, jocuri, ghiduri și cod open source.' },
  },
  privacy: {
    src: 'privacy.html',
    en: { path: '/privacy.html', crumb: 'privacy', title: 'Privacy · alberyt.xyz',
      desc: 'How alberyt.xyz handles your data: no analytics unless you say yes, server logs for security, and nothing sold or shared.' },
    ro: { path: '/ro/privacy.html', crumb: 'confidențialitate', title: 'Confidențialitate · alberyt.xyz',
      desc: 'Cum tratează alberyt.xyz datele tale: fără statistici dacă nu spui da, jurnale de server pentru securitate și nimic vândut sau dat altcuiva.' },
  },
  notFound: {
    src: '404.html', noindex: true,
    en: { path: '/404.html', title: 'Page not found · alberyt.xyz', desc: 'This page does not exist.' },
    ro: { path: '/ro/404.html', title: 'Pagina nu există · alberyt.xyz', desc: 'Pagina aceasta nu există.' },
  },
};

/* Structured data: only what the pages say. */
const PERSON = ORIGIN + '/#albert';
const SITE = ORIGIN + '/#website';
const T = {
  en: { person: 'Builds and runs AI systems for companies.', city: 'Timișoara', country: 'RO' },
  ro: { person: 'Construiește și operează sisteme AI pentru companii.', city: 'Timișoara', country: 'RO' },
};

export function jsonld(name, lang, { faq, items }) {
  const page = PAGES[name], p = page[lang], url = ORIGIN + p.path;
  const person = {
    '@type': 'Person', '@id': PERSON, name: 'Albert Gabor', alternateName: 'Gabor Albert', url: ORIGIN + '/',
    description: T[lang].person, email: 'mailto:contact@alberyt.xyz',
    address: { '@type': 'PostalAddress', addressLocality: T[lang].city, addressCountry: T[lang].country },
    affiliation: { '@type': 'CollegeOrUniversity', name: 'West University of Timișoara', url: 'https://www.uvt.ro/' },
    worksFor: { '@type': 'Organization', name: 'Aviseco' },
    award: 'HackTM 2026, Product Innovation track (team)',
    knowsLanguage: ['ro', 'en'],
    knowsAbout: ['Artificial intelligence', 'Document search', 'Process automation', 'Data platforms', 'Model Context Protocol'],
    sameAs: ['https://www.linkedin.com/in/albert-gabor-5a763b36a/', 'https://github.com/Albert-4096',
      'https://blog.alberyt.xyz/', 'https://gallery.alberyt.xyz/'],
  };
  const site = { '@type': 'WebSite', '@id': SITE, url: ORIGIN + '/', name: 'alberyt.xyz', alternateName: 'Albert Gabor',
    inLanguage: ['en', 'ro'], publisher: { '@id': PERSON } };
  const web = {
    '@type': name === 'home' ? 'ProfilePage' : name === 'projects' ? 'CollectionPage' : 'WebPage',
    '@id': url + '#page', url, name: p.title, description: p.desc, inLanguage: lang, dateModified: MODIFIED,
    isPartOf: { '@id': SITE }, about: { '@id': PERSON },
    primaryImageOfPage: ORIGIN + '/assets/og.jpg',
  };
  const graph = [web, site, person];
  if (name === 'home') web.mainEntity = { '@id': PERSON };
  if (p.crumb) {
    web.breadcrumb = { '@id': url + '#crumbs' };
    graph.push({ '@type': 'BreadcrumbList', '@id': url + '#crumbs', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'alberyt.xyz', item: ORIGIN + PAGES.home[lang].path },
      { '@type': 'ListItem', position: 2, name: p.crumb, item: url },
    ] });
  }
  if (page.service) {
    web.mainEntity = { '@id': url + '#service' };
    graph.push({ '@type': 'Service', '@id': url + '#service', name: p.title.split(' · ')[0], description: p.desc, url,
      provider: { '@id': PERSON }, areaServed: { '@type': 'Country', name: lang === 'ro' ? 'România' : 'Romania' },
      availableChannel: { '@type': 'ServiceChannel', serviceUrl: 'https://cal.alberyt.xyz/albert/20min', availableLanguage: ['ro', 'en'] } });
  }
  if (items.length) {
    web.mainEntity = { '@id': url + '#list' };
    graph.push({ '@type': 'ItemList', '@id': url + '#list', numberOfItems: items.length, itemListElement: items.map((i, n) => ({
      '@type': 'ListItem', position: n + 1, item: { '@type': i.type, name: i.name, url: i.url, description: i.desc,
        [i.type === 'WebSite' ? 'creator' : 'author']: { '@id': PERSON } },
    })) });
  }
  if (faq.length) graph.push({ '@type': 'FAQPage', '@id': url + '#faq', url, inLanguage: lang, isPartOf: { '@id': url + '#page' },
    mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
  return { '@context': 'https://schema.org', '@graph': graph };
}
