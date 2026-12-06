# Security

How the Gulf Laboratories website is protected, and the rules to keep when adding features.
Header and hosting details: [DEPLOYMENT.md](DEPLOYMENT.md). Content API rules: [CONTENT_API.md](CONTENT_API.md).

## What is in place

| Area               | Protection                                                                                                                                                             |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Secrets            | None in the frontend. `.env*` files are git-ignored (except `.env.example`); only public `VITE_` values exist and are validated at startup                             |
| XSS                | All text renders as text. `dangerouslySetInnerHTML` is banned by lint (would require DOMPurify + review). Strict CSP: no inline scripts, no `eval`                     |
| Content / API data | Every response is validated with Zod; links allow only `/`, `#`, `https:`, `tel:`, `mailto:` (no `javascript:` or `data:`); invalid data falls back to bundled content |
| External links     | Open in a new tab with `rel="noopener noreferrer"` and a screen-reader notice                                                                                          |
| Network            | API requests send no cookies or credentials, accept JSON only, have a time budget and safe retries; error messages never include response bodies                       |
| Errors             | Error boundaries show generic copy only; details go to the console in development, never the UI                                                                        |
| Headers            | CSP, HSTS, `X-Content-Type-Options`, `X-Frame-Options`, Referrer-Policy, Permissions-Policy, COOP (single source: `deploy/securityHeaders.ts`)                         |
| Hosting            | HTTPS only, no server version, no directory listings, dotfiles blocked, `GET`/`HEAD` only, real 404s                                                                   |
| Build              | No source maps in production; dev-only code (gallery, mock API) and draft content are excluded from `dist/`                                                            |
| Dependencies       | 6 runtime packages, exact versions pinned (`save-exact`), lockfile committed, `npm run security:audit` (vulnerabilities + registry signatures)                         |

Last audit (Phase 8): **0 vulnerabilities**, 278 packages with verified registry signatures.

## Cookies, consent and storage

- The site currently sets **no cookies** and uses **no analytics or tracking**, so no cookie
  banner is required. If analytics are added, add a consent banner **first** and load the
  analytics script only after consent; add its domains to the CSP.
- **Never store sensitive data in `localStorage` / `sessionStorage`**: any script on the page can
  read them.
- **Authentication tokens** (if login is ever added) must be **`HttpOnly; Secure; SameSite=Lax`**
  (or `Strict`) cookies **set by the server**. The frontend never reads or writes them.

## Rules for future features

### Forms (e.g. a contact form)

1. Validate on the client with Zod for usability **and again on the server** (the server is the
   real boundary).
2. Protect against CSRF: `SameSite` cookies plus a CSRF token (synchroniser or double-submit)
   for any cookie-authenticated request; check `Origin`/`Referer` on the server.
3. Rate-limit submissions on the server (and enable the `limit_req` lines in the Nginx config),
   and add bot protection (honeypot field and/or a privacy-friendly challenge).
4. Allow the form's endpoint in CSP `form-action` / `connect-src`. `POST` is currently refused by
   the Nginx config: route form submissions to the API host, not the static site.
5. Never echo submitted values back as HTML.

### Rich text from a CMS

Prefer structured blocks (paragraph, list, link…) rendered as React elements. If raw HTML is
unavoidable, sanitise it with **DOMPurify** (strict allow-list) and get a security review before
lifting the `dangerouslySetInnerHTML` lint ban for that one component.

### Third-party scripts, fonts or embeds

Each one widens the CSP and the attack surface. Self-host where possible (as with the Inter font),
add only the exact origin to the matching CSP directive, and prefer `sandbox`ed iframes.

### Dependencies

Justify every new package (purpose, size, maintenance), pin its exact version, and run
`npm run security:audit` before merging. Re-run the audit regularly (e.g. monthly) and on every
dependency update.

## Reporting a vulnerability

Report suspected issues privately to the site owner (Gulf Laboratories / Mannai IT security
contact), not in public issue trackers. Consider publishing a `/.well-known/security.txt` with
that contact once it is confirmed.
