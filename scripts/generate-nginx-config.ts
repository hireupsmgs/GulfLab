/**
 * Writes the generated Nginx snippets into deploy/nginx/.
 *
 *   npm run nginx:config
 *
 * Run again after changing routes (src/app/routes.ts), security headers
 * (deploy/securityHeaders.ts) or the VITE_*_URL API addresses (their origins are added to the CSP).
 * Reads them from the environment or .env.production, like `vite build`.
 */
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadEnv } from 'vite';
import { LOCALIZED_PATHS } from '../src/app/routes.ts';
import { renderAppRoutesConf, renderSecurityHeadersConf } from '../deploy/nginxConfig.ts';
import { buildSecurityHeaders } from '../deploy/securityHeaders.ts';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = path.join(ROOT, 'deploy/nginx');
/** Where docs/DEPLOYMENT.md tells you to copy the snippets on the server. */
export const SERVER_SNIPPET_DIR = '/etc/nginx/snippets/gulf-labs';

const { VITE_API_BASE_URL, VITE_QUOTE_API_URL, VITE_CONTACT_API_URL, VITE_CHAT_API_URL } = loadEnv(
  'production',
  ROOT,
  'VITE_',
);
const headers = buildSecurityHeaders({
  apiBaseUrl: VITE_API_BASE_URL,
  connectUrls: [VITE_QUOTE_API_URL, VITE_CONTACT_API_URL, VITE_CHAT_API_URL],
  https: true,
});

await writeFile(path.join(OUT_DIR, 'security-headers.conf'), renderSecurityHeadersConf(headers));
await writeFile(
  path.join(OUT_DIR, 'app-routes.conf'),
  renderAppRoutesConf(LOCALIZED_PATHS, `${SERVER_SNIPPET_DIR}/security-headers.conf`),
);

console.warn(
  `Wrote deploy/nginx/security-headers.conf and app-routes.conf` +
    (VITE_API_BASE_URL ? ` (API origin allowed in CSP)` : ` (no API configured)`),
);
