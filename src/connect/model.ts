import { buildAdjacency, officialUrl, parseRelations, toPetitions, type RawCatalog, type RawRelations, type RawSearch } from '../lib/data';
import { parseFilters, runQuery, serializeFilters, type FilterState } from '../lib/filters';
import { createSearch, type SearchEngine } from '../lib/search';
import type { ChamberId } from '../lib/chamber';
import type { Meta, Petition, Theme } from '../lib/types';

/** Existing, separately maintained corpora. A future adapter must declare provenance,
 * licence, personal-data policy and authorisation before joining this registry. */
export const SOURCES = {
  an: { base: '/atlas/', fr: 'Assemblée nationale', en: 'French National Assembly', licence: 'Licence Ouverte 2.0', licenceUrl: 'https://www.etalab.gouv.fr/licence-ouverte-open-licence/' },
  senat: { base: '/atlas/senat/', fr: 'Sénat', en: 'French Senate', licence: 'Licence Ouverte 2.0', licenceUrl: 'https://www.etalab.gouv.fr/licence-ouverte-open-licence/' },
  europe: { base: '/atlas/europe/', fr: 'Initiative citoyenne européenne', en: 'European Citizens’ Initiative', licence: 'CC BY 4.0 (Commission)', licenceUrl: 'https://commission.europa.eu/legal-notice_en' },
} as const;
export type Language = 'fr' | 'en';
/** Optional partner attribution (« Atlas local »). Untrusted URL parameters are sanitized here;
 * rendering stays in React, which escapes values, and refUrl is restricted to HTTPS. */
function cleanRef(value: string | null): string | null {
  if (!value) return null;
  const clean = value.replace(/[<>&"'`/\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, 80);
  return clean || null;
}
function cleanRefUrl(value: string | null): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' ? url.href : null;
  } catch { return null; }
}
export interface Selection { sources: ChamberId[]; filters: FilterState; primary: boolean; limit: number; view: 'list' | 'cards'; lang: Language; ref: string | null; refUrl: string | null }
export interface Partner { name: string; url: string | null }
export function partnerOf(s: Selection): Partner | null {
  if (!s.ref && !s.refUrl) return null;
  const name = s.ref ?? (s.refUrl ? new URL(s.refUrl).hostname.replace(/^www\./, '') : null);
  return name ? { name, url: s.refUrl } : null;
}
export function parseSelection(params: URLSearchParams): Selection {
  const requested = params.get('sources');
  const sources = [...new Set((requested ?? 'an').split(',').filter((s): s is ChamberId => Object.hasOwn(SOURCES, s)))];
  const n = Number(params.get('limit') ?? 10);
  return { sources: sources.length ? sources : ['an'], filters: parseFilters(params), primary: params.get('primary') === '1', limit: Number.isFinite(n) ? Math.min(50, Math.max(1, Math.floor(n))) : 10, view: params.get('view') === 'cards' ? 'cards' : 'list', lang: params.get('lang') === 'en' ? 'en' : 'fr', ref: cleanRef(params.get('ref')), refUrl: cleanRefUrl(params.get('refurl')) };
}
export function serializeSelection(s: Selection): URLSearchParams {
  const p = serializeFilters({ ...s.filters, page: 1 });
  p.set('v', '1'); p.set('sources', s.sources.join(',')); p.set('limit', String(s.limit)); p.set('view', s.view); p.set('lang', s.lang);
  if (s.primary) p.set('primary', '1');
  if (s.ref) p.set('ref', s.ref);
  if (s.refUrl) p.set('refurl', s.refUrl);
  return p;
}
export function selectionUrl(s: Selection, embed = false, origin = 'https://radiodufutur.com'): string {
  return `${origin}/atlas/connect/${embed ? 'embed/' : ''}?${serializeSelection(s)}`;
}
export function iframeCode(s: Selection): string {
  return `<iframe src="${selectionUrl(s, true).replaceAll('&', '&amp;')}" title="Atlas Connect — ${s.lang === 'fr' ? 'sélection de pétitions' : 'petition selection'}" width="100%" height="650" loading="lazy" referrerpolicy="no-referrer" style="border:0;max-width:100%"></iframe>`;
}
export function contextHref(params: URLSearchParams, source: ChamberId): string {
  return selectionUrl({ ...parseSelection(params), sources: [source] });
}
export interface Corpus { id: ChamberId; petitions: Petition[]; byId: Map<string, Petition>; meta: Meta; taxonomy: Theme[]; engine?: SearchEngine }
const cache = new Map<ChamberId, Promise<Corpus>>();
const searches = new Map<ChamberId, Promise<SearchEngine>>();
const facts = new Map<string, Promise<Record<string, Record<string, unknown>>>>();
async function factFile(id: ChamberId, name: string) {
  const key = `${id}:${name}`;
  if (!facts.has(key)) {
    const task = json(id, name); facts.set(key, task); task.catch(() => facts.delete(key));
  }
  return facts.get(key)!;
}
export async function loadPetitionFacts(corpus: Corpus, p: Petition) {
  const [rows, extra] = await Promise.all([
    factFile(corpus.id, `details/${Math.floor(Number(p.id) / corpus.meta.detail_shard)}.json`),
    corpus.id === 'europe' ? factFile(corpus.id, 'extra.json') : Promise.resolve({} as Record<string, Record<string, unknown>>),
  ]);
  return { deadline: rows[p.id]?.l as string | null ?? null, language: extra[p.id]?.language as string | null ?? 'fr' };
}
async function json(id: ChamberId, name: string) {
  const r = await fetch(`${SOURCES[id].base}data/${name}`, { credentials: 'omit', referrerPolicy: 'no-referrer' });
  if (!r.ok) throw new Error(`${id}: ${name} (HTTP ${r.status})`);
  return r.json();
}
export async function loadCorpus(id: ChamberId, search: boolean): Promise<Corpus> {
  if (!cache.has(id)) {
    const task = Promise.all([json(id, 'catalog.json'), json(id, 'meta.json'), json(id, 'taxonomy.json')]).then(([raw, meta, taxonomy]) => {
      const petitions = toPetitions(raw as RawCatalog);
      return { id, petitions, byId: new Map(petitions.map(p => [p.id, p])), meta: meta as Meta, taxonomy: taxonomy as Theme[] };
    });
    cache.set(id, task); task.catch(() => cache.delete(id));
  }
  const corpus = await cache.get(id)!;
  if (search && !searches.has(id)) {
    const task = Promise.all([json(id, 'search.json'), json(id, 'relations.json')]).then(([raw, relations]) => {
      const adjacency = buildAdjacency(parseRelations(relations as RawRelations));
      return createSearch(raw as RawSearch, key => adjacency.get(key) ?? []);
    });
    searches.set(id, task); task.catch(() => searches.delete(id));
  }
  if (search) corpus.engine = await searches.get(id)!;
  return corpus;
}
export function selectCorpus(corpus: Corpus, s: Selection) {
  const result = runQuery(corpus.petitions, corpus.byId, s.filters, s.filters.q ? corpus.engine!.search(s.filters.q) : null).items;
  return s.primary && s.filters.themes.length ? result.filter(p => s.filters.themes.includes(p.themes[0])) : result;
}
export function safeOfficialUrl(p: Petition, meta: Meta): string | null {
  try {
    const url = new URL(officialUrl(p, meta));
    return url.protocol === 'https:' && ['petitions.assemblee-nationale.fr', 'petitions.senat.fr', 'citizens-initiative.europa.eu'].includes(url.hostname) ? url.href : null;
  } catch { return null; }
}
