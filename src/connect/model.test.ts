import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { buildAdjacency, parseRelations, toPetitions, type RawCatalog, type RawRelations, type RawSearch } from '../lib/data';
import { createSearch } from '../lib/search';
import { parseFilters, runQuery } from '../lib/filters';
import { contextHref, iframeCode, partnerOf, parseSelection, safeOfficialUrl, selectCorpus, selectionUrl, serializeSelection, SOURCES, type Corpus } from './model';
import type { ChamberId } from '../lib/chamber';

const read = (dir: string, name: string) => JSON.parse(readFileSync(resolve(import.meta.dirname, '../../', dir, 'public/data', name), 'utf8'));
// Test files are in src/connect/: the existing catalogue lives two levels above src.
function corpus(id: ChamberId): Corpus {
  const dir = id === 'an' ? '' : `${id}/`;
  const petitions = toPetitions(read(dir, 'catalog.json') as RawCatalog);
  const adjacency = buildAdjacency(parseRelations(read(dir, 'relations.json') as RawRelations));
  return { id, petitions, byId: new Map(petitions.map(p => [p.id, p])), meta: read(dir, 'meta.json'), taxonomy: read(dir, 'taxonomy.json'), engine: createSearch(read(dir, 'search.json') as RawSearch, key => adjacency.get(key) ?? []) };
}
describe('Atlas Connect URL contract', () => {
  it('round-trips every existing filter and presentation without loss', () => {
    const s = parseSelection(new URLSearchParams('sources=senat,europe&q=eau&theme=environnement,droits&statut=ouverte,expiree&depuis=2020-01-01&jusqua=2026-12-01&min=10&max=900000&commission=lois&dossier=d-2&tri=hasard&graine=42&view=cards&limit=23&lang=en&primary=1'));
    expect(parseSelection(serializeSelection(s))).toEqual(s);
    expect(new URL(selectionUrl(s, true)).pathname).toBe('/atlas/connect/embed/');
    expect(iframeCode(s)).toContain('&amp;');
    expect(iframeCode(s)).not.toContain('<script');
  });
  it('bounds untrusted parameters and ignores unknown sources / layouts', () => {
    const s = parseSelection(new URLSearchParams('sources=evil,senat,senat&limit=99999&view=<script>&lang=zz&statut=evil'));
    expect(s.sources).toEqual(['senat']); expect(s.limit).toBe(50); expect(s.view).toBe('list'); expect(s.lang).toBe('fr'); expect(s.filters.statuses).toEqual([]);
    expect(parseSelection(new URLSearchParams('limit=NaN')).limit).toBe(10);
  });
  it('retains the source and all filters from an Atlas search', () => {
    const p = new URLSearchParams('q=handicap&theme=sante&statut=ouverte&tri=hasard&graine=17&min=100&commission=lois');
    expect(parseSelection(new URLSearchParams(new URL(contextHref(p, 'senat')).search)).filters).toEqual(parseFilters(p));
  });
  it('carries the optional Atlas local attribution without loss', () => {
    const s = parseSelection(new URLSearchParams('sources=an,senat&theme=environnement&ref=Association%20Eau&refurl=https%3A%2F%2Fexample.org%2F'));
    expect(s.ref).toBe('Association Eau'); expect(s.refUrl).toBe('https://example.org/');
    expect(parseSelection(serializeSelection(s))).toEqual(s);
    expect(iframeCode(s)).toContain('ref=Association+Eau');
    expect(iframeCode(s)).toContain('refurl=https%3A%2F%2Fexample.org%2F');
    expect(partnerOf(s)).toEqual({ name: 'Association Eau', url: 'https://example.org/' });
    expect(partnerOf(parseSelection(new URLSearchParams('sources=an')))).toBe(null);
  });
  it('sanitizes untrusted attribution parameters', () => {
    const s = parseSelection(new URLSearchParams({ ref: '<script>alert(1)</script>', refurl: 'javascript:alert(1)' }));
    expect(s.ref).toBe('scriptalert(1)script'); expect(s.refUrl).toBe(null);
    expect(partnerOf(parseSelection(new URLSearchParams({ refurl: 'javascript:alert(1)' })))).toBe(null);
    expect(partnerOf(parseSelection(new URLSearchParams({ refurl: 'http://example.org' })))).toBe(null);
    expect(parseSelection(new URLSearchParams({ ref: 'a'.repeat(200) })).ref).toHaveLength(80);
    expect(partnerOf(parseSelection(new URLSearchParams({ refurl: 'https://www.example.org/page' })))).toEqual({ name: 'example.org', url: 'https://www.example.org/page' });
  });
});
for (const id of Object.keys(SOURCES) as ChamberId[]) {
  describe(`real ${id} catalogue`, () => {
    const c = corpus(id);
    it('reuses Atlas search, filters and stable ordering', () => {
      for (const params of ['q=eau', 'q=handicap&statut=ouverte', 'theme=environnement&tri=recent', 'tri=hasard&graine=42&min=10', 'tri=soutiens&depuis=2021-01-01']) {
        const s = parseSelection(new URLSearchParams(params));
        const expected = runQuery(c.petitions, c.byId, s.filters, s.filters.q ? c.engine!.search(s.filters.q) : null).items;
        expect(selectCorpus(c, s).map(p => p.id)).toEqual(expected.map(p => p.id));
        expect(selectCorpus(c, parseSelection(serializeSelection(s))).map(p => p.id)).toEqual(expected.map(p => p.id));
      }
    });
    it('keeps static thematic pages primary-family semantics', () => {
      const s = parseSelection(new URLSearchParams('theme=environnement&primary=1&tri=recent'));
      const actual = selectCorpus(c, s);
      expect(actual.length).toBeGreaterThan(0);
      expect(actual.every(p => p.themes[0] === 'environnement')).toBe(true);
      expect(actual).toHaveLength(c.petitions.filter(p => p.themes[0] === 'environnement').length);
    });
    it('provides HTTPS official links for every petition, never arbitrary schemes', () => {
      for (const p of c.petitions) expect(safeOfficialUrl(p, c.meta), `${id}:${p.id}`).toMatch(/^https:\/\//);
      expect(safeOfficialUrl(c.petitions[0], { ...c.meta, url_exceptions: { [c.petitions[0].id]: 'javascript:alert(1)' } })).toBe(null);
    });
  });
}
