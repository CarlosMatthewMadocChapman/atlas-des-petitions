import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
const root = resolve(import.meta.dirname, '..');
const read = name => readFileSync(resolve(root, name.replace(/^atlas-des-petitions\//, '')), 'utf8');
describe('Connect publication safeguards', () => {
  it('rebuilds Connect after all three corpus builds without emptying their output', () => {
    const script = read('atlas-des-petitions/scripts/build-site.mjs');
    expect(script.lastIndexOf('vite.connect.config.ts')).toBeGreaterThan(script.lastIndexOf('scripts/prerender.mjs'));
    expect(read('atlas-des-petitions/vite.connect.config.ts')).toContain('emptyOutDir: false');
  });
  it('has a real cross-origin demonstration, no invented partner', () => {
    const html = read('atlas-des-petitions/public/connect-demo/index.html');
    expect(html).toContain('https://radiodufutur.com/atlas/connect/embed/');
    expect(html).toContain('n’impliquent aucun partenariat');
    expect(html).not.toContain('<script');
  });
  it('lists only verified integrations with HTTPS URLs in the gallery', async () => {
    const { INTEGRATIONS } = await import('../src/connect/integrations.ts');
    expect(INTEGRATIONS.length).toBeGreaterThan(0);
    for (const integration of INTEGRATIONS) {
      expect(integration.url).toMatch(/^https:\/\//);
      expect(integration.description.fr.length).toBeGreaterThan(0);
      expect(integration.description.en.length).toBeGreaterThan(0);
    }
  });
  // The host rules live outside the public mirror. Their absence there is expected.
  let headers;
  try { headers = read('../public/.htaccess'); } catch { /* standalone public repository */ }
  it.skipIf(!headers)('limits the framing exception to the exact public embed route', () => {
    const match = headers.match(/SetEnvIf Request_URI "([^"]+)" atlas_connect_embed/);
    const allowed = new RegExp(match[1]);
    for (const route of ['/atlas/connect/embed/', '/atlas/connect/embed/index.html']) expect(allowed.test(route)).toBe(true);
    for (const route of ['/atlas/', '/atlas/connect/', '/atlas/connect/embed/other.html', '/ui/', '/atlas/connect/embedding/']) expect(allowed.test(route)).toBe(false);
    expect(headers).toContain('Header always set X-Frame-Options "SAMEORIGIN" env=!atlas_connect_embed');
    expect(headers).toContain("frame-ancestors 'self'; upgrade-insecure-requests\" env=!atlas_connect_embed");
    expect(headers).toContain("form-action 'none'; frame-ancestors *;");
  });
});
