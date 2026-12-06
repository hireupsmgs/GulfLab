# Final review

The project checked against the original brief at the end of Phase 10 (3 December 2026). Each item
says how it was checked. ✅ met, ⚠️ met with a caveat, ❌ not met.

## Security

| Requirement                                        | Status | How it was checked                                                                                                                           |
| -------------------------------------------------- | ------ | -------------------------------------------------------------------------------------------------------------------------------------------- |
| No secrets in the frontend                         | ✅     | Source scan for key/token/password patterns; only template placeholders matched. No `.env` file is tracked                                   |
| Only `VITE_` public values, `.env.example`         | ✅     | No other `import.meta.env` or `process.env` reads in `src/`; values validated by Zod in `src/config/env.ts`; `.env.example` ships            |
| No unsanitised `dangerouslySetInnerHTML`           | ✅     | Not used anywhere, nor `innerHTML` or similar, so DOMPurify is not needed                                                                    |
| Security headers                                   | ✅     | CSP, HSTS, X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy, COOP, from one source (`deploy/securityHeaders.ts`) |
| No `eval`                                          | ✅     | CSP has no `unsafe-eval`; Zod's JIT probe is turned off (`jitless`)                                                                          |
| Tokens only in HttpOnly cookies, no `localStorage` | ✅     | No auth exists; no `localStorage`, `sessionStorage`, `document.cookie` or IndexedDB use. Requests send no credentials                        |
| CSRF and rate-limit guidance                       | ✅     | In `docs/SECURITY.md` for the future content API                                                                                             |
| Validate external data                             | ✅     | Every content file and API response passes a Zod schema; unsafe link schemes are rejected                                                    |
| Errors never leak internal details                 | ✅     | Tests plant internal error text and assert it never renders (pages, route errors, content validation messages)                               |
| `npm audit`, pinned versions, few dependencies     | ✅     | 0 vulnerabilities; 286 packages with verified registry signatures; all 33 versions exact; 6 runtime dependencies                             |
| Production build                                   | ✅     | No source maps; no draft copy, mock API or dev gallery in `dist/`; app console output only in development                                    |
| External links                                     | ✅     | Open in a new tab only with `rel="noopener noreferrer"`                                                                                      |

## Quality targets

| Target                  | Status | Result                                                                                                                           |
| ----------------------- | ------ | -------------------------------------------------------------------------------------------------------------------------------- |
| Lighthouse 90+ (all)    | ⚠️     | Desktop 100/100/100/100. Mobile: Accessibility, Best Practices, SEO 100; Performance 84 on Home with the real photos (see below) |
| WCAG AA                 | ✅     | axe-core: 0 violations in tests and in Chrome; manual checks in `docs/RESPONSIVE_QA.md`; text over photos measured               |
| Responsive 320px to 4K  | ✅     | 14 viewport sizes plus phone landscape: no sideways scroll, overflow or clipping                                                 |
| 44px touch targets      | ✅     | All interactive targets at least 44×44px at every width (inline text links exempt)                                               |
| Tests                   | ✅     | 251 tests in 47 files; 99% of lines and 95% of branches covered                                                                  |
| Lint, types, formatting | ✅     | ESLint strict type-checked with no warnings, TypeScript strict, Prettier; pre-commit hook                                        |

**Mobile performance.** The site renders in the browser, so the first screen waits for about
149 kB (compressed) of JavaScript on a throttled phone. With the real hero photo the largest paint
moved from 3.0s to 3.5s and the median score from 89 to 84. Preloading the photo and removing its
fade-in were measured and did not help. Pre-rendering pages to HTML at build time is the change
expected to bring mobile above 90; `zod/mini` and further code splitting would add smaller gains.

## Bugs found and fixed during Phase 10

- A failing `common` content load looped between the loading and error screens thousands of times
  a second. Failed queries now wait for "Try again".
- Open Graph tags were created without their `property` attribute, so they never worked.
- A request cancelled just before a retry pause waited out the pause (up to 2s) anyway.
- With the real hero photo the yellow title failed contrast (2.4:1); the overlay was darkened.

Each has a test that fails if it comes back.

## Code review notes

- **Console output:** three calls, all limited to development builds.
- **TODO / FIXME markers:** none.
- **Unused code:** two never-used exports (`MIN_VIEWPORT_PX`, the `SocialLink` type) were removed.
- **Stale override:** the `minimatch` override for `eslint-plugin-jsx-a11y-x` was removed; version
  0.2.1 of that plugin no longer depends on `minimatch`.
- **Exported prop types** used only in their own file are kept on purpose, for reuse and tests.

## Not done (needs input or a later phase)

- Design exports still missing: logos, textures, section icons, small icons, and 2x versions of the
  ground-investigation photo, header logo and About photo.
- `VITE_SITE_URL` and the LinkedIn, Land Labs and TDH links. Until the site URL is set there is no
  `sitemap.xml`, canonical link or `og:url`.
- Client review of `reviewPending` service copy, draft testimonials and FAQ.
- Arabic content and font, and right-to-left checks.
- Designs for the 11 placeholder pages.
- TypeScript 7 upgrade (deferred: a major release with a new compiler).
- The optional Docker test of the Nginx config was skipped at Phase 8.
- Opening the menu during the first fraction of a second of page load can close it again when the
  page finishes loading (harmless; fixing it means sharing one header between the loading screen
  and the page).
