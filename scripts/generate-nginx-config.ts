/**
 * Writes the generated Nginx snippets into deploy/nginx/.
 *
 *   npm run nginx:config
 *
 * Run again after changing routes (src/app/routes.ts), security headers
 * (deploy/securityHeaders.ts) or VITE_API_BASE_URL (its origin is added to the CSP).
 * Reads VITE_API_BASE_URL from the environment or .env.production, like `vite build`.
 */
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadEnv } from 'vite';
import { ROUTES } from '../src/app/routes.ts';
import { renderAppRoutesConf, renderSecurityHeadersConf } from '../deploy/nginxConfig.ts';
import { buildSecurityHeaders } from '../deploy/securityHeaders.ts';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = path.join(ROOT, 'deploy/nginx');
/** Where docs/DEPLOYMENT.md tells you to copy the snippets on the server. */
export const SERVER_SNIPPET_DIR = '/etc/nginx/snippets/gulf-labs';

const { VITE_API_BASE_URL } = loadEnv('production', ROOT, 'VITE_');
const headers = buildSecurityHeaders({ apiBaseUrl: VITE_API_BASE_URL, https: true });

await writeFile(path.join(OUT_DIR, 'security-headers.conf'), renderSecurityHeadersConf(headers));
await writeFile(
  path.join(OUT_DIR, 'app-routes.conf'),
  renderAppRoutesConf(Object.values(ROUTES), `${SERVER_SNIPPET_DIR}/security-headers.conf`),
);

console.warn(
  `Wrote deploy/nginx/security-headers.conf and app-routes.conf` +
    (VITE_API_BASE_URL ? ` (API origin allowed in CSP)` : ` (no API configured)`),
);
