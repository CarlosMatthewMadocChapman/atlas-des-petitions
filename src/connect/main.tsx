import { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { fileDate, STATUS_LABEL } from '../lib/format';
import type { Petition, Status } from '../lib/types';
import { iframeCode, loadCorpus, loadPetitionFacts, partnerOf, parseSelection, safeOfficialUrl, selectCorpus, selectionUrl, serializeSelection, SOURCES, type Corpus, type Language, type Selection } from './model';
import { INTEGRATIONS } from './integrations';
import './style.css';

const COPY = {
  fr: {
    intro: 'Les pétitions circulent avec vous.', description: 'Composez une sélection des pétitions de l’Atlas et ouvrez une fenêtre sur la participation citoyenne depuis votre site.',
    configure: 'Composer une sélection', sources: 'Sources institutionnelles', theme: 'Famille thématique', all: 'Toutes', query: 'Mots-clés', status: 'Statut', count: 'Résultats maximum', view: 'Présentation', list: 'Liste compacte', cards: 'Cartes adaptatives', sort: 'Ordre dans chaque source', recent: 'Plus récentes', oldest: 'Plus anciennes', votes: 'Plus de soutiens', least: 'Moins de soutiens', open: 'Ouvertes d’abord', relevance: 'Pertinence', random: 'Tirage reproductible', seed: 'Graine du tirage',
    preview: 'Votre sélection', loading: 'Chargement des données de l’Atlas…', error: 'Le catalogue demandé est indisponible. La sélection complète ne peut pas être affichée.', retry: 'Réessayer', empty: 'Aucune pétition ne correspond. Essayez d’autres mots ou retirez un filtre.', copyUrl: 'Copier le lien permanent', copyHtml: 'Copier le code HTML', copied: 'Copié.', manual: 'Copie automatique indisponible : sélectionnez et copiez le champ.', url: 'Lien permanent', html: 'Code HTML à intégrer', share: 'Partager ou intégrer', official: 'Pétition officielle', record: 'Fiche et méthode', published: 'Publication', deadline: 'Échéance', observed: 'Soutiens relevés au', unknown: 'non renseigné', supports: 'soutiens', provenance: 'Provenance', retrieved: 'Consultation', original: 'Textes originaux conservés ; l’anglais traduit l’interface uniquement. Les mots-clés interrogent les textes du corpus.', method: 'La sélection suit le catalogue actualisé de l’Atlas. Le lien conserve tous vos filtres, l’ordre et la présentation ; les résultats évoluent avec les données. Les sources restent distinctes, leurs signatures ne sont jamais additionnées. Recherche élargie et rapprochements : même moteur que l’Atlas. Les familles et rapprochements sont des calculs documentés, sans jugement politique.',
    independent: 'Expérimentation indépendante de Carlos Chapman / Radio du Futur, sans affiliation institutionnelle. La signature se fait sur les plateformes officielles.', privacy: 'Aucun compte, traceur ou cookie de mesure. Le calcul se fait dans votre navigateur. Les liens contiennent vos filtres ; leur ouverture transmet cette URL à l’hébergeur avec les requêtes techniques nécessaires à l’affichage.', partners: 'Une fenêtre pour votre organisation', partnersText: 'Associations, ONG, médias, collectivités et citoyens : choisissez les sujets qui vous concernent, puis placez la sélection dans un article, une rubrique ou une ressource pédagogique. Les exemples ci-dessous sont des démonstrations de Radio du Futur et n’impliquent aucun partenariat.', docs: 'Intégrer sur votre site', step1: 'Choisissez les sources, les thèmes et le format. L’aperçu utilise les données réelles.', step2: 'Copiez le code HTML et collez-le dans un bloc HTML de votre site. Votre CMS doit autoriser les iframes.', step3: 'Ajustez la hauteur (650 pixels par défaut) à votre mise en page. La largeur s’adapte ; une barre de défilement garde tous les résultats accessibles.', security: 'Si votre site applique une CSP, autorisez https://radiodufutur.com dans frame-src. Seule la route /atlas/connect/embed/ accepte l’intégration externe. Les liens officiels s’ouvrent dans un nouvel onglet.', external: 'Voir la démonstration sur un site externe', contact: 'Contacter Radio du Futur', license: 'Licence', more: 'Méthode et limites', found: 'correspondances', shown: 'affichées', perSource: 'Répartition alternée entre sources, ordre conservé dans chacune.', advanced: 'Filtres complémentaires', since: 'Publiées depuis', until: 'Publiées jusqu’au', min: 'Soutiens minimum', max: 'Soutiens maximum', commission: 'Commission (identifiants séparés par des virgules)', dossier: 'Constellation (identifiant du catalogue)', reset: 'Réinitialiser', textLanguage: 'Langue du texte', frText: 'français (version du corpus)', supplied: 'langue indiquée par le corpus', demo: 'Exemples vivants', ecology: 'Écologie et territoires', rights: 'Droits et solidarité', english: 'Interface anglaise', attribution: 'Attribution (Atlas local)', attributionName: 'Nom de votre organisation', attributionNameHelp: 'Affiché dans la fenêtre intégrée : « Sélection proposée par … ». Le champ est validé à la sortie du champ.', attributionUrl: 'Site de votre organisation (https://)', proposedBy: 'Sélection proposée par', gallery: 'Galerie des intégrations', galleryText: 'Seules des intégrations vérifiées sont listées. Les démonstrations de Radio du Futur n’impliquent aucun partenariat. Pour référencer votre site, écrivez à Radio du Futur.', localTitle: 'Atlas local — une fenêtre à votre nom', localText: 'Avec Atlas local, la fenêtre intégrée porte le nom de votre organisation et un lien vers votre site. Renseignez ces deux champs dans le composeur : ils sont ajoutés au lien permanent et au code HTML. Pétitions, sources et liens officiels restent ceux de l’Atlas ; aucune affiliation institutionnelle n’est suggérée.', localCta: 'Demander Atlas local', footerLink: 'Composer votre sélection avec Atlas Connect',
  },
  en: {
    intro: 'Petitions travel with you.', description: 'Build a selection from the Atlas and open a window onto civic participation on your own website.',
    configure: 'Build a selection', sources: 'Institutional sources', theme: 'Topic family', all: 'All', query: 'Keywords', status: 'Status', count: 'Maximum results', view: 'Presentation', list: 'Compact list', cards: 'Responsive cards', sort: 'Order within each source', recent: 'Newest', oldest: 'Oldest', votes: 'Most signatures', least: 'Fewest signatures', open: 'Open first', relevance: 'Relevance', random: 'Reproducible sample', seed: 'Sample seed',
    preview: 'Your selection', loading: 'Loading Atlas data…', error: 'A requested catalogue is unavailable. The complete selection cannot be displayed.', retry: 'Retry', empty: 'No matching petitions. Try other keywords or remove a filter.', copyUrl: 'Copy permanent link', copyHtml: 'Copy HTML code', copied: 'Copied.', manual: 'Automatic copy unavailable: select and copy the field.', url: 'Permanent link', html: 'HTML embed code', share: 'Share or embed', official: 'Official petition', record: 'Record and method', published: 'Published', deadline: 'Deadline', observed: 'Signatures recorded on', unknown: 'not provided', supports: 'signatures', provenance: 'Provenance', retrieved: 'Retrieved', original: 'Original texts are preserved; English translates the interface only. Keywords search the corpus texts.', method: 'This selection follows the updated Atlas catalogue. Its link preserves all filters, order and presentation; results evolve as the data changes. Sources remain separate and their signatures are never added together. Expanded search and related petitions use the Atlas engine. Topic families and relationships are documented calculations, without political judgement.',
    independent: 'An independent experiment by Carlos Chapman / Radio du Futur, with no institutional affiliation. Sign on the official platforms.', privacy: 'No account, tracker or measurement cookie. Processing happens in your browser. Links contain your filters; opening them sends that URL to the hosting service along with the technical requests needed to display the page.', partners: 'A window for your organisation', partnersText: 'Associations, NGOs, media, local authorities and citizens: choose relevant topics, then place your selection in an article, section or educational resource. These examples are Radio du Futur demonstrations and imply no partnership.', docs: 'Embed on your website', step1: 'Choose sources, topics and layout. The preview uses real data.', step2: 'Copy the HTML code into an HTML block on your website. Your CMS must allow iframes.', step3: 'Adjust the height (650 pixels by default) to your layout. Width adapts automatically; scrolling keeps all results accessible.', security: 'If your site applies a CSP, allow https://radiodufutur.com in frame-src. Only /atlas/connect/embed/ allows external embedding. Official links open in a new tab.', external: 'View the demo on an external website', contact: 'Contact Radio du Futur', license: 'Licence', more: 'Method and limitations', found: 'matches', shown: 'displayed', perSource: 'Sources alternate; each source keeps its own ordering.', advanced: 'Additional filters', since: 'Published since', until: 'Published until', min: 'Minimum signatures', max: 'Maximum signatures', commission: 'Committee (comma-separated identifiers)', dossier: 'Constellation (catalogue identifier)', reset: 'Reset', textLanguage: 'Text language', frText: 'French (corpus version)', supplied: 'language supplied by the corpus', demo: 'Live examples', ecology: 'Ecology and places', rights: 'Rights and solidarity', english: 'English interface', attribution: 'Attribution (Atlas local)', attributionName: 'Your organisation name', attributionNameHelp: 'Shown in the embedded window: “Selection proposed by …”. The field is validated when it loses focus.', attributionUrl: 'Your organisation website (https://)', proposedBy: 'Selection proposed by', gallery: 'Integration gallery', galleryText: 'Only verified integrations are listed. Radio du Futur demonstrations imply no partnership. To reference your site, write to Radio du Futur.', localTitle: 'Atlas local — a window in your name', localText: 'With Atlas local, the embedded window carries your organisation’s name and a link to your website. Fill in these two fields in the composer: they are added to the permanent link and the HTML code. Petitions, sources and official links remain those of the Atlas; no institutional affiliation is suggested.', localCta: 'Request Atlas local', footerLink: 'Build your selection with Atlas Connect',
  },
};
const EN_THEME: Record<string, string> = { democratie: 'Democracy and institutions', medias: 'Media and information', sante: 'Health', solidarites: 'Social solidarity', agriculture: 'Agriculture and food', environnement: 'Environment and climate', energie: 'Energy', education: 'Education and youth', logement: 'Housing', travail: 'Work and employment', economie: 'Economy and taxation', transports: 'Transport and mobility', justice: 'Justice and safety', droits: 'Fundamental rights', numerique: 'Digital and data', culture: 'Culture and heritage', territoires: 'Places and public services', defense: 'Defence and national security', international: 'Europe and international affairs', animaux: 'Animal welfare' };
const EN_STATUS: Record<Status, string> = { ouverte: 'Open', archivee: 'Archived', classee: 'Closed by committee', expiree: 'Expired', seuil: 'Threshold reached', retiree: 'Withdrawn', verification: 'Signatures being verified', soumise: 'Submitted', repondue: 'Commission response', inconnu: 'Unknown' };
const embedded = /\/connect\/embed(?:\/|$)/.test(location.pathname);
const initial = () => parseSelection(new URLSearchParams(location.search));
type Entry = { corpus: Corpus; p: Petition };
type Detail = { deadline: string | null; language: string | null };

function Result({ entry, lang }: { entry: Entry; lang: Language }) {
  const { corpus, p } = entry; const t = COPY[lang]; const source = SOURCES[corpus.id];
  const [detail, setDetail] = useState<Detail | null>(null);
  useEffect(() => {
    let active = true;
    loadPetitionFacts(corpus, p)
      .then(value => { if (active) setDetail(value); })
      .catch(() => { if (active) setDetail({ deadline: null, language: null }); });
    return () => { active = false; };
  }, [p, corpus]);
  const date = (value: string | null | undefined) => {
    if (!value) return t.unknown;
    const d = new Date(value.length === 10 ? `${value}T00:00:00Z` : value);
    return Number.isNaN(d.getTime()) ? t.unknown : d.toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB', { timeZone: 'UTC', day: 'numeric', month: 'short', year: 'numeric' });
  };
  const url = safeOfficialUrl(p, corpus.meta);
  const textLang = detail?.language?.toLowerCase() || 'und';
  const Heading = embedded ? 'h2' : 'h3';
  return <article className="petition" data-source={corpus.id} data-id={p.id}>
    <p className="meta"><span>{source[lang]}</span> · <strong>{lang === 'fr' ? STATUS_LABEL[p.status] : EN_STATUS[p.status]}</strong></p>
    <Heading lang={textLang}><a href={`${source.base}#/petition/${encodeURIComponent(p.id)}`} target="_blank" rel="noopener noreferrer">{p.title}</a></Heading>
    <p className="excerpt" lang={textLang}>{p.excerpt}</p>
    <p className="meta">{t.published} : {date(p.published)} · {t.deadline} : {date(detail?.deadline)}</p>
    <p className="meta">{p.votes === null ? t.unknown : p.votes.toLocaleString(lang)} {t.supports} · {t.observed} {date(p.readOn ?? fileDate(corpus.meta.source))}</p>
    <p className="meta">{t.textLanguage} : {detail?.language === 'fr' ? t.frText : detail?.language ? `${detail.language} (${t.supplied})` : t.unknown}</p>
    <p className="meta">{t.provenance} : <a href={p.readOn && url ? url : corpus.meta.dataset_page} target="_blank" rel="noopener noreferrer">{p.readOn ? (lang === 'fr' ? 'Relecture officielle' : 'Official record re-read') : corpus.meta.source.dataset_title}</a> · {t.retrieved} {date(p.readOn ?? corpus.meta.source.retrieved_at)} · <a href={source.licenceUrl} target="_blank" rel="noopener noreferrer">{source.licence}</a></p>
    <div className="links">{url && <a className="button" href={url} target="_blank" rel="noopener noreferrer">{t.official} ↗</a>}<a href={`${source.base}#/petition/${encodeURIComponent(p.id)}`} target="_blank" rel="noopener noreferrer">{t.record} ↗</a></div>
  </article>;
}

function App() {
  const [selection, setSelection] = useState<Selection>(initial);
  const [loaded, setLoaded] = useState<{ key: string; corpora: Corpus[] }>({ key: '', corpora: [] });
  const [error, setError] = useState(''); const [attempt, setAttempt] = useState(0); const [notice, setNotice] = useState('');
  const s = selection; const t = COPY[s.lang];
  const partner = partnerOf(s);
  const selectionLabel = [...s.sources.map(id => SOURCES[id][s.lang]), ...s.filters.themes.map(id => s.lang === 'en' ? EN_THEME[id] ?? id : id), s.filters.q].filter(Boolean).join(' · ');
  const loadKey = `${s.sources.join(',')}:${Boolean(s.filters.q)}`;
  useEffect(() => { const pop = () => setSelection(initial()); window.addEventListener('popstate', pop); return () => window.removeEventListener('popstate', pop); }, []);
  useEffect(() => { document.documentElement.lang = s.lang; document.title = `Atlas Connect — ${t.preview}`; }, [s.lang, t.preview]);
  useEffect(() => {
    let active = true; setError('');
    Promise.all(s.sources.map(id => loadCorpus(id, Boolean(s.filters.q))))
      .then(corpora => { if (active) setLoaded({ key: loadKey, corpora }); })
      .catch(e => { if (active) setError(String(e)); });
    return () => { active = false; };
    // The key changes only when the required source/index set changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadKey, attempt]);
  const ready = loaded.key === loadKey && !error;
  const sets = useMemo(() => ready ? loaded.corpora.map(corpus => ({ corpus, items: selectCorpus(corpus, s) })) : [], [ready, loaded, s]);
  const entries: Entry[] = [];
  for (let i = 0; entries.length < s.limit && sets.some(set => i < set.items.length); i++) {
    for (const set of sets) if (set.items[i] && entries.length < s.limit) entries.push({ corpus: set.corpus, p: set.items[i] });
  }
  const total = sets.reduce((n, set) => n + set.items.length, 0);
  const taxonomy = [...new Map(loaded.corpora.flatMap(c => c.taxonomy).map(theme => [theme.id, theme])).values()];
  function update(patch: Partial<Selection>) {
    const next = parseSelection(serializeSelection({ ...s, ...patch }));
    setSelection(next); setNotice(''); history.replaceState(null, '', `${location.pathname}?${serializeSelection(next)}`);
  }
  const filters = (patch: Partial<Selection['filters']>) => update({ filters: { ...s.filters, ...patch } });
  async function copy(value: string) {
    try { await navigator.clipboard.writeText(value); setNotice(t.copied); } catch { setNotice(t.manual); }
  }
  const statusLabel = (status: Status) => s.lang === 'fr' ? STATUS_LABEL[status] : EN_STATUS[status];
  const language = <label className="language">{s.lang === 'fr' ? 'Langue de l’interface' : 'Interface language'} <select value={s.lang} onChange={e => update({ lang: e.target.value as Language })}><option value="fr">Français</option><option value="en">English</option></select></label>;
  return <>
    <a className="skip" href="#selection">{t.preview}</a>
    {!embedded && <header className="top"><a href="/atlas/">← L’Atlas des pétitions</a><nav aria-label={s.lang === 'fr' ? 'Atlas Connect' : 'Atlas Connect navigation'}><a href="#configurer">{t.configure}</a><a href="#organisations">{t.partners}</a><a href="#atlas-local">Atlas local</a><a href="#galerie">{t.gallery}</a><a href="#integration">{t.docs}</a></nav>{language}</header>}
    <main className={embedded ? 'embed' : 'page'} aria-label={`Atlas Connect · ${embedded ? t.preview + ' · ' + selectionLabel : t.configure}`}>
      {!embedded && <><header className="intro"><p className="eyebrow">Radio du Futur · Atlas Connect</p><h1>{t.intro}</h1><p>{t.description}</p></header>
      <div className="workspace"><section id="configurer" className="panel" aria-labelledby="config-title"><h2 id="config-title">{t.configure}</h2>
        <fieldset><legend>{t.sources}</legend>{(Object.keys(SOURCES) as (keyof typeof SOURCES)[]).map(id => <label className="check" key={id}><input type="checkbox" checked={s.sources.includes(id)} disabled={s.sources.length === 1 && s.sources[0] === id} onChange={e => update({ sources: e.target.checked ? [...s.sources, id] : s.sources.filter(x => x !== id) })}/>{SOURCES[id][s.lang]}</label>)}</fieldset>
        <label className="check"><input type="checkbox" checked={s.primary} onChange={e => update({ primary: e.target.checked })}/>{s.lang === 'fr' ? 'Famille principale uniquement' : 'Primary topic family only'}</label><label>{t.query}<input type="search" value={s.filters.q} onChange={e => filters({ q: e.target.value, sort: e.target.value ? 'pertinence' : 'ouvertes' })}/></label>
        <fieldset><legend>{t.theme}</legend><div className="choices">{taxonomy.map(theme => <label className="check" key={theme.id}><input type="checkbox" checked={s.filters.themes.includes(theme.id)} onChange={e => filters({ themes: e.target.checked ? [...s.filters.themes, theme.id] : s.filters.themes.filter(x => x !== theme.id) })}/><span>{s.lang === 'en' ? EN_THEME[theme.id] ?? theme.label : theme.label}</span></label>)}</div></fieldset>
        <fieldset><legend>{t.status}</legend><div className="choices">{(Object.keys(STATUS_LABEL) as Status[]).map(status => <label className="check" key={status}><input type="checkbox" checked={s.filters.statuses.includes(status)} onChange={e => filters({ statuses: e.target.checked ? [...s.filters.statuses, status] : s.filters.statuses.filter(x => x !== status) })}/>{statusLabel(status)}</label>)}</div></fieldset>
        <div className="fields"><label>{t.count}<input type="number" min="1" max="50" value={s.limit} onChange={e => update({ limit: Number(e.target.value) })}/></label><label>{t.view}<select value={s.view} onChange={e => update({ view: e.target.value as Selection['view'] })}><option value="list">{t.list}</option><option value="cards">{t.cards}</option></select></label></div>
        <label>{t.sort}<select value={s.filters.sort} onChange={e => filters({ sort: e.target.value as Selection['filters']['sort'] })}>{Object.entries({ ouvertes: t.open, pertinence: t.relevance, recent: t.recent, ancien: t.oldest, soutiens: t.votes, 'soutiens-asc': t.least, hasard: t.random }).map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select></label>
        {s.filters.sort === 'hasard' && <label>{t.seed}<input type="number" min="0" value={s.filters.seed} onChange={e => filters({ seed: Number(e.target.value) })}/></label>}
        <details><summary>{t.advanced}</summary><div className="fields"><label>{t.since}<input type="date" value={s.filters.since} onChange={e => filters({ since: e.target.value })}/></label><label>{t.until}<input type="date" value={s.filters.until} onChange={e => filters({ until: e.target.value })}/></label><label>{t.min}<input type="number" min="0" value={s.filters.minVotes ?? ''} onChange={e => filters({ minVotes: e.target.value ? Number(e.target.value) : null })}/></label><label>{t.max}<input type="number" min="0" value={s.filters.maxVotes ?? ''} onChange={e => filters({ maxVotes: e.target.value ? Number(e.target.value) : null })}/></label></div><label>{t.commission}<input value={s.filters.commissions.join(',')} onChange={e => filters({ commissions: e.target.value.split(',').filter(Boolean) })}/></label><label>{t.dossier}<input value={s.filters.dossier} onChange={e => filters({ dossier: e.target.value })}/></label></details>
        <fieldset><legend>{t.attribution}</legend><label>{t.attributionName}<input type="text" defaultValue={s.ref ?? ''} maxLength={80} onBlur={e => update({ ref: e.target.value })}/></label><p className="meta">{t.attributionNameHelp}</p><label>{t.attributionUrl}<input type="url" defaultValue={s.refUrl ?? ''} placeholder="https://" onBlur={e => update({ refUrl: e.target.value })}/></label></fieldset>
        <button type="button" onClick={() => update(parseSelection(new URLSearchParams(`lang=${s.lang}`)))}>{t.reset}</button>
      </section><div>
        <section className="panel share" aria-labelledby="share-title"><h2 id="share-title">{t.share}</h2><p>{t.original}</p><label>{t.url}<input readOnly value={selectionUrl(s)} onFocus={e => e.target.select()}/></label><button type="button" onClick={() => copy(selectionUrl(s))}>{t.copyUrl}</button><label>{t.html}<textarea rows={4} readOnly value={iframeCode(s)} onFocus={e => e.target.select()}/></label><button type="button" onClick={() => copy(iframeCode(s))}>{t.copyHtml}</button>{partner && <p className="meta">{t.proposedBy} {partner.name}</p>}<p role="status">{notice}</p></section>
        {renderResults()}
      </div></div></>}
      {embedded && renderResults()}
      {!embedded && <><section id="organisations" className="partners"><h2>{t.partners}</h2><p>{t.partnersText}</p><h3>{t.demo}</h3><div className="examples">{[
        { title: t.ecology, params: 'sources=an,senat,europe&theme=environnement&limit=3&view=cards' },
        { title: t.rights, params: 'sources=an,senat&theme=droits&limit=3&view=list' },
        { title: t.english, params: 'sources=europe&limit=3&view=cards&lang=en' },
      ].map(example => { const config = parseSelection(new URLSearchParams(example.params)); return <section key={example.title}><h3>{example.title}</h3><iframe title={example.title} src={selectionUrl(config, true, location.origin)} loading="lazy" referrerPolicy="no-referrer" height="480"/><a href={selectionUrl(config)}>{t.configure} →</a> <button type="button" onClick={() => copy(iframeCode(config))}>{t.copyHtml}</button></section>; })}</div><p><a href="https://carlosmatthewmadocchapman.github.io/atlas-des-petitions/connect-demo/" target="_blank" rel="noopener noreferrer">{t.external} ↗</a></p></section>
      <section id="atlas-local" className="documentation"><h2>{t.localTitle}</h2><p>{t.localText}</p><p><a href="mailto:radiodufutur@protonmail.com?subject=Atlas%20local">{t.localCta} →</a></p></section>
      <section id="galerie" className="documentation"><h2>{t.gallery}</h2><p>{t.galleryText}</p><ul>{INTEGRATIONS.map(item => <li key={item.url}><a href={item.url} target="_blank" rel="noopener noreferrer">{item.name} ↗</a> — {item.description[s.lang]}</li>)}</ul><p><a href="mailto:radiodufutur@protonmail.com?subject=Atlas%20Connect%20galerie">{t.contact} →</a></p></section>
      <section id="integration" className="documentation"><h2>{t.docs}</h2><ol><li>{t.step1}</li><li>{t.step2}</li><li>{t.step3}</li></ol><p>{t.security}</p><p>{t.method}</p><p>{t.privacy}</p><p><a href="mailto:radiodufutur@protonmail.com?subject=Atlas%20Connect">{t.contact} →</a></p></section></>}
    </main>
    {!embedded && <footer><p>{t.independent}</p><a href="/atlas/#/methode">{t.more}</a> · <a href="https://radiodufutur.com/">Radio du Futur</a></footer>}
  </>;

  function renderResults() {
    return <section id="selection" className="selection" aria-label={`${t.preview} · ${embedded ? 'Atlas Connect · ' : ''}${selectionLabel}`}><div className="selection-head">{embedded ? <h1 id="selection-title">Atlas Connect · {t.preview}</h1> : <h2 id="selection-title">Atlas Connect · {t.preview}</h2>}{embedded && language}</div>
      {embedded && partner && <p className="meta"><a href={partner.url ?? selectionUrl(s)} target="_blank" rel="noopener noreferrer">{t.proposedBy} {partner.name} ↗</a></p>}
      <p className="meta" role="status">{ready ? `${total.toLocaleString(s.lang)} ${t.found} · ${entries.length} ${t.shown}` : error ? t.error : t.loading}</p>
      {error && <div role="alert"><p>{t.error}</p><button type="button" onClick={() => setAttempt(n => n + 1)}>{t.retry}</button></div>}
      {ready && entries.length === 0 && <p>{t.empty}</p>}
      <div className={`results ${s.view}`}>{entries.map(entry => <Result key={`${entry.corpus.id}:${entry.p.id}`} entry={entry} lang={s.lang}/>)}</div>
      <p className="meta">{t.perSource} {t.original}</p><p className="meta">{t.independent}</p>
      <p className="meta"><a href={selectionUrl(s)} target={embedded ? '_blank' : undefined} rel="noopener noreferrer">{t.footerLink} ↗</a> · <a href="https://radiodufutur.com/atlas/#/methode" target="_blank" rel="noopener noreferrer">{t.more} ↗</a></p>
    </section>;
  }
}

createRoot(document.getElementById('root')!).render(<App/>);
