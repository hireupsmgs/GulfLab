# Gulf Laboratories website

The public website for Gulf Laboratories Co. WLL, built from the approved Figma design. It is a
React single-page app: all text and images come from validated content files (or a content API),
so copy can change without touching components.

The Home page is complete. The other 11 pages show a "coming soon" placeholder until they are
designed.

## Stack

| Area    | Choice                                                           |
| ------- | ---------------------------------------------------------------- |
| UI      | React 19, TypeScript 6 (strict), CSS Modules with design tokens  |
| Build   | Vite 8 (Lightning CSS)                                           |
| Routing | React Router 8 (data router, one lazy-loaded chunk per page)     |
| Data    | TanStack Query 5 for content loading and caching                 |
| Content | Zod 4 schemas validate every content file and API response       |
| Tests   | Vitest 5, Testing Library, jsdom, axe-core                       |
| Quality | ESLint 10 (strict type-checked, jsx-a11y), Prettier, Husky hooks |
| Hosting | Static files behind Nginx (config generated from `deploy/`)      |

Runtime dependencies are kept to six packages; versions are pinned exactly.

## Requirements

- Node.js 26 (see `.nvmrc`; at least 20.19 works) and npm.
- Google Chrome, only for running Lighthouse locally.

## Getting started

```powershell
nvm use 26
npm ci
copy .env.example .env.local
npm run dev
```

The site runs at <http://localhost:5173/GulfLaboratories/> (the folder is set in
`src/config/basePath.ts`). With no API configured it reads the bundled JSON in
`src/content/`. In development a component gallery is available at `/__gallery`.

## Environment variables

Set these in `.env.local` (never committed). Only `VITE_` variables exist: they are compiled into
the public bundle, so **never put secrets, keys or tokens here**. Values are validated at start-up
(`src/config/env.ts`) and an invalid value stops the app with a message naming the variable.

| Variable               | Default | Purpose                                                                                     |
| ---------------------- | ------- | ------------------------------------------------------------------------------------------- |
| `VITE_API_BASE_URL`    | empty   | Content API base URL. Empty = use the bundled JSON only.                                    |
| `VITE_QUOTE_API_URL`   | empty   | Receives the quote form ([docs](docs/FORMS_AND_CHAT_API.md)). Empty = offers email.         |
| `VITE_CONTACT_API_URL` | empty   | Receives the contact form ([docs](docs/FORMS_AND_CHAT_API.md)). Empty = offers email.       |
| `VITE_CHAT_API_URL`    | empty   | Chat assistant ([docs](docs/FORMS_AND_CHAT_API.md)). Empty = shows contact details.         |
| `VITE_API_TIMEOUT_MS`  | `8000`  | Total time budget for an API request, retries included.                                     |
| `VITE_DEFAULT_LOCALE`  | `en`    | Content language: `en` or `ar`.                                                             |
| `VITE_SITE_URL`        | empty   | Public site URL including its folder. Turns on canonical links, `og:url` and `sitemap.xml`. |

## Scripts

| Command                  | What it does                                                                |
| ------------------------ | --------------------------------------------------------------------------- |
| `npm run dev`            | Dev server with hot reload and the mock content API                         |
| `npm run build`          | Type-check, then build to `dist/` (drafts stripped, robots/sitemap emitted) |
| `npm run preview`        | Serve `dist/` with the production security headers                          |
| `npm test`               | Run all tests once                                                          |
| `npm run test:watch`     | Tests in watch mode                                                         |
| `npm run test:coverage`  | Tests with a coverage report in `coverage/`                                 |
| `npm run lint`           | ESLint, failing on any warning                                              |
| `npm run typecheck`      | TypeScript project check                                                    |
| `npm run format`         | Prettier: format everything (`format:check` to check only)                  |
| `npm run images`         | Turn design exports into responsive WebP files and favicons                 |
| `npm run nginx:config`   | Regenerate the Nginx config from `deploy/`                                  |
| `npm run analyze`        | Build and write a bundle-size report to `stats.html`                        |
| `npm run security:audit` | `npm audit` plus registry signature checks                                  |

A pre-commit hook runs ESLint and Prettier on staged files.

## Project layout

```text
src/
  app/          router, routes, layout shell, providers, query client
  pages/        page components (Home, placeholder, 404, error states)
  sections/     the Home page sections, in design order
  components/   shared UI (common/) and page frame pieces (layout/: header, footer, section)
  content/      JSON content per locale, Zod schemas, mappers, loaders
  services/     content service and the HTTP client
  hooks/        useContent, page meta, media queries
  config/       env validation, constants, breakpoints, endpoints
  styles/       tokens, reset, global and typography CSS, custom media queries
  tests/        test setup and helpers (axe checks, providers)
vite/           Vite plugins: dev mock API, draft stripping, robots.txt and sitemap
deploy/         security headers (single source) and the Nginx config generator
scripts/        image optimisation, favicons, Nginx config generation
docs/           content API, deployment, security, QA results
public/images/  generated images (do not edit by hand)
design-src/     raw design exports for `npm run images` (git-ignored)
```

## How content works

Content is split into namespaces: `common` (header, footer, shared labels), `pages` (titles and
descriptions per route) and `home`. Each namespace has:

1. a JSON file per locale in `src/content/<locale>/<namespace>.json`;
2. a Zod schema in `src/content/schemas/` that rejects anything malformed or unsafe;
3. a mapper in `src/content/mappers/` that turns the validated data into what components use.

Components read content with `useContent('common.footer')` or `useContentNamespace('home')`.

If `VITE_API_BASE_URL` is set, content is requested from `{base}/content/{locale}/{namespace}`
(see [docs/CONTENT_API.md](docs/CONTENT_API.md)). If the API fails, is slow or returns invalid
data, the bundled JSON is used instead, so the page always renders, and never with unvalidated
content. A missing Arabic file falls back to English.

**Languages.** The URL decides the language: English pages have no prefix (`/drilling`), Arabic
ones start with `/ar` (`/ar/drilling`); see `src/config/localePath.ts`. Content links are written
without a prefix and `SmartLink` adds it. The last language used is kept in `localStorage` and
applied when an unprefixed URL is opened. When you add or change English text, change the Arabic
file too: `src/content/arabicContent.test.ts` fails if a field is missing or left in English.

**Drafts.** A section with `"status": "draft"` shows in development only and is removed from
production builds. Items with `"reviewPending": true` hold copy written by the development team
that the client still needs to approve.

**Text casing.** Text is stored in sentence case; CSS capitalises it where the design does.

## Common tasks

**Edit text or images on an existing page.** Change the JSON in `src/content/en/`. The schema tests
(`npm test`) catch mistakes. Image paths must point at files in `public/images/`.

**Add design images.** Put the export in `design-src/manual/` with the source name listed in
`scripts/optimize-images.mjs`, then run `npm run images`. It writes WebP files at the listed widths
to `public/images/` and warns if an export is too small for its largest size.

**Add a page.**

1. Add its path to `ROUTES` in `src/app/routes.ts`.
2. Add its title, description and heading to `routes` in `src/content/en/pages.json`.
3. Either list it in `PLACEHOLDER_PAGES` (shows "coming soon", kept out of search results) or give
   it its own lazy-loaded component in `src/app/router.tsx`.

**Add a Home section.**

1. Extend the schema in `src/content/schemas/home.ts`, the mapper and `src/content/en/home.json`.
2. Build the component in `src/sections/home/` using `Section`, `SectionHeading` and the shared
   components.
3. Place it in `src/pages/HomePage.tsx` and add a test next to it.

## Quality checks

Run these before opening a pull request; they should all pass:

```powershell
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build
```

- **Tests:** 251 tests across components, pages, content, the HTTP client, Vite plugins and the
  deployment config. Coverage is about 99% of lines.
- **Accessibility:** axe-core runs over whole pages in the test suite (WCAG 2.2 AA). Manual checks
  (text spacing, 200% zoom, high contrast, reduced motion, touch targets) are recorded in
  [docs/RESPONSIVE_QA.md](docs/RESPONSIVE_QA.md).
- **Performance:** last Lighthouse results and how to reproduce them are in the same document.

## Deployment and security

- [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md): building, installing the Nginx config, caching,
  app routes with real 404s, and post-deploy checks.
- [docs/SECURITY.md](docs/SECURITY.md): security headers and Content Security Policy, secrets
  policy, guidance for the content API (CSRF, rate limits, cookies).
- [docs/CONTENT_API.md](docs/CONTENT_API.md): the API contract the site expects.
- [docs/FINAL_REVIEW.md](docs/FINAL_REVIEW.md): the project checked against the original brief,
  and what is still open.

Security headers are defined once in `deploy/securityHeaders.ts` and used by both `npm run preview`
and the generated Nginx config.

## Open items

- **Design exports still needed:** logos, textures, the seven section icons, the mic, LinkedIn and
  map-pin icons, a 2x ground-investigation photo, a 2x header logo and a 2x About photo.
- **Real URLs:** `VITE_SITE_URL`, and the LinkedIn, Land Labs and TDH links in `common.json`.
- **Content review:** service descriptions marked `reviewPending`; draft testimonials and FAQ.
- **Arabic:** content, an Arabic font, and right-to-left checks (the menu slide direction).
- **Mobile performance:** Home scores about 84 on Lighthouse mobile. Pre-rendering pages to HTML
  at build time is the change most likely to lift it above 90.
- **Pages:** 11 pages are placeholders until their designs are ready.
