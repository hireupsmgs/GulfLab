import { readFile } from 'node:fs/promises';
import path from 'node:path';
import type { Plugin } from 'vite';

/**
 * DEV-ONLY mock of the content API (docs/CONTENT_API.md), registered by `vite` dev server only
 * (`apply: 'serve'`), never in builds. It serves src/content/<locale>/<namespace>.json at
 *   GET /__mock-api/content/<locale>/<namespace>
 * Point the app at it with VITE_API_BASE_URL=http://localhost:<port>/__mock-api.
 *
 * It also accepts the quote and contact forms and the chat (docs/FORMS_AND_CHAT_API.md), nothing is stored:
 *   POST /__mock-api/quote   POST /__mock-api/contact   POST /__mock-api/chat
 *
 * Switch behaviour to test failure handling (then reload the page):
 *   GET /__mock-api/__scenario/<normal|slow|timeout|fail-503|invalid>
 */

const SCENARIOS = {
  normal: { delayMs: 0 },
  slow: { delayMs: 3_000 }, // within the 8s budget: API content arrives late
  timeout: { delayMs: 12_000 }, // beyond the budget: app falls back to local JSON
  'fail-503': { delayMs: 0, status: 503 },
  invalid: { delayMs: 0, body: '{"site":{"name":42}}' },
} as const satisfies Record<string, { delayMs: number; status?: number; body?: string }>;

type Scenario = keyof typeof SCENARIOS;

const CONTENT_PATH = /^\/content\/([a-z]{2})\/([a-z]+)$/; // strict: no path traversal possible
const SCENARIO_PATH = /^\/__scenario\/([\w-]+)$/;
const POST_PATHS = ['/quote', '/contact', '/chat'];
/** Long enough to see the "sending" and "typing" states. */
const POST_DELAY_MS = 1_200;
const HTTP_OK = 200;
const HTTP_BAD_REQUEST = 400;
const HTTP_NOT_FOUND = 404;

export function devMockContentApi(contentDir: string): Plugin {
  let scenario: Scenario = 'normal';

  return {
    name: 'gulf-labs:dev-mock-content-api',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__mock-api', (req, res) => {
        const pathname = new URL(req.url ?? '/', 'http://localhost').pathname;
        const send = (status: number, body = '') => {
          res.statusCode = status;
          res.setHeader('Content-Type', 'application/json');
          res.setHeader('Cache-Control', 'no-store');
          res.end(body);
        };

        const scenarioMatch = SCENARIO_PATH.exec(pathname);
        if (scenarioMatch) {
          const requested = scenarioMatch[1];
          if (requested in SCENARIOS) {
            scenario = requested as Scenario;
            server.config.logger.info(`[mock-api] scenario: ${scenario}`);
            send(HTTP_OK, JSON.stringify({ scenario }));
          } else {
            send(HTTP_BAD_REQUEST, '{"error":"unknown scenario"}');
          }
          return;
        }

        if (req.method === 'POST' && POST_PATHS.includes(pathname)) {
          const { delayMs, ...outcome }: { delayMs: number; status?: number; body?: string } =
            SCENARIOS[scenario];
          req.resume();
          setTimeout(() => {
            const answer =
              pathname === '/chat'
                ? '{"reply":"[Development mock] Your question arrived.","conversationId":"mock-1"}'
                : '{"ok":true}';
            send(outcome.status ?? HTTP_OK, outcome.body ?? answer);
          }, delayMs + POST_DELAY_MS);
          return;
        }

        const contentMatch = CONTENT_PATH.exec(pathname);
        if (!contentMatch) {
          send(HTTP_NOT_FOUND);
          return;
        }
        const [, locale = '', namespace = ''] = contentMatch;
        const behaviour: { delayMs: number; status?: number; body?: string } = SCENARIOS[scenario];

        setTimeout(() => {
          if (behaviour.status) {
            send(behaviour.status);
          } else if (behaviour.body) {
            send(HTTP_OK, behaviour.body);
          } else {
            readFile(path.join(contentDir, locale, `${namespace}.json`), 'utf8')
              .then((body) => {
                send(HTTP_OK, body);
              })
              .catch(() => {
                send(HTTP_NOT_FOUND);
              });
          }
        }, behaviour.delayMs);
      });
    },
  };
}
