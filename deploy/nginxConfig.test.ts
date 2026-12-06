/// <reference types="node" />
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROUTES } from '../src/app/routes';
import { renderAppRoutesConf, renderSecurityHeadersConf } from './nginxConfig';
import { buildSecurityHeaders } from './securityHeaders';

const NGINX_DIR = path.join(import.meta.dirname, 'nginx');
const read = (file: string) => readFileSync(path.join(NGINX_DIR, file), 'utf8');
const HEADERS_INCLUDE = '/etc/nginx/snippets/gulf-labs/security-headers.conf';

describe('renderSecurityHeadersConf', () => {
  it('emits one "add_header … always" per header, escaping quotes', () => {
    const conf = renderSecurityHeadersConf({ 'X-Test': 'a "quoted" value', 'X-Two': 'b' });

    expect(conf).toContain('add_header X-Test "a \\"quoted\\" value" always;');
    expect(conf).toContain('add_header X-Two "b" always;');
  });
});

describe('renderAppRoutesConf', () => {
  it('serves every route except "/" via index.html, allowing a trailing slash', () => {
    const conf = renderAppRoutesConf(['/', '/news', '/who-we-are'], HEADERS_INCLUDE);

    expect(conf).toContain('location ~ ^/(news|who-we-are)/?$ {');
    expect(conf).toContain('try_files /index.html =404;');
    expect(conf).toContain(`include ${HEADERS_INCLUDE};`);
  });
});

describe('committed Nginx files', () => {
  it('app-routes.conf matches src/app/routes.ts (run `npm run nginx:config` if this fails)', () => {
    expect(read('app-routes.conf')).toBe(
      renderAppRoutesConf(Object.values(ROUTES), HEADERS_INCLUDE),
    );
  });

  it('security-headers.conf contains every header from deploy/securityHeaders.ts', () => {
    const conf = read('security-headers.conf');

    for (const name of Object.keys(buildSecurityHeaders({ https: true }))) {
      expect(conf, `missing ${name}`).toMatch(new RegExp(`^add_header ${name} ".+" always;$`, 'm'));
    }
  });

  it('re-includes the security headers in every location that sets its own add_header', () => {
    // Nginx drops inherited add_header directives in a block that defines its own.
    const blocks = read('gulf-labs.conf').match(/location [^{]+\{[^}]*\}/g) ?? [];
    const withHeaders = blocks.filter((block) => block.includes('add_header'));

    expect(withHeaders.length).toBeGreaterThan(3);
    for (const block of withHeaders) {
      expect(block, block.split('\n')[0]).toContain(`include ${HEADERS_INCLUDE};`);
    }
  });

  it('caches hashed assets forever, images for a week and HTML never', () => {
    const conf = read('gulf-labs.conf');

    expect(conf).toMatch(/location \^~ \/assets\/[\s\S]*?max-age=31536000, immutable/);
    expect(conf).toMatch(/location \^~ \/images\/[\s\S]*?max-age=604800/);
    expect(conf).toMatch(/location = \/index\.html[\s\S]*?"no-cache"/);
  });

  it('returns real 404s for unknown paths and hides dotfiles and the server version', () => {
    const conf = read('gulf-labs.conf');

    expect(conf).toContain('error_page 404 /index.html;');
    expect(conf).toMatch(/location \/ \{[\s\S]*?try_files \$uri =404;/);
    expect(conf).toMatch(/location ~ \/\\\. \{\s*return 404;/);
    expect(conf).toContain('server_tokens off;');
  });
});
