/// <reference types="vitest/config" />
import { fileURLToPath, URL } from 'node:url';
import react from '@vitejs/plugin-react';
import { visualizer } from 'rollup-plugin-visualizer';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import { buildSecurityHeaders } from './deploy/securityHeaders.ts';
import { BASE_PATH } from './src/config/basePath.ts';
import { devMockContentApi } from './vite/devMockContentApi.ts';
import { seoFiles } from './vite/seoFiles.ts';
import { stripDraftContent } from './vite/stripDraftContent.ts';

/** The Latin subset of Inter covers the English UI; preloading it avoids a late font swap. */
const PRELOAD_FONT_PATTERN = /inter-latin-wght-normal-[\w-]+\.woff2$/;

/** Injects <link rel="preload"> for the hashed primary font file in production builds. */
function preloadPrimaryFont(): Plugin {
  let base = '/';
  return {
    name: 'gulf-labs:preload-primary-font',
    apply: 'build',
    configResolved(config) {
      base = config.base;
    },
    transformIndexHtml: {
      order: 'post',
      handler(_html, ctx) {
        const fontFile = Object.keys(ctx.bundle ?? {}).find((file) =>
          PRELOAD_FONT_PATTERN.test(file),
        );
        if (!fontFile) return [];
        return [
          {
            tag: 'link',
            attrs: {
              rel: 'preload',
              href: `${base}${fontFile}`,
              as: 'font',
              type: 'font/woff2',
              crossorigin: '',
            },
            injectTo: 'head', // after <meta charset>, still before the body
          },
        ];
      },
    },
  };
}

export default defineConfig(({ mode }) => {
  const {
    VITE_API_BASE_URL,
    VITE_QUOTE_API_URL,
    VITE_CONTACT_API_URL,
    VITE_CHAT_API_URL,
    VITE_SITE_URL,
  } = loadEnv(mode, process.cwd(), 'VITE_');
  return {
    base: BASE_PATH, // '/GulfLaboratories/': the folder the site is served from
    plugins: [
      react(),
      preloadPrimaryFont(),
      // Production builds only: placeholder ("draft") content sections never ship.
      stripDraftContent(),
      // Production builds only: robots.txt, plus sitemap.xml when VITE_SITE_URL is set.
      seoFiles(VITE_SITE_URL),
      // Dev server only: a local stand-in for the content API (see vite/devMockContentApi.ts).
      devMockContentApi(fileURLToPath(new URL('./src/content', import.meta.url))),
      // `npm run analyze` builds with --mode analyze and writes stats.html (gitignored).
      mode === 'analyze' &&
        visualizer({ filename: 'stats.html', gzipSize: true, brotliSize: true, open: false }),
    ],
    // `npm run preview` serves the production build with the real security headers (minus
    // HTTPS-only ones), so CSP problems show up locally before deployment.
    preview: {
      headers: buildSecurityHeaders({
        apiBaseUrl: VITE_API_BASE_URL,
        connectUrls: [VITE_QUOTE_API_URL, VITE_CONTACT_API_URL, VITE_CHAT_API_URL],
        https: false,
      }),
    },
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    css: {
      // Lightning CSS ships with Vite; it compiles @custom-media and adds vendor prefixes
      // for the browsers implied by build.target.
      transformer: 'lightningcss',
      lightningcss: {
        drafts: { customMedia: true },
      },
    },
    test: {
      environment: 'jsdom',
      setupFiles: ['./src/tests/setup.ts'],
      include: ['src/**/*.{test,spec}.{ts,tsx}', 'deploy/**/*.test.ts', 'vite/**/*.test.ts'],
      css: { modules: { classNameStrategy: 'non-scoped' } },
      // Reported only (`npm run test:coverage`); no threshold fails the build.
      coverage: {
        provider: 'v8',
        reportsDirectory: './coverage',
        reporter: ['text', 'html'],
        include: ['src/**/*.{ts,tsx}', 'deploy/**/*.ts', 'vite/**/*.ts'],
        exclude: [
          '**/*.test.{ts,tsx}',
          '**/*.d.ts',
          'src/tests/**',
          'src/dev/**',
          'src/types/**',
          'src/main.tsx',
        ],
      },
    },
  };
});
