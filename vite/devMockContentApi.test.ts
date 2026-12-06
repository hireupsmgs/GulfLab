import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Plugin, ViteDevServer } from 'vite';
import { devMockContentApi } from './devMockContentApi';

type Middleware = (req: { url?: string }, res: FakeResponse) => void;

interface FakeResponse {
  statusCode: number;
  headers: Record<string, string>;
  setHeader: (name: string, value: string) => void;
  end: (body?: string) => void;
}

const CONTENT_DIR = path.resolve(import.meta.dirname, '../src/content');

/** Registers the plugin on a stand-in dev server and returns a `GET path` helper. */
function startMockApi() {
  let middleware: Middleware | undefined;
  const server = {
    middlewares: {
      use: (mount: string, handler: Middleware) => {
        expect(mount).toBe('/__mock-api');
        middleware = handler;
      },
    },
    config: { logger: { info: vi.fn() } },
  } as unknown as ViteDevServer;

  const plugin: Plugin = devMockContentApi(CONTENT_DIR);
  (plugin.configureServer as (server: ViteDevServer) => void)(server);

  return (url: string) =>
    new Promise<{ status: number; body: string; headers: Record<string, string> }>((resolve) => {
      const res: FakeResponse = {
        statusCode: 0,
        headers: {},
        setHeader(name, value) {
          this.headers[name.toLowerCase()] = value;
        },
        end(body = '') {
          resolve({ status: this.statusCode, body, headers: this.headers });
        },
      };
      middleware?.({ url }, res);
    });
}

describe('devMockContentApi', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('runs on the dev server only, never in builds', () => {
    expect(devMockContentApi(CONTENT_DIR).apply).toBe('serve');
  });

  it('serves a namespace’s JSON, uncached', async () => {
    const get = startMockApi();

    const response = await get('/content/en/common');

    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toBe('application/json');
    expect(response.headers['cache-control']).toBe('no-store');
    expect(JSON.parse(response.body)).toHaveProperty('site');
  });

  it.each(['/content/en/missing', '/content/xx/common'])('answers 404 for %s', async (url) => {
    const get = startMockApi();

    expect((await get(url)).status).toBe(404);
  });

  it.each(['/content/en/../../package', '/content/EN/common', '/secrets', '/content/en'])(
    'rejects paths outside /content/<locale>/<namespace> (%s)',
    async (url) => {
      const get = startMockApi();

      const response = await get(url);

      expect(response.status).toBe(404);
      expect(response.body).toBe('');
    },
  );

  it('switches scenarios: 503 failures and invalid content', async () => {
    const get = startMockApi();

    expect(JSON.parse((await get('/__scenario/fail-503')).body)).toEqual({ scenario: 'fail-503' });
    expect((await get('/content/en/common')).status).toBe(503);

    await get('/__scenario/invalid');
    expect(await get('/content/en/common')).toMatchObject({
      status: 200,
      body: '{"site":{"name":42}}',
    });

    await get('/__scenario/normal');
    expect(JSON.parse((await get('/content/en/common')).body)).toHaveProperty('site');
  });

  it('delays responses in the slow scenario', async () => {
    const get = startMockApi();
    await get('/__scenario/slow');
    vi.useFakeTimers();

    let settled = false;
    const request = get('/content/en/pages').then((response) => {
      settled = true;
      return response;
    });
    await vi.advanceTimersByTimeAsync(2_999);
    expect(settled).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    vi.useRealTimers();

    expect((await request).status).toBe(200);
  });

  it('refuses unknown scenarios', async () => {
    const get = startMockApi();

    const response = await get('/__scenario/drop-database');

    expect(response.status).toBe(400);
    expect(JSON.parse(response.body)).toEqual({ error: 'unknown scenario' });
  });
});
