/* Every page of the site: its source in pages/, its address, title and description in each language.
   Links in the sources use the names below: href="@projects", href="@home#work". */
export const ORIGIN = 'https://alberyt.xyz';
export const MODIFIED = '2027-01-02'; // sitemap lastmod and dateModified: change it with the content

export const PAGES = {
  home: {
    src: 'index.html',
    en: { path: '/', title: 'Albert Gabor, Timișoara · I build and run AI systems',
      desc: 'I take repetitive work with documents, data and processes and turn it into a system that runs every day. I build it, then keep it running. Based in Timișoara.' },
    ro: { path: '/ro/', title: 'Albert Gabor, Timișoara · Construiesc și operez sisteme AI',
      desc: 'Preiau munca repetitivă cu documente, date și procese și o transform într-un sistem care rulează zilnic. Îl construiesc, apoi îl operez. Timișoara.' },
  },
  documents: {
    src: 'documents.html', service: true,
    en: { path: '/document-search/', crumb: 'Document search', title: 'AI document search for companies · Albert Gabor',
      desc: 'Turn scanned and digital files into one archive your team can question in plain words. Every answer opens the exact page it came from. Timișoara, Romania.' },
    ro: { path: '/ro/cautare-documente/', crumb: 'Căutare în documente', title: 'Căutare AI în documentele firmei · Albert Gabor',
      desc: 'Dosare scanate și digitale într-o singură arhivă, pe care echipa o întreabă în cuvinte obișnuite. Fiecare răspuns deschide pagina exactă din care provine.' },
  },
  automation: {
    src: 'automation.html', service: true,
    en: { path: '/process-automation/', crumb: 'Process automation', title: 'Business process automation with AI · Albert Gabor',
      desc: 'Registrations, approvals, documents and reports that run on their own. Every run is logged, and the decisions that matter stay with a person. Timișoara.' },
    ro: { path: '/ro/automatizare-procese/', crumb: 'Automatizarea proceselor', title: 'Automatizarea proceselor cu AI pentru firme · Albert Gabor',
      desc: 'Înscrieri, aprobări, documente și rapoarte care rulează singure. Fiecare execuție este înregistrată, iar deciziile importante rămân la un om. Timișoara.' },
  },
  data: {
    src: 'data.html', service: true,
    en: { path: '/data-platforms/', crumb: 'Data platforms', title: 'Searchable data platforms for companies · Albert Gabor',
      desc: 'Companies, contracts, laws and your own records in one place you can search, rank and watch. Every answer keeps its source. Built: Firmat and legi.' },
    ro: { path: '/ro/platforme-de-date/', crumb: 'Platforme de date', title: 'Platforme de date pentru firme · Albert Gabor',
      desc: 'Firme, contracte, legi și propriile evidențe într-un singur loc, în care puteți căuta, compara și urmări. Fiecare răspuns își păstrează sursa.' },
  },
  projects: {
    src: 'projects.html', type: 'CollectionPage',
    en: { path: '/projects/', crumb: 'Projects', title: 'Projects: products and client work · Albert Gabor',
      desc: 'The products Albert Gabor runs and the work he does for companies: Firmat, legi, Clipă, EHDS-Service, a law-firm evidence engine and more.' },
    ro: { path: '/ro/proiecte/', crumb: 'Proiecte', title: 'Proiecte: produse și lucrări pentru clienți · Albert Gabor',
      desc: 'Produsele lui Albert Gabor și lucrările pentru companii: Firmat, legi, Clipă, EHDS-Service, un motor de documentare pentru avocați și altele.' },
  },
  lab: {
    src: 'lab.html', script: 'lab.js', type: 'CollectionPage',
    en: { path: '/lab/', crumb: 'Lab', title: 'Lab: free tools, games and guides · Albert Gabor',
      desc: 'Things Albert Gabor builds out of curiosity: orar, regex-extractor, Block Bloom, Cryptography Atlas, other free tools, games and guides, and open-source code.' },
    ro: { path: '/ro/laborator/', crumb: 'Laborator', title: 'Laborator: instrumente, jocuri și ghiduri · Albert Gabor',
      desc: 'Lucruri construite din curiozitate de Albert Gabor: orar, regex-extractor, Block Bloom, Cryptography Atlas, alte instrumente gratuite și cod open source.' },
  },
  writing: {
    src: 'writing.html', type: 'CollectionPage',
    en: { path: '/writing/', crumb: 'Writing', title: 'Writing on AI, security and servers · Albert Gabor',
      desc: 'Guides and stories by Albert Gabor: connecting AI assistants to Timișoara City Hall, winning HackTM, eID and mTLS, prompt injection and SSH tunnels.' },
    ro: { path: '/ro/articole/', crumb: 'Articole', title: 'Articole despre AI, securitate și servere · Albert Gabor',
      desc: 'Ghiduri și povești de Albert Gabor, în engleză: asistenți AI conectați la Primăria Timișoara, HackTM, cartea electronică de identitate și mTLS.' },
  },
  now: {
    src: 'now.html',
    en: { path: '/now/', crumb: 'Now', title: 'What I am working on now · Albert Gabor',
      desc: 'What Albert Gabor is building now: an evidence engine for a law firm, internal platforms at Aviseco, Clipă and Firmat. Open to 2–3 companies.' },
    ro: { path: '/ro/acum/', crumb: 'Acum', title: 'La ce lucrez acum · Albert Gabor',
      desc: 'Ce construiește Albert Gabor acum: un motor de documentare pentru o casă de avocatură, platforme interne la Aviseco, Clipă și Firmat.' },
  },
  about: {
    src: 'about.html', type: 'AboutPage',
    en: { path: '/about/', crumb: 'About', title: 'About Albert Gabor, AI developer in Timișoara',
      desc: 'Albert Gabor is an AI student at West University of Timișoara and a developer at Aviseco. He builds and runs AI systems for companies. HackTM 2026 winner.' },
    ro: { path: '/ro/despre/', crumb: 'Despre', title: 'Despre Albert Gabor, dezvoltator AI din Timișoara',
      desc: 'Albert Gabor este student la Inteligență Artificială la UVT și dezvoltator la Aviseco. Construiește și operează sisteme AI. Câștigător HackTM 2026.' },
  },
  privacy: {
    src: 'privacy.html',
    en: { path: '/privacy.html', crumb: 'Privacy', title: 'Privacy · alberyt.xyz',
      desc: 'How alberyt.xyz handles your data: no analytics unless you say yes, server logs for security, and nothing sold or shared.' },
    ro: { path: '/ro/privacy.html', crumb: 'Confidențialitate', title: 'Confidențialitate · alberyt.xyz',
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
    sameAs: ['https://www.linkedin.com/in/albert1024/', 'https://github.com/Albert-4096',
      'https://blog.alberyt.xyz/', 'https://gallery.alberyt.xyz/'],
  };
  const site = { '@type': 'WebSite', '@id': SITE, url: ORIGIN + '/', name: 'alberyt.xyz', alternateName: 'Albert Gabor',
    inLanguage: ['en', 'ro'], publisher: { '@id': PERSON } };
  const web = {
    '@type': name === 'home' ? 'ProfilePage' : page.type || 'WebPage',
    '@id': url + '#page', url, name: p.title, description: p.desc, inLanguage: lang, dateModified: MODIFIED,
    isPartOf: { '@id': SITE }, about: { '@id': PERSON },
    primaryImageOfPage: ORIGIN + '/assets/og.jpg?v=3',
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
