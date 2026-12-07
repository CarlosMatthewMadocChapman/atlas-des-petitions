// Pages HTML statiques de l'Atlas : une adresse réelle par pétition, constellation et thème.
//
// L'application est une page unique (navigation par #/…) : un moteur de recherche n'y voit qu'une
// adresse. Ces pages donnent à chaque pétition et à chaque sujet sa propre URL, lisible sans
// JavaScript, avec ses voisines, sa constellation et son lien vers la pétition officielle. L'application
// interactive reste la porte d'entrée complète (« Ouvrir dans l'Atlas »).
//
// Logique pure, sans dépendance : elle reçoit les données déjà chargées et renvoie du HTML.

import { CHECKED_ON as LOCAL_CHECKED_ON, CITIES, OTHER_ROUTES, TO_CHECK } from './local-petitions.mjs';
import { BUCKETS } from './overview.mjs';
import { MILESTONES } from './history-voies.mjs';

export const STATUS_LABEL = { ouverte: 'Ouverte', archivee: 'Archivée', classee: 'Classée', expiree: 'Expirée', seuil: 'Seuil atteint', retiree: 'Retirée', verification: 'Signatures en vérification', soumise: 'Soumise à la Commission', repondue: 'Réponse de la Commission', inconnu: 'Statut inconnu' };
export const RELATION_LABEL = {
  proche: 'Textes très proches',
  comparaison: 'Pistes de comparaison',
  complementaire: 'Propositions complémentaires',
  thematique: 'Même constellation',
};
const RELATION_ORDER = ['proche', 'comparaison', 'complementaire'];
const TYPE_BY_CODE = { p: 'proche', c: 'complementaire', o: 'comparaison', t: 'thematique' };

export const PAGE_SIZE = 100;
const MAX_TEXT = 900;
const MAX_NEIGHBORS = 6;
const TOP_SIGNED_PAGES = 100;

export const esc = (value) =>
  String(value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const squash = (text) => String(text ?? '').replace(/[\u200b\u200c\u200d\ufeff]/g, '').replace(/\s+/g, ' ').trim();

export function cut(text, max) {
  const clean = squash(text);
  if (clean.length <= max) return clean;
  const head = clean.slice(0, max).replace(/\s+\S*$/, '');
  return `${head.replace(/[\s,;:.]+$/, '')}…`;
}

const DATE = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
export const formatDate = (iso) => {
  if (!iso) return 'non renseignée';
  const d = new Date(String(iso).length === 10 ? `${iso}T00:00:00Z` : iso);
  return Number.isNaN(d.getTime()) ? 'non renseignée' : DATE.format(d);
};
const NUMBER = new Intl.NumberFormat('fr-FR');

/** Données prêtes à l'emploi à partir des fichiers JSON de l'Atlas. */
const LO = '<a href="https://www.etalab.gouv.fr/licence-ouverte-open-licence/" rel="noopener">Licence Ouverte 2.0</a>';
const CHAMBERS = {
  an: { id: 'an', name: 'Assemblée nationale', of: "de l'Assemblée nationale", with: "l'Assemblée nationale", dir: '',
    corpus: "Pétitions de l'Assemblée nationale", label: "Pétitions de l'Assemblée", site: "L'Atlas des pétitions", em: 'des pétitions', tail: '',
    publisher: 'data.gouv.fr', licence: LO, item: (p) => `Pétition n° ${p.id}` },
  senat: { id: 'senat', name: 'Sénat', of: 'du Sénat', with: 'le Sénat', dir: 'senat/',
    corpus: 'Pétitions du Sénat', label: 'Pétitions du Sénat', site: "L'Atlas des pétitions du Sénat", em: 'des pétitions', tail: ' du Sénat',
    publisher: 'data.gouv.fr', licence: LO, item: (p) => `Pétition n° ${p.id}` },
  europe: { id: 'europe', name: 'Initiative citoyenne européenne', of: "de l'Initiative citoyenne européenne",
    with: "la Commission européenne ni aucune institution de l'Union", dir: 'europe/',
    corpus: 'Initiatives citoyennes européennes', label: 'Initiatives européennes', site: "L'Atlas des initiatives européennes",
    em: 'des initiatives', tail: ' européennes', publisher: "le registre de l'Initiative citoyenne européenne",
    licence: '<a href="https://commission.europa.eu/legal-notice_fr" rel="noopener">CC BY 4.0</a> (contenus de la Commission)',
    item: (p) => (p.regnum ? `Initiative ${p.regnum}` : 'Initiative citoyenne européenne') },
};
/** Liens vers les autres espaces de l'Atlas, depuis la base de celui-ci. */
const otherSpaces = (ctx) => {
  const self = chamberOf(ctx.meta);
  const root = self.dir ? `${ctx.base}${'../'.repeat(self.dir.split('/').length - 1)}` : ctx.base;
  return Object.values(CHAMBERS).filter((c) => c.id !== self.id)
    .map((c) => `<a href="${esc(new URL(c.dir, `https://x${root}`).pathname)}">${esc(c.label)}</a>`).join('');
};
export const chamberOf = (meta) => CHAMBERS[meta?.chamber?.id] ?? CHAMBERS.an;

export function buildContext({ catalog, relations, dossiers, taxonomy, meta, details, origin, base, wave = Infinity, extra = null }) {
  const petitions = catalog.rows.map((r) => ({
    id: r[0], title: r[1], excerpt: r[2], published: r[3], votes: r[4], status: r[5],
    commission: r[6] >= 0 ? catalog.commissions[r[6]] : null, legislature: r[7], themes: r[8], dossier: r[9], readOn: r[10] || null,
  }));
  const byId = new Map(petitions.map((p) => [p.id, p]));
  const adjacency = new Map();
  const push = (id, entry) => (adjacency.has(id) ? adjacency.get(id).push(entry) : adjacency.set(id, [entry]));
  const rank = { proche: 0, comparaison: 1, complementaire: 2, thematique: 3 };
  const edges = relations.edges.map(([a, b, code, score, terms, cues]) => ({ a, b, type: TYPE_BY_CODE[code] ?? relations.types[code], score: score / 1000, terms, cues }));
  for (const e of edges) {
    push(e.a, { id: e.b, ...e });
    push(e.b, { id: e.a, ...e });
  }
  for (const list of adjacency.values()) list.sort((x, y) => rank[x.type] - rank[y.type] || y.score - x.score);
  const themeById = new Map(taxonomy.map((t) => [t.id, t]));
  const dossierById = new Map(dossiers.map((d) => [d.id, d]));
  const base_ = base.endsWith('/') ? base : `${base}/`;
  const ctx = { petitions, byId, adjacency, dossiers, dossierById, taxonomy, themeById, meta, details, origin, base: base_, edges, published: new Set(), extra };
  ctx.published = publishedSet(ctx, wave);
  return ctx;
}

/**
 * Ordre de publication des fiches statiques : d'abord les pétitions des plus grandes constellations
 * (les plus centrales en premier), puis les autres, de la plus soutenue à la moins soutenue.
 * Les fiches trop pauvres pour mériter une adresse (texte très court, aucune voisine) sont écartées.
 */
export function priorityOrder(ctx) {
  const seen = new Set();
  const order = [];
  const add = (id) => {
    if (!seen.has(id) && ctx.byId.has(id)) {
      seen.add(id);
      order.push(id);
    }
  };
  // Les plus signées ont toujours leur page, avant les grandes constellations.
  [...ctx.petitions].sort((a, b) => (b.votes ?? -1) - (a.votes ?? -1) || Number(a.id) - Number(b.id)).slice(0, TOP_SIGNED_PAGES).forEach((p) => add(p.id));
  for (const d of [...ctx.dossiers].sort((a, b) => b.size - a.size || a.id.localeCompare(b.id))) d.members.forEach(add);
  [...ctx.petitions].sort((a, b) => (b.votes ?? -1) - (a.votes ?? -1) || Number(a.id) - Number(b.id)).forEach((p) => add(p.id));
  return order;
}

function publishedSet(ctx, wave) {
  const set = new Set();
  for (const id of priorityOrder(ctx)) {
    if (set.size >= wave) break;
    if (!isThin(ctx, ctx.byId.get(id))) set.add(id);
  }
  return set;
}

/** Adresse d'une pétition : sa fiche statique si elle existe, sinon l'application interactive. */
export const petitionHref = (ctx, id) => (ctx.published.has(id) ? urls.petition(ctx, id) : urls.app(ctx, `/petition/${id}`));

export const urls = {
  petition: (ctx, id) => `${ctx.base}p/${id}/`,
  constellation: (ctx, id) => `${ctx.base}c/${id}/`,
  theme: (ctx, id, page = 1) => (page > 1 ? `${ctx.base}t/${id}/${page}/` : `${ctx.base}t/${id}/`),
  app: (ctx, hash = '') => `${ctx.base}${hash ? `#${hash}` : ''}`,
  audit: (ctx) => `${ctx.base}audit/`,
  recovered: (ctx) => `${ctx.base}donnees-retrouvees/`,
  local: (ctx) => `${ctx.base}villes/`,
  overview: (ctx) => `${ctx.base}ensemble/`,
  history: (ctx) => `${ctx.base}histoire/`,
};

/** Regroupe les textes très proches d'une constellation (même logique que src/lib/condense.ts). */
export function demandGroups(ctx, dossier) {
  const parent = new Map(dossier.members.map((m) => [m, m]));
  const find = (x) => {
    let root = x;
    while (parent.get(root) !== root) root = parent.get(root);
    parent.set(x, root);
    return root;
  };
  for (const id of dossier.members) {
    for (const n of ctx.adjacency.get(id) ?? []) if (n.type === 'proche' && parent.has(n.id)) parent.set(find(id), find(n.id));
  }
  const byRoot = new Map();
  for (const id of dossier.members) {
    const root = find(id);
    byRoot.set(root, [...(byRoot.get(root) ?? []), id]);
  }
  return [...byRoot.values()]
    .map((members) => ({ rep: members[0], members }))
    .sort((a, b) => b.members.length - a.members.length || dossier.members.indexOf(a.rep) - dossier.members.indexOf(b.rep));
}

const wordmark = (ctx) => `<a href="${esc(ctx.base)}" class="wordmark" aria-label="L'Atlas des pétitions — accueil"><svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true"><g stroke="currentColor" stroke-width="1.3" fill="none"><path d="M6 24 L15 9 L27 14 L21 27 Z"/><path d="M15 9 L21 27"/></g><circle cx="6" cy="24" r="2.6" fill="currentColor"/><circle cx="15" cy="9" r="2.6" fill="#c0361a"/><circle cx="27" cy="14" r="2.6" fill="currentColor"/><circle cx="21" cy="27" r="2.6" fill="currentColor"/></svg><span>L'Atlas <em>${chamberOf(ctx.meta).em}</em>${chamberOf(ctx.meta).tail}</span></a>`;

function shell(ctx, { title, description, path, robots = 'index,follow', body, jsonLd, depth }) {
  const canonical = `${ctx.origin}${path}`;
  const image = `${ctx.origin}${ctx.base}partage-atlas.jpg`;
  const alt = 'Constellation de pétitions reliées entre elles, à côté du titre « Des milliers de propositions citoyennes, enfin reliées ».';
  const css = `${'../'.repeat(depth)}static.css`;
  const fullTitle = `${title} · ${chamberOf(ctx.meta).site}`;
  const ld = jsonLd ? `\n    <script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>` : '';
  const m = ctx.meta;
  return `<!doctype html>
<html lang="fr" data-ciel="nuit">
  <head>
    <meta charset="UTF-8" />
    <script>try{if(localStorage.getItem('atlas-theme')==='clair')document.documentElement.removeAttribute('data-ciel')}catch(e){}</script>
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${esc(fullTitle)}</title>
    <meta name="description" content="${esc(description)}" />
    <meta name="robots" content="${robots}" />
    <meta name="theme-color" content="#f6f1e6" />
    <link rel="canonical" href="${esc(canonical)}" />
    <link rel="icon" type="image/svg+xml" href="${'../'.repeat(depth)}favicon.svg" />
    <link rel="stylesheet" href="${css}" />
    <meta property="og:type" content="website" />
    <meta property="og:locale" content="fr_FR" />
    <meta property="og:site_name" content="Radio du Futur" />
    <meta property="og:url" content="${esc(canonical)}" />
    <meta property="og:title" content="${esc(fullTitle)}" />
    <meta property="og:description" content="${esc(description)}" />
    <meta property="og:image" content="${esc(image)}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${esc(alt)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${esc(fullTitle)}" />
    <meta name="twitter:description" content="${esc(description)}" />
    <meta name="twitter:image" content="${esc(image)}" />
    <meta name="twitter:image:alt" content="${esc(alt)}" />${ld}
  </head>
  <body>
    <header class="header"><div class="container header__bar"><div class="header__identity">${wordmark(ctx)}<a class="header__origin" href="https://radiodufutur.com/">Un projet de Radio du Futur ↗</a><button type="button" class="theme-toggle" aria-label="Changer entre le mode nuit et le mode clair" onclick="var r=document.documentElement,n=r.hasAttribute('data-ciel');n?r.removeAttribute('data-ciel'):r.setAttribute('data-ciel','nuit');try{localStorage.setItem('atlas-theme',n?'clair':'nuit')}catch(e){}"><span class="theme-toggle__clair">Mode clair</span><span class="theme-toggle__nuit">Mode nuit</span></button></div><nav class="nav" aria-label="Navigation"><a href="/atlas/connect/">Atlas Connect</a><a href="${esc(ctx.base)}">Ouvrir l'Atlas interactif</a><a href="${esc(urls.app(ctx, '/ecrire'))}">Votre idée</a><a href="${esc(urls.app(ctx, '/methode'))}">Méthode et données</a><a href="${esc(chamberOf(m).id === 'an' ? urls.overview(ctx) : `${ctx.base.replace(/[^/]+\/$/, '')}ensemble/`)}">Vue d’ensemble</a>${chamberOf(m).id === 'an' ? `<a href="${esc(urls.recovered(ctx))}">Pétitions retrouvées</a><a href="${esc(urls.local(ctx))}">Pétitions locales</a>` : ''}${otherSpaces(ctx)}</nav></div></header>
    <main class="main">
${body}
    </main>
    <footer class="footer"><div class="container"><p>Expérimentation indépendante, <strong>sans affiliation institutionnelle</strong> avec ${chamberOf(m).with}. On ne peut pas signer ici : chaque fiche renvoie vers la pétition officielle.</p><p>Créé par <strong>Carlos Chapman</strong> pour <a href="https://radiodufutur.com/">Radio du Futur</a>. <a href="https://radiodufutur.com/projets/">Explorer les projets</a> · <a href="https://radiodufutur.com/participer/">Participer</a>${chamberOf(m).id === 'an' ? ' · <a href="https://suiteadonner.nucom.fr/">Suite à donner — suivi indépendant des pétitions</a>' : ''}.</p><p class="muted">Données : ${chamberOf(m).corpus}, via <a href="${esc(m.dataset_page)}" rel="noopener">${chamberOf(m).publisher}</a>, ${chamberOf(m).licence} · ${chamberOf(m).id === 'europe' ? 'registre lu le' : 'fichier du'} ${esc(formatDate(m.source.file_date ?? m.source.resource_last_modified))} · ${NUMBER.format(m.counts.petitions)} pétitions au catalogue${m.recovered?.count ? ` (dont ${NUMBER.format(m.recovered.count)} vérifiées le ${esc(formatDate(m.recovered.read_on))} sur le site officiel)` : ''}.${chamberOf(m).id === 'an' ? ` <a href="${esc(urls.recovered(ctx))}">Comprendre le rattrapage</a> et les dates des soutiens.` : ''}</p></div></footer>
  </body>
</html>
`;
}

const officialUrl = (ctx, p) => ctx.meta.url_exceptions?.[p.id] || `${ctx.meta.official_site}/i-${p.id}`;

function themeLinks(ctx, ids) {
  return ids
    .map((id) => ctx.themeById.get(id))
    .filter(Boolean)
    .map((t) => `<a class="chip chip--link" href="${esc(urls.theme(ctx, t.id))}"><span class="dot" style="background:${esc(t.color)}" aria-hidden="true"></span>${esc(t.label)}</a>`)
    .join(' ');
}

function crumbs(ctx, items) {
  return `<nav class="crumbs" aria-label="Fil d'Ariane"><a href="${esc(ctx.base)}">Atlas</a>${items.map((i) => `<span aria-hidden="true">/</span>${i.href ? `<a href="${esc(i.href)}">${esc(i.label)}</a>` : `<span>${esc(i.label)}</span>`}`).join('')}</nav>`;
}

function breadcrumbLd(ctx, items) {
  const all = [{ label: chamberOf(ctx.meta).site, href: ctx.base }, ...items];
  return {
    '@type': 'BreadcrumbList',
    itemListElement: all.map((item, index) => ({
      '@type': 'ListItem', position: index + 1, name: item.label, ...(item.href ? { item: `${ctx.origin}${item.href}` } : {}),
    })),
  };
}

export function isThin(ctx, petition) {
  const detail = ctx.details(petition.id);
  const length = squash(detail?.d ?? petition.excerpt).length;
  return length < 80 && (ctx.adjacency.get(petition.id) ?? []).filter((n) => n.type !== 'thematique').length === 0;
}

export function renderPetition(ctx, p) {
  const detail = ctx.details(p.id);
  const text = cut(detail?.d ?? p.excerpt, MAX_TEXT);
  const dossier = p.dossier ? ctx.dossierById.get(p.dossier) : null;
  const theme = ctx.themeById.get(p.themes[0]);
  const trail = [
    ...(theme ? [{ label: theme.label, href: urls.theme(ctx, theme.id) }] : []),
    ...(dossier ? [{ label: dossier.terms.slice(0, 2).join(' · '), href: urls.constellation(ctx, dossier.id) }] : []),
    { label: chamberOf(ctx.meta).item({ ...p, regnum: ctx.extra?.[p.id]?.regnum }) },
  ];
  const path = urls.petition(ctx, p.id);
  const neighbors = (ctx.adjacency.get(p.id) ?? []).filter((n) => n.type !== 'thematique');
  const groups = RELATION_ORDER.map((type) => ({ type, items: neighbors.filter((n) => n.type === type).slice(0, MAX_NEIGHBORS) })).filter((g) => g.items.length);

  const neighborHtml = groups.length
    ? groups.map((g) => `<div class="neighbors"><h3>${esc(RELATION_LABEL[g.type])}</h3><ul class="plain-list">${g.items.map((n) => {
        const other = ctx.byId.get(n.id);
        if (!other) return '';
        const terms = n.terms?.length ? ` <span class="muted">— mots en commun : ${esc(n.terms.slice(0, 4).join(', '))}</span>` : '';
        return `<li><a href="${esc(petitionHref(ctx, other.id))}">${esc(other.title)}</a>${terms}</li>`;
      }).join('')}</ul></div>`).join('')
    : `<p class="muted">Aucune pétition suffisamment proche n'a été trouvée par le moteur. Cela ne signifie pas que le sujet est isolé : le moteur reste prudent.</p>`;

  const description = cut(`${p.title}. ${detail?.d ?? p.excerpt}`, 155);
  const body = `      <article class="container page petition">
        ${crumbs(ctx, trail)}
        <header class="petition__head">
          <p class="eyebrow num">${esc(chamberOf(ctx.meta).item({ ...p, regnum: ctx.extra?.[p.id]?.regnum }))}</p>
          <h1>${esc(p.title)}</h1>
          <div class="petition__cta">
            <a class="btn btn--primary" href="${esc(officialUrl(ctx, p))}" target="_blank" rel="noopener noreferrer">${chamberOf(ctx.meta).id === 'europe' ? "Voir l'initiative" : 'Voir la pétition'} sur le site officiel ↗</a>
            <a class="btn btn--ghost" href="${esc(urls.app(ctx, `/petition/${p.id}`))}">Explorer dans l'Atlas interactif</a>
          </div>
          <p class="petition__warning">L'Atlas est un site indépendant : <strong>on ne peut pas y signer</strong>. La signature se fait uniquement sur le site officiel ${chamberOf(ctx.meta).of}.</p>
          ${chamberOf(ctx.meta).id !== 'an' ? '' : `<p class="source-note">Pour consulter les éventuelles suites parlementaires, <a href="https://suiteadonner.nucom.fr/petition/${encodeURIComponent(p.id)}" target="_blank" rel="noopener noreferrer">retrouver cette pétition sur « Suite à donner »</a> (observatoire indépendant).</p>`}
        </header>
        <div class="petition__layout">
          <div class="petition__main">
            <section aria-labelledby="faits"><h2 id="faits" class="section-title">Les faits du jeu de données</h2>
              <dl class="facts">
                <div><dt>Statut</dt><dd><span class="badge badge--${esc(p.status)}">${esc(STATUS_LABEL[p.status] ?? p.status)}</span></dd></div>
                <div><dt>Mise en ligne</dt><dd>${esc(formatDate(p.published))}</dd></div>
                <div><dt>Soutiens</dt><dd><span class="num">${p.votes === null ? 'non renseigné' : NUMBER.format(p.votes)}</span> <span class="muted">${p.readOn ? `lu sur le site officiel le ${esc(formatDate(p.readOn))}, cette pétition manque au fichier public ; ` : ''}au ${esc(formatDate(ctx.meta.source.file_date ?? ctx.meta.source.resource_last_modified))} — pas un compteur en direct</span></dd></div>
                <div><dt>Commission</dt><dd>${esc(p.commission ?? 'non renseignée')}</dd></div>
              </dl>
            </section>
            <section aria-labelledby="texte"><h2 id="texte" class="section-title">Texte de la pétition</h2>
              <p class="source-note">Début de la description publiée dans le jeu de données, sans modification. Elle peut être plus courte que le texte intégral, disponible sur le site officiel.</p>
              <div class="prose" lang="fr"><p>${esc(text)}</p></div>
            </section>
            <section aria-labelledby="voisines"><h2 id="voisines" class="section-title">Pétitions proches</h2>
              ${groups.length ? `<p class="source-note">Rapprochements calculés par le moteur (${esc(ctx.meta.algorithm.version)}). Deux pétitions proches peuvent défendre des demandes différentes ; leurs soutiens ne s'additionnent pas.</p>` : ''}
              ${neighborHtml}
            </section>
          </div>
          <aside class="petition__side" aria-label="Contexte">
            ${p.themes.length ? `<section><h2 class="section-title">Familles thématiques</h2><p class="muted">Catégorisation automatique, non officielle.</p><div class="row__themes">${themeLinks(ctx, p.themes)}</div></section>` : ''}
            ${dossier ? `<section><h2 class="section-title">Sa constellation</h2><p><strong>${esc(dossier.terms.slice(0, 3).join(' · '))}</strong> <span class="muted">— ${dossier.size} pétitions regroupées automatiquement.</span></p><p><a class="btn btn--ghost" href="${esc(urls.constellation(ctx, dossier.id))}">Voir la constellation</a></p></section>` : ''}
          </aside>
        </div>
      </article>`;
  return shell(ctx, {
    title: cut(p.title, 70), description, path, depth: 2, body,
    jsonLd: {
      '@context': 'https://schema.org', '@type': 'WebPage', name: p.title, description, url: `${ctx.origin}${path}`, inLanguage: 'fr',
      isPartOf: { '@type': 'WebSite', name: "L'Atlas des pétitions", url: `${ctx.origin}${ctx.base}` },
      ...(p.published ? { datePublished: p.published } : {}),
      breadcrumb: breadcrumbLd(ctx, trail.map((t, i) => (i === trail.length - 1 ? { label: t.label } : t))),
    },
  });
}

export function renderConstellation(ctx, d) {
  const groups = demandGroups(ctx, d);
  const theme = ctx.themeById.get(d.themes[0]);
  const label = d.terms.slice(0, 3).join(' · ') || d.label;
  const path = urls.constellation(ctx, d.id);
  const trail = [...(theme ? [{ label: theme.label, href: urls.theme(ctx, theme.id) }] : []), { label }];
  const demandItems = groups.map((g) => {
    const rep = ctx.byId.get(g.rep);
    if (!rep) return '';
    const more = g.members.length > 1
      ? `<span class="muted num"> — ×${g.members.length} textes très proches</span><ul class="plain-list">${g.members.slice(1, 6).map((m) => `<li><a href="${esc(petitionHref(ctx, m))}">${esc(ctx.byId.get(m)?.title ?? m)}</a></li>`).join('')}</ul>`
      : '';
    return `<li><a href="${esc(petitionHref(ctx, rep.id))}">${esc(rep.title)}</a>${more}</li>`;
  }).join('');
  const description = cut(`${d.size} pétitions ${chamberOf(ctx.meta).of} sur le même sujet (${d.terms.slice(0, 4).join(', ')}), regroupées en ${groups.length} demande${groups.length > 1 ? 's' : ''} distincte${groups.length > 1 ? 's' : ''}.`, 155);
  const body = `      <div class="container page">
        ${crumbs(ctx, trail)}
        <header class="page-head">
          <p class="eyebrow">Constellation automatique · ${esc(d.years[0] === d.years[1] ? d.years[0] : `${d.years[0]}–${d.years[1]}`)}</p>
          <h1>${esc(label)}</h1>
          <p class="lede">${d.size} pétitions regroupées parce que leurs textes se ressemblent. Elles ne défendent pas forcément la même position, et leurs soutiens ne s'additionnent pas.</p>
          <p class="petition__cta"><a class="btn btn--primary" href="${esc(urls.app(ctx, `/constellations/${d.id}`))}">Explorer la carte interactive</a></p>
        </header>
        <section class="synthesis" aria-labelledby="synthese"><h2 id="synthese" class="section-title">L'essentiel en trente secondes</h2>
          <div class="synthesis__grid">
            <div><h3 class="synthesis__label">Ce qu'elles ont en commun</h3><p class="synthesis__terms">${d.terms.map((t) => `<span class="chip">${esc(t)}</span>`).join('')}</p><p class="muted">Mots les plus caractéristiques, calculés automatiquement.</p></div>
            <div><h3 class="synthesis__label">Ce qui les distingue : ${groups.length} demande${groups.length > 1 ? 's' : ''}</h3><ol class="synthesis__demands">${demandItems}</ol></div>
          </div>
        </section>
        ${d.themes.length ? `<p class="row__themes">${themeLinks(ctx, d.themes)}</p>` : ''}
      </div>`;
  return shell(ctx, {
    title: `Constellation ${label}`, description, path, depth: 2, body,
    jsonLd: { '@context': 'https://schema.org', '@type': 'CollectionPage', name: `Constellation ${label}`, description, url: `${ctx.origin}${path}`, inLanguage: 'fr', breadcrumb: breadcrumbLd(ctx, trail.map((t, i) => (i === trail.length - 1 ? { label: t.label } : t))) },
  });
}

export function themePages(ctx, theme) {
  // Famille principale seulement : la catégorisation est automatique, mieux vaut une liste courte et juste.
  const members = ctx.petitions.filter((p) => p.themes[0] === theme.id);
  members.sort((a, b) => (b.published ?? '').localeCompare(a.published ?? '') || Number(b.id) - Number(a.id));
  const pages = Math.max(1, Math.ceil(members.length / PAGE_SIZE));
  const dossiers = ctx.dossiers.filter((d) => d.themes[0] === theme.id).sort((a, b) => b.size - a.size).slice(0, 30);
  const out = [];
  for (let page = 1; page <= pages; page++) {
    const slice = members.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
    const path = urls.theme(ctx, theme.id, page);
    const trail = [{ label: theme.label }];
    const nav = pages > 1
      ? `<nav class="pagination" aria-label="Pagination"><span>Page ${page} sur ${pages}</span>${page > 1 ? `<a class="btn btn--ghost" href="${esc(urls.theme(ctx, theme.id, page - 1))}">Précédente</a>` : ''}${page < pages ? `<a class="btn btn--ghost" href="${esc(urls.theme(ctx, theme.id, page + 1))}">Suivante</a>` : ''}</nav>`
      : '';
    const description = cut(`${members.length} pétitions ${chamberOf(ctx.meta).of} classées d'abord dans « ${theme.label} » : constellations, textes proches, liens vers les pétitions officielles.`, 155);
    const body = `      <div class="container page">
        ${crumbs(ctx, trail)}
        <header class="page-head">
          <p class="eyebrow">Famille thématique (automatique, non officielle)</p>
          <h1>${esc(theme.label)}</h1>
          <p><a class="btn btn--ghost" href="/atlas/connect/?sources=${chamberOf(ctx.meta).id}&amp;theme=${encodeURIComponent(theme.id)}&amp;tri=recent&amp;primary=1">Partager ou intégrer cette sélection</a></p>
          <p class="lede">${NUMBER.format(members.length)} pétitions classées d'abord dans cette famille. Le classement est automatique : une pétition peut relever de plusieurs sujets, et le moteur peut se tromper.</p>
        </header>
        ${page === 1 && dossiers.length ? `<section aria-labelledby="constellations"><h2 id="constellations" class="section-title">Constellations</h2><ul class="plain-list">${dossiers.map((d) => `<li><a href="${esc(urls.constellation(ctx, d.id))}">${esc(d.terms.slice(0, 3).join(' · '))}</a> <span class="muted num">— ${d.size} pétitions</span></li>`).join('')}</ul></section>` : ''}
        <section aria-labelledby="liste"><h2 id="liste" class="section-title">Les pétitions</h2>
          <ul class="plain-list">${slice.map((p) => `<li><a href="${esc(petitionHref(ctx, p.id))}">${esc(p.title)}</a> <span class="muted num">— n° ${esc(p.id)}</span></li>`).join('')}</ul>
          ${nav}
        </section>
      </div>`;
    out.push({ path, html: shell(ctx, { title: `${theme.label}${page > 1 ? ` (page ${page})` : ''}`, description, path, depth: page > 1 ? 3 : 2, body }) });
  }
  return out;
}

/** Liens explorables ajoutés à l'index de l'application : sans eux, aucun lien ne mène aux pages statiques. */
export function crawlableIndex(ctx) {
  const themes = [...ctx.taxonomy].sort((a, b) => a.label.localeCompare(b.label, 'fr'));
  return `<nav aria-label="Explorer par thème" style="font-family: Georgia, serif; padding: 2rem; max-width: 60rem"><h1>L'Atlas des pétitions</h1><p>${NUMBER.format(ctx.petitions.length)} pétitions ${chamberOf(ctx.meta).of}, reliées par ce que disent leurs textes. Expérimentation indépendante.</p><ul>${themes.map((t) => `<li><a href="${esc(urls.theme(ctx, t.id))}">${esc(t.label)}</a></li>`).join('')}</ul></nav>`;
}

const auditInline = (text) => esc(text).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
const auditCells = (line) => line.trim().replace(/^\||\|$/g, '').split('|').map((cell) => cell.trim());

/** Le sous-ensemble de Markdown que produit pipeline/ pour le rapport d'audit : titres, citations, listes, tableaux, paragraphes. */
export function auditMarkdownToHtml(markdown) {
  const lines = String(markdown).split(/\r?\n/);
  const html = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) continue;
    const heading = /^(#{1,4})\s+(.*)$/.exec(line);
    if (heading) {
      // Le titre de premier niveau est déjà celui de la page.
      const level = heading[1].length;
      if (level > 1) html.push(`<h${level}>${auditInline(heading[2])}</h${level}>`);
    } else if (line.startsWith('|')) {
      const rows = [];
      while (lines[i]?.startsWith('|')) rows.push(auditCells(lines[i++]));
      i--;
      const [head, , ...body] = rows;
      html.push(`<div class="audit__table"><table><thead><tr>${head.map((c) => `<th scope="col">${auditInline(c)}</th>`).join('')}</tr></thead><tbody>${body.map((r) => `<tr>${r.map((c) => `<td>${auditInline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
    } else if (line.startsWith('- ')) {
      const items = [];
      while (lines[i]?.startsWith('- ')) items.push(lines[i++].slice(2));
      i--;
      html.push(`<ul>${items.map((item) => `<li>${auditInline(item)}</li>`).join('')}</ul>`);
    } else if (line.startsWith('> ')) {
      html.push(`<p class="muted">${auditInline(line.slice(2))}</p>`);
    } else {
      html.push(`<p>${auditInline(line)}</p>`);
    }
  }
  return html.join('\n');
}

/** Le rapport d'audit, publié avec le site et reconstruit à chaque mise à jour des données. */
export function renderAudit(ctx, markdown) {
  const path = urls.audit(ctx);
  const description = `Ce que contient réellement le fichier des pétitions ${chamberOf(ctx.meta).of} : volumes, statuts, soutiens, champs absents, doublons et limites.`;
  const body = `      <div class="container page">
        ${crumbs(ctx, [{ label: "Rapport d'audit" }])}
        <header class="page-head">
          <p class="eyebrow">Méthode et données</p>
          <h1>Rapport d'audit du catalogue</h1>
          <p class="lede">Généré automatiquement à chaque mise à jour. Il dit ce que le fichier contient, ce qui y manque et ce que le moteur n'a pas pu vérifier.</p>
        </header>
        <div class="prose audit">
${auditMarkdownToHtml(markdown)}
        </div>
      </div>`;
  return shell(ctx, {
    title: "Rapport d'audit du catalogue", description, path, depth: 1, body,
    jsonLd: { '@context': 'https://schema.org', '@type': 'WebPage', name: "Rapport d'audit du catalogue", description, url: `${ctx.origin}${path}`, inLanguage: 'fr' },
  });
}


/** Récit daté du rattrapage, plus décompte courant issu des métadonnées versionnées. */
/** L'histoire des trois voies (scripts/history-voies.mjs) : d'où elles viennent, ce qu'il est advenu des pétitions au-delà du seuil. */
const STATUS_PLAIN = { ouverte: 'ouverte', archivee: 'archivée', classee: 'classée par la commission', expiree: 'expirée', seuil: 'seuil atteint', repondue: 'réponse de la Commission' };

function timelineSvg() {
  const W = 640, H = 150, x0 = 24, x1 = W - 24;
  const t = (iso) => { const d = new Date(`${iso}T00:00:00Z`); return d.getUTCFullYear() + d.getUTCMonth() / 12; };
  const from = 2012, to = 2027;
  const x = (iso) => x0 + ((t(iso) - from) / (to - from)) * (x1 - x0);
  const lanes = { europe: 34, senat: 74, an: 114 };
  const names = { europe: 'Europe', senat: 'Sénat', an: 'Assemblée' };
  const ticks = [2012, 2014, 2016, 2018, 2020, 2022, 2024, 2026].map((y) => `<text x="${x(`${y}-01-01`).toFixed(1)}" y="${H - 4}" text-anchor="middle" class="ov-tick">${y}</text>`).join('');
  const rails = Object.entries(lanes).map(([door, y]) => {
    const first = MILESTONES.filter((m) => m.door === door).map((m) => m.date).sort()[0];
    return `<text x="${x0}" y="${y - 10}" class="hv-lane">${names[door]}</text><line x1="${x(first).toFixed(1)}" x2="${x1}" y1="${y}" y2="${y}" class="hv-rail"/>`;
  }).join('');
  const dots = MILESTONES.map((m) => `<circle cx="${x(m.date).toFixed(1)}" cy="${lanes[m.door]}" r="5" class="hv-dot"><title>${esc(formatDate(m.date))} : ${esc(m.label)}</title></circle>`).join('');
  return `<figure class="ov-figure"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Frise : ouverture de chaque voie de pétition">${rails}${dots}${ticks}</svg><figcaption>Chaque trait commence à l’ouverture de la voie en ligne ; les points marquent les repères ci-dessous.</figcaption></figure>`;
}

export function renderHistory(ctx, h) {
  const path = urls.history(ctx);
  const title = 'L’histoire des trois voies';
  const description = 'D’où viennent les pétitions de l’Assemblée nationale, du Sénat et l’Initiative citoyenne européenne, ce qu’elles promettent, et ce qu’il est advenu de celles qui ont franchi leur seuil.';
  const base = ctx.base;
  const milestones = MILESTONES.map((m) => `<li><strong>${esc(formatDate(m.date))}</strong> : ${esc(m.label)}. <a href="${esc(m.source)}" target="_blank" rel="noopener noreferrer">Source</a></li>`).join('');
  const an500 = h.an.filter((p) => p.votes >= 500_000);
  const anRows = h.an.map((p) => `<tr><td><a href="${esc(`${base}#/petition/${encodeURIComponent(p.id)}`)}">${esc(cut(p.title, 90))}</a></td><td class="num">${NUMBER.format(p.votes)}</td><td>${esc(formatDate(p.published))}</td><td>${esc(STATUS_PLAIN[p.status] ?? p.status)}${p.decision ? `<br><span class="muted">${esc(cut(p.decision, 220))}</span>` : ''}</td></tr>`).join('');
  const seRows = h.senat.map((p) => `<li><a href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">${esc(p.title)}</a> <span class="muted num">${p.votes === null ? '' : `${NUMBER.format(p.votes)} signatures`}</span></li>`).join('');
  const euRows = h.europe.map((p) => `<tr><td><a href="${esc(`${base}europe/#/petition/${encodeURIComponent(p.id)}`)}">${esc(cut(p.title, 90))}</a></td><td class="num">${NUMBER.format(p.votes)}</td><td class="num">${p.countries || ''}</td><td>${p.answerDate ? esc(formatDate(p.answerDate)) : ''}${p.answerUrl ? ` · <a href="${esc(p.answerUrl)}" target="_blank" rel="noopener noreferrer">la réponse</a>` : ''}</td></tr>`).join('');
  const body = `<div class="container page method history">
    ${crumbs(ctx, [{ label: 'L’histoire des trois voies' }])}
    <header class="page-head">
      <p class="eyebrow">Histoire et mode d’emploi</p>
      <h1>L’histoire des trois voies</h1>
      <p class="lede">Le droit de pétition existe en France depuis la Révolution ; sa forme en ligne n’a que quelques années. Voici d’où viennent les trois voies que réunit l’Atlas, ce que chacune promet, et ce qu’il est réellement advenu des pétitions qui ont franchi leur seuil.</p>
    </header>
    <div class="prose">
      ${timelineSvg()}
      <ul class="ov-list">${milestones}</ul>

      <section>
        <h2>Assemblée nationale : être lue, parfois débattue</h2>
        <p>Le droit de pétition aux assemblées est fixé par l’ordonnance du 17 novembre 1958 et les articles 147 à 151 du Règlement de l’Assemblée (<a href="https://petitions.assemblee-nationale.fr/pages/definition_petition" target="_blank" rel="noopener noreferrer">source</a>). Depuis la réforme de 2019, il s’exerce en ligne. Chaque pétition est renvoyée à une commission, qui peut la classer ou l’examiner. À 100 000 signatures, elle est mise en ligne sur le site de l’Assemblée ; au-delà de 500 000, venues d’au moins 30 départements ou collectivités d’outre-mer, un débat en séance publique devient possible (<a href="https://petitions.assemblee-nationale.fr/pages/parcours_petition" target="_blank" rel="noopener noreferrer">parcours d’une pétition</a>).</p>
        <p><strong>${NUMBER.format(h.an.length)} pétitions</strong> ont dépassé 100 000 signatures dans le fichier ouvert, dont <strong>${NUMBER.format(an500.length)}</strong> au-delà de 500 000. Leur statut et la décision publiée, telles que les donne le fichier :</p>
        <div style="overflow-x:auto"><table class="ov-themes"><thead><tr><th scope="col">Pétition</th><th scope="col">Signatures</th><th scope="col">Déposée le</th><th scope="col">Statut et décision publiée</th></tr></thead><tbody>${anRows}</tbody></table></div>
      </section>

      <section>
        <h2>Sénat : examinée par la Conférence des présidents</h2>
        <p>Une pétition qui réunit 100 000 signatures en six mois est examinée par la Conférence des présidents, qui peut aussi se saisir d’une pétition moins signée « présentant un intérêt particulier » (<a href="https://petitions.senat.fr/pages/suites" target="_blank" rel="noopener noreferrer">source</a>).</p>
        <p>Le Sénat a décidé de donner suite à <strong>${NUMBER.format(h.senat.length)} pétitions</strong>, dont certaines restées sous le seuil. Chaque fiche officielle détaille la suite donnée :</p>
        <ul>${seRows}</ul>
      </section>

      <section>
        <h2>Europe : une réponse publique de la Commission</h2>
        <p>Une initiative citoyenne européenne est portée par un comité d’au moins sept citoyens de sept pays. Si elle réunit un million de signatures en douze mois, avec un minimum atteint dans au moins sept pays, la Commission européenne doit y répondre publiquement (<a href="https://citizens-initiative.europa.eu/how-it-works_fr" target="_blank" rel="noopener noreferrer">source</a>).</p>
        <p>Depuis 2012, la Commission a répondu à <strong>${NUMBER.format(h.europe.length)} initiatives</strong>, de la plus récente à la plus ancienne :</p>
        <div style="overflow-x:auto"><table class="ov-themes"><thead><tr><th scope="col">Initiative</th><th scope="col">Signatures</th><th scope="col">Pays</th><th scope="col">Réponse</th></tr></thead><tbody>${euRows}</tbody></table></div>
      </section>

      <section>
        <h2>Ce que ces histoires disent</h2>
        <p>Franchir un seuil ouvre une porte, sans garantir l’issue : une commission peut classer, une conférence peut ne pas donner suite, une réponse peut décevoir. Ce qui change les choses, c’est d’arriver nombreux et rassemblés. <a href="${esc(urls.app(ctx, '/rejoindre'))}">Rejoindre plutôt que disperser</a> · <a href="${esc(urls.overview(ctx))}">La vue d’ensemble des trois portes</a>.</p>
      </section>
    </div>
  </div>`;
  return shell(ctx, { title, description, path, depth: 1, body,
    jsonLd: { '@context': 'https://schema.org', '@type': 'WebPage', name: title, description,
      url: `${ctx.origin}${path}`, inLanguage: 'fr' } });
}

/** Vue d'ensemble des trois portes (scripts/overview.mjs) : comparer sans mélanger. */
const PCT = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 });
const pct = (x) => `${PCT.format(x * 100)} %`;
// Couleurs fixes, lisibles en mode clair comme en mode nuit : du plus confidentiel (sable) au plus soutenu (brique).
const BUCKET_FILL = ['#d9cfb8', '#ecc3b1', '#d98d72', '#c0361a', '#7a1f0c'];

function distributionSvg(doors, buckets) {
  const W = 640, rowH = 46, left = 112, right = 8, top = 6;
  const width = W - left - right;
  const rows = doors.map((d, i) => {
    let x = left;
    const y = top + i * rowH;
    const segs = d.buckets.map((n, k) => {
      const w = d.measured ? (n / d.measured) * width : 0;
      const share = d.measured ? n / d.measured : 0;
      const seg = `<rect x="${x.toFixed(1)}" y="${y}" width="${Math.max(0, w).toFixed(1)}" height="28" fill="${BUCKET_FILL[k]}"><title>${esc(d.short)} : ${NUMBER.format(n)} pétitions (${pct(share)}) ${esc(buckets[k].label)}</title></rect>`
        + (share >= 0.07 ? `<text x="${(x + w / 2).toFixed(1)}" y="${y + 19}" text-anchor="middle" class="ov-seg ${k >= 3 ? 'ov-seg--dark' : ''}">${pct(share)}</text>` : '');
      x += w;
      return seg;
    }).join('');
    return `<text x="${left - 10}" y="${y + 19}" text-anchor="end" class="ov-row">${esc(d.short)}</text>${segs}`;
  }).join('');
  const legend = buckets.map((b, k) => `<span class="ov-legend__item"><span class="ov-legend__swatch" style="background:${BUCKET_FILL[k]}"></span>${esc(b.label)}</span>`).join('');
  return `<figure class="ov-figure"><svg viewBox="0 0 ${W} ${top + doors.length * rowH}" role="img" aria-label="Répartition des pétitions par nombre de signatures, pour chaque source">${rows}</svg><figcaption><span class="ov-legend">${legend}</span> signatures par pétition, en part des pétitions de chaque source (pour l’Europe, initiatives dont le registre publie un total).</figcaption></figure>`;
}

function yearsSvg(d) {
  const years = Object.keys(d.years).sort();
  if (!years.length) return '';
  const first = Number(years[0]), last = Number(years[years.length - 1]);
  const all = Array.from({ length: last - first + 1 }, (_, i) => String(first + i));
  const max = Math.max(...all.map((y) => d.years[y] ?? 0), 1);
  const W = 300, H = 120, bottom = 18, gap = 3;
  const bw = (W - gap * (all.length - 1)) / all.length;
  const bars = all.map((y, i) => {
    const n = d.years[y] ?? 0;
    const h = ((H - bottom - 14) * n) / max;
    const x = i * (bw + gap);
    const label = i === 0 || i === all.length - 1 || all.length <= 8 ? `<text x="${(x + bw / 2).toFixed(1)}" y="${H - 4}" text-anchor="middle" class="ov-tick">${y}</text>` : '';
    return `<rect x="${x.toFixed(1)}" y="${(H - bottom - h).toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" class="ov-bar"><title>${y} : ${NUMBER.format(n)} pétitions</title></rect>${label}`;
  }).join('');
  const peak = all.reduce((a, y) => ((d.years[y] ?? 0) > (d.years[a] ?? 0) ? y : a), all[0]);
  return `<figure class="ov-years"><figcaption><strong>${esc(d.short)}</strong> <span class="muted">· record en ${peak} : ${NUMBER.format(d.years[peak])} dépôts</span></figcaption><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Pétitions déposées chaque année, ${esc(d.name)}">${bars}</svg></figure>`;
}

export function renderOverview(ctx, ov) {
  const path = urls.overview(ctx);
  const title = 'Vue d’ensemble : trois portes, une même envie de peser';
  const description = 'L’Assemblée nationale, le Sénat et l’Initiative citoyenne européenne comparés côte à côte : volumes, signatures, seuils, rythmes et sujets communs.';
  const doors = ov.doors;
  const byId = Object.fromEntries(doors.map((d) => [d.id, d]));
  const an = byId.an, eu = byId.europe;
  const href = (d, sub = '') => `${ctx.base}${d.base}${sub}`;
  const cards = doors.map((d) => `<article class="ov-card">
      <p class="eyebrow">${esc(d.name)}</p>
      <p class="ov-card__big num">${NUMBER.format(d.count)} <span>pétitions</span></p>
      <dl class="ov-card__facts">
        <div><dt>Depuis</dt><dd>${esc(formatDate(d.first))}${d.id === 'an' ? ' <span class="muted">(début du fichier ouvert)</span>' : ''}</dd></div>
        <div><dt>Signatures relevées</dt><dd class="num">${NUMBER.format(d.total)}</dd></div>
        <div><dt>Pétition médiane</dt><dd class="num">${NUMBER.format(d.median)} signatures</dd></div>
        <div><dt>Au-delà du seuil (${NUMBER.format(d.threshold)})</dt><dd class="num">${NUMBER.format(d.overThreshold)}</dd></div>
      </dl>${d.withoutTotal ? `<p class="ov-card__rule">${NUMBER.format(d.withoutTotal)} initiatives retirées ou closes sans total publié par le registre ne comptent pas dans la médiane.</p>` : ''}
      <p class="ov-card__rule">${esc(d.rule)} <a href="${esc(d.ruleSource)}" target="_blank" rel="noopener noreferrer">Source</a></p>
      <p><a href="${esc(href(d))}">Explorer ${d.id === 'europe' ? 'les initiatives' : 'les pétitions'} ${d.id === 'an' ? 'de l’Assemblée' : d.id === 'senat' ? 'du Sénat' : 'européennes'} →</a></p>
    </article>`).join('');
  const concentration = doors.map((d) => `<li><strong>${esc(d.short)}</strong> : ${NUMBER.format(d.onePercent)} pétition${d.onePercent > 1 ? 's' : ''} sur ${NUMBER.format(d.measured)} (1 %) ${d.onePercent > 1 ? 'portent' : 'porte'} <strong>${pct(d.topShare)}</strong> des signatures ; ${pct(d.under100 / d.measured)} en ont moins de 100${d.withoutTotal ? ` (hors ${NUMBER.format(d.withoutTotal)} initiatives sans total publié)` : ''}.</li>`).join('');
  const themes = [...ov.taxonomy]
    .map((t) => ({ t, total: doors.reduce((s, d) => s + (d.themes[t.id]?.count ?? 0), 0), everywhere: doors.every((d) => (d.themes[t.id]?.count ?? 0) > 0) }))
    .filter((x) => x.everywhere)
    .sort((a, b) => b.total - a.total)
    .slice(0, 10);
  const themeRows = themes.map(({ t }) => `<tr><th scope="row">${esc(t.label)}</th>${doors.map((d) => {
    const th = d.themes[t.id];
    const best = th.best ? `<a href="${esc(href(d))}#/petition/${encodeURIComponent(th.best.id)}">${esc(cut(th.best.title, 70))}</a> <span class="muted num">${NUMBER.format(th.best.votes)}</span>` : '';
    return `<td><a class="num" href="${esc(href(d, `t/${t.id}/`))}">${NUMBER.format(th.count)}</a><br><span class="ov-best">${best}</span></td>`;
  }).join('')}</tr>`).join('');
  const body = `<div class="container page method overview">
    ${crumbs(ctx, [{ label: 'Vue d’ensemble' }])}
    <header class="page-head">
      <p class="eyebrow">Vue d’ensemble · trois portes</p>
      <h1>Trois portes, une même envie de peser</h1>
      <p class="lede">L’Atlas rassemble ${NUMBER.format(doors.reduce((s, d) => s + d.count, 0))} pétitions venues de trois institutions. Côte à côte, elles racontent deux usages du droit de pétition : ${an ? `à l’Assemblée, la moitié des pétitions réunissent moins de ${NUMBER.format(an.median)} signatures` : ''}${eu ? ` ; en Europe, où chaque initiative est portée par un comité organisé dans sept pays, la médiane atteint ${NUMBER.format(eu.median)} signatures` : ''}. Les données restent séparées : les signatures ne s’additionnent jamais d’une source à l’autre.</p>
    </header>
    <div class="ov-cards">${cards}</div>
    <div class="prose">
      <section>
        <h2>Où se joue la participation</h2>
        <p>La plupart des pétitions restent confidentielles, et quelques-unes concentrent presque tout. Le droit de pétition est ouvert à chacun ; ce qui pèse, c’est le rassemblement autour d’une même demande.</p>
        ${distributionSvg(doors, BUCKETS)}
        <ul class="ov-list">${concentration}</ul>
        <p>Avant de déposer une pétition, chercher celles qui portent déjà la même demande et les rejoindre : c’est à cela que sert l’Atlas. <a href="${esc(urls.app(ctx, '/ecrire'))}">Décrire son idée et trouver les pétitions proches</a>.</p>
      </section>
      <section>
        <h2>Le rythme des dépôts</h2>
        <p>Chaque source a son histoire. Les dates viennent des fichiers ouverts : l’Atlas ne voit l’Assemblée qu’à partir d’octobre 2020, le Sénat depuis janvier 2020 et l’Europe depuis 2012.</p>
        <div class="ov-years-grid">${doors.map(yearsSvg).join('')}</div>
      </section>
      <section>
        <h2>Mêmes sujets, plusieurs portes</h2>
        <p>Les familles thématiques sont les mêmes dans les trois espaces : un même sujet peut ainsi se suivre d’une institution à l’autre, sans mélanger les pétitions. Pour chaque famille, le nombre de pétitions (lien vers la page du thème) et la plus signée.</p>
        <div style="overflow-x:auto"><table class="ov-themes"><thead><tr><th scope="col">Famille</th>${doors.map((d) => `<th scope="col">${esc(d.short)}</th>`).join('')}</tr></thead><tbody>${themeRows}</tbody></table></div>
      </section>
      <section>
        <h2>Lire ces chiffres</h2>
        <ul>
          <li>Les signatures ne sont pas des personnes : une même personne peut signer plusieurs pétitions, et les trois sources ne se comparent qu’en ordre de grandeur.</li>
          <li>Les seuils et les règles diffèrent d’une institution à l’autre ; chaque carte ci-dessus renvoie vers la règle officielle.</li>
          <li>Les familles thématiques sont attribuées automatiquement à partir du vocabulaire des textes ; elles ne sont pas officielles.</li>
          <li>Fichiers : ${doors.map((d) => `${esc(d.short)} au ${esc(formatDate(d.fileDate))}`).join(' · ')}.</li>
        </ul>
        <p>D’où viennent ces trois voies, et qu’est-il advenu des pétitions qui ont franchi leur seuil ? <a href="${esc(urls.history(ctx))}">L’histoire des trois voies</a>. Où s’adresser à sa ville ? <a href="${esc(urls.local(ctx))}">Le répertoire des pétitions locales</a>.</p>
      </section>
    </div>
  </div>`;
  return shell(ctx, { title, description, path, depth: 1, body,
    jsonLd: { '@context': 'https://schema.org', '@type': 'WebPage', name: title, description,
      url: `${ctx.origin}${path}`, inLanguage: 'fr' } });
}

/** Répertoire des pétitions locales : où s'adresser à sa ville (scripts/local-petitions.mjs). Aucun contenu n'est lu. */
export function renderLocal(ctx) {
  const path = urls.local(ctx);
  const title = 'Pétitions locales : où s’adresser à sa ville';
  const description = 'Les dispositifs de pétition et d’interpellation des grandes villes françaises : seuils, délais, suites, et lien vers chaque plateforme officielle.';
  const rows = CITIES.map((c) => `<tr><th scope="row">${esc(c.city)}</th><td>${esc(c.device)}${c.status ? `<p>${esc(c.status)}</p>` : ''}${c.checkedOn ? `<p>Vérifié le ${esc(formatDate(c.checkedOn))}.</p>` : ''}</td><td>${esc(c.threshold)}</td><td>${esc(c.outcome)}</td><td><a href="${esc(c.platform)}" target="_blank" rel="noopener noreferrer">Plateforme</a> · <a href="${esc(c.source)}" target="_blank" rel="noopener noreferrer">Règles</a></td></tr>`).join('');
  const body = `<div class="container page method">
    ${crumbs(ctx, [{ label: 'Pétitions locales' }])}
    <header class="page-head">
      <p class="eyebrow">Répertoire · pétitions locales</p>
      <h1>Pétitions locales : où s’adresser à sa ville</h1>
      <p class="lede">Plusieurs villes ouvrent un droit de pétition ou d’interpellation à leurs habitants, chacune avec ses règles et sa plateforme. Ce répertoire dit où s’adresser ; l’Atlas ne lit ni ne reprend le contenu de ces plateformes.</p>
    </header>
    <div class="prose audit">
      <section>
        <h2>Les règles, ville par ville</h2>
        <p>Les règles ont été consultées le ${esc(formatDate(LOCAL_CHECKED_ON))}, sauf mise à jour datée dans la ligne concernée. Elles changent d’un mandat à l’autre : vérifiez-les avant de déposer.</p>
        <div style="overflow-x:auto"><table><thead><tr><th scope="col">Ville</th><th scope="col">Dispositif</th><th scope="col">Seuil</th><th scope="col">Suite prévue</th><th scope="col">Liens</th></tr></thead><tbody>${rows}</tbody></table></div>
      </section>
      <section>
        <h2>Plateformes repérées, règles à vérifier</h2>
        <ul>${TO_CHECK.map((c) => `<li><a href="${esc(c.platform)}" target="_blank" rel="noopener noreferrer">${esc(c.city)}</a> : ${esc(c.note)}.</li>`).join('')}</ul>
        <p>Une ville manque, ou une règle a changé ? <a href="${esc(urls.app(ctx, '/methode'))}">Signalez-le depuis la page Méthode</a> : le répertoire s’enrichit au fil des vérifications.</p>
      </section>
      <section>
        <h2>Au-delà de la ville</h2>
        <p>L’Atlas explore aussi les pétitions de l’<a href="${esc(ctx.base)}">Assemblée nationale</a>, du <a href="${esc(ctx.base)}senat/">Sénat</a> et de l’<a href="${esc(ctx.base)}europe/">Initiative citoyenne européenne</a>. Deux autres voies n’ont pas encore de données ouvertes :</p>
        <ul>${OTHER_ROUTES.map((r) => `<li><a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(r.name)}</a> : ${esc(r.note)}.</li>`).join('')}</ul>
      </section>
    </div>
  </div>`;
  return shell(ctx, { title, description, path, depth: 1, body,
    jsonLd: { '@context': 'https://schema.org', '@type': 'WebPage', name: title, description,
      url: `${ctx.origin}${path}`, inLanguage: 'fr' } });
}

export function renderRecovered(ctx) {
  const m = ctx.meta;
  const path = urls.recovered(ctx);
  const count = m.recovered?.count ?? 0;
  const sourceCount = m.counts.petitions - count;
  const title = 'Pourquoi des pétitions manquaient au fichier public';
  const description = "Comment l'Atlas des pétitions a identifié une omission dans les données ouvertes, retrouvé les fiches officielles, documenté leur provenance et obtenu la correction du fichier.";
  const body = `<div class="container page method">
    ${crumbs(ctx, [{ label: 'Pétitions retrouvées' }])}
    <header class="page-head">
      <p class="eyebrow">Enquête sur les données · depuis novembre 2026</p>
      <h1>Pourquoi des pétitions manquaient au fichier public</h1>
      <p class="lede">Une pétition peut être visible sur le site de l'Assemblée nationale et rester absente du fichier ouvert utilisé pour l'explorer. En construisant l'Atlas, nous avons découvert cette anomalie, remonté à sa cause et retrouvé les fiches manquantes. Le producteur du fichier l'a corrigée le 16 novembre 2026.</p>
    </header>
    <div class="prose audit">
      <section>
        <h2>Ce que contient le catalogue actuel</h2>
        <p><strong>${NUMBER.format(m.counts.petitions)} pétitions</strong> : ${NUMBER.format(sourceCount)} issues du fichier ouvert daté du ${esc(formatDate(m.source.file_date ?? m.source.resource_last_modified))} et ${NUMBER.format(count)} fiches qui n'y figurent pas encore, vérifiées directement sur le site officiel${m.recovered?.read_on ? ` le ${esc(formatDate(m.recovered.read_on))}` : ''}. Ces dates désignent des lectures différentes ; les soutiens ne sont pas actualisés en temps réel.</p>
      </section>
      <section>
        <h2>La découverte</h2>
        <p>Le 9 novembre 2026, en confrontant le fichier de données ouvertes aux pétitions visibles sur la plateforme officielle, l'Atlas a relevé que 42 des 300 premières pétitions du classement par soutiens n'étaient pas dans le CSV. La pétition n° 5820 dépassait le million de signatures lors du relevé du 10 novembre.</p>
        <p>La recherche dans le code de fabrication du jeu de données a conduit à un <a href="https://github.com/datagouv/datagouvfr_data_pipelines/issues/839" target="_blank" rel="noopener noreferrer">signalement public sur GitHub (n° 839)</a> : le programme considère certains numéros absents comme définitivement inutilisés. Un numéro peut pourtant être attribué avant la publication effective d'une pétition. Si un numéro supérieur est publié entre-temps, cette pétition risque de ne plus entrer dans le fichier.</p>
      </section>
      <section>
        <h2>La correction à la source</h2>
        <p>Le 16 novembre 2026, l'équipe de data.gouv.fr a intégré <a href="https://github.com/datagouv/datagouvfr_data_pipelines/pull/841" target="_blank" rel="noopener noreferrer">une correction de son programme (n° 841)</a> et clos le signalement. Le fichier publié le 18 novembre contient désormais <strong>les 906 pétitions</strong> que l'Atlas avait dû rattraper jusque-là, dont la n° 5820.</p>
        <p>Le rattrapage reste en place comme filet : il couvre les pétitions publiées après la fabrication du fichier hebdomadaire, en attendant qu'elles y entrent. Le 19 novembre, les 108 fiches ainsi ajoutées dataient toutes des 18 et 19 novembre, après le fichier du 18.</p>
      </section>
      <section>
        <h2>Le rattrapage : des sources et des dates distinctes</h2>
        <ol>
          <li>L'Atlas télécharge le fichier ouvert et conserve sa provenance, sa date et son empreinte numérique.</li>
          <li>Il repère les numéros manquants dans sa plage d'identifiants, puis vérifie lesquels correspondent à une fiche réellement publiée sur le site officiel.</li>
          <li>Pour les fiches retrouvées, il enregistre les données disponibles avec la date de consultation, sans recopier le nom des auteurs.</li>
          <li>Il fusionne les fiches par numéro officiel. Si l'une apparaît ultérieurement dans le CSV, la version du fichier ouvert prime.</li>
          <li>Le nouveau catalogue est contrôlé avant publication. Si une vérification échoue, la date ancienne est conservée : aucune mise à jour n'est supposée.</li>
        </ol>
        <p>Dans le relevé des 9 et 10 novembre, le fichier ouvert comportait <strong>4 269 pétitions</strong> et le rattrapage en a ajouté <strong>861</strong>, pour un total de <strong>5 130</strong>. Ces chiffres racontent cet instantané ; le total courant apparaît en haut de cette page.</p>
      </section>
      <section>
        <h2>Une vérification indépendante</h2>
        <p>L'observatoire <a href="https://suiteadonner.nucom.fr/" target="_blank" rel="noopener noreferrer">« Suite à donner »</a>, qui suit le parcours parlementaire des pétitions, a examiné la même anomalie. Dans son relevé du 10 novembre, il signalait <strong>863 pétitions publiées absentes</strong>, correspondant à environ <strong>1,46 million de signatures</strong> selon ses comptages. Il a créé une <a href="https://suiteadonner.nucom.fr/absentes-du-fichier" target="_blank" rel="noopener noreferrer">page consacrée à ces absences</a>.</p>
        <p>Les relevés indépendants comptent 863 pétitions et l'Atlas en a intégré 861. <strong>La différence de deux numéros reste à expliquer</strong> en comparant les identifiants et les conditions des relevés. Les signatures de pétitions différentes ne représentent pas nécessairement autant de personnes distinctes.</p>
        <p>Les deux outils se prolongent : l'Atlas permet de trouver et rapprocher les propositions, puis chaque fiche renvoie à « Suite à donner » pour suivre les informations parlementaires disponibles.</p>
      </section>
      <section>
        <h2>Ce que les chiffres disent, et leurs limites</h2>
        <p>« Fichier du 9 novembre » désigne la date du CSV. « Fiche vérifiée le 10 novembre » désigne une consultation distincte sur le site officiel. Les dates de publication, les statuts et les soutiens peuvent évoluer. Certaines descriptions sont partielles et certaines informations officielles restent inconnues.</p>
        <p>Une pétition absente du CSV n'est pas forcément une pétition cachée ou retirée. Le diagnostic porte sur la <strong>production du fichier ouvert</strong> et sur la capacité des outils citoyens à utiliser des données fiables. Depuis la correction du 16 novembre, le fichier ouvert redevient la source principale, et le rattrapage comble seulement le délai entre deux publications.</p>
      </section>
      <section>
        <h2>Vérifier et prolonger</h2>
        <p><a href="https://github.com/datagouv/datagouvfr_data_pipelines/issues/839" target="_blank" rel="noopener noreferrer">Le signalement et sa proposition technique</a> · <a href="https://github.com/datagouv/datagouvfr_data_pipelines/pull/841" target="_blank" rel="noopener noreferrer">La correction intégrée le 16 novembre</a> · <a href="https://github.com/CarlosMatthewMadocChapman/atlas-des-petitions/blob/main/docs/RECUPERATION-PETITIONS.md" target="_blank" rel="noopener noreferrer">La procédure détaillée et les sources dans le dépôt GitHub public</a> · <a href="${esc(urls.audit(ctx))}">Le rapport d'audit du catalogue</a> · <a href="${esc(urls.app(ctx, '/methode'))}">La méthode de l'Atlas</a>.</p>
      </section>
    </div>
  </div>`;
  return shell(ctx, { title, description, path, depth: 1, body,
    jsonLd: { '@context': 'https://schema.org', '@type': 'WebPage', name: title, description,
      url: `${ctx.origin}${path}`, inLanguage: 'fr' } });
}

/** Toutes les pages : Map chemin -> HTML. */
export function buildAll(ctx) {
  const pages = new Map();
  for (const id of ctx.published) pages.set(urls.petition(ctx, id), renderPetition(ctx, ctx.byId.get(id)));
  for (const d of ctx.dossiers) pages.set(urls.constellation(ctx, d.id), renderConstellation(ctx, d));
  for (const theme of ctx.taxonomy) for (const page of themePages(ctx, theme)) pages.set(page.path, page.html);
  if (chamberOf(ctx.meta).id === 'an') pages.set(urls.recovered(ctx), renderRecovered(ctx));
  if (chamberOf(ctx.meta).id === 'an') pages.set(urls.local(ctx), renderLocal(ctx));
  return pages;
}
