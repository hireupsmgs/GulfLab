# Content API contract

The website reads all of its text, links and image references from **content namespaces**.
Today they are bundled JSON files in `src/content/<locale>/<namespace>.json`. When
`VITE_API_BASE_URL` is set, the site asks the API first and keeps the bundled files as an
automatic fallback. This document is the contract for whoever builds that API or CMS.

## Endpoints

```
GET {VITE_API_BASE_URL}/content/{locale}/{namespace}
```

| Parameter   | Values today              | Notes                                   |
| ----------- | ------------------------- | --------------------------------------- |
| `locale`    | `en`, `ar`                | Arabic is not live yet (falls back).    |
| `namespace` | `common`, `pages`, `home` | One request per namespace, not per page |

Example: `GET https://cms.example.com/api/v1/content/en/home`

All paths are built in one place, `src/config/endpoints.ts`, so a different URL scheme is a
one-file change.

## Response

- **Status** `200 OK`
- **Header** `Content-Type: application/json` (anything else is rejected)
- **Body**: exactly the same shape as the matching file in `src/content/en/`. Those files
  are the reference examples; the Zod schemas in `src/content/schemas/` are the precise rules.

Key rules the site enforces on every response (invalid responses are discarded):

| Rule                | Detail                                                                  |
| ------------------- | ----------------------------------------------------------------------- |
| Links (`href`)      | Only `/path`, `#anchor`, `https://…`, `tel:…`, `mailto:…`               |
| Images              | `src` must be `/path` or `https://…`; `alt`, `width`, `height` required |
| Text                | Plain strings only. HTML is never rendered                              |
| Dates               | ISO `YYYY-MM-DD` (formatted per visitor locale by the site)             |
| Placeholder content | Sections with `"status": "draft"` are hidden in production builds       |
| Templates           | Strings such as `"{date} \| Company: {source}"` keep their `{tokens}`   |

## Status codes and how the site reacts

| API response                         | Site behaviour                                                                 |
| ------------------------------------ | ------------------------------------------------------------------------------ |
| `200` with valid JSON                | Uses the API content                                                           |
| `404` for a non-default locale       | Requests the same namespace in `en` from the API                               |
| `408`, `429`, `5xx`, network failure | Retries twice with backoff (honours `Retry-After`)                             |
| Any other `4xx`                      | No retry; uses bundled content                                                 |
| Invalid / unsafe JSON                | Discarded; uses bundled content                                                |
| No answer within the time budget     | Uses bundled content (`VITE_API_TIMEOUT_MS`, default 8 s, covers all attempts) |

The visitor always sees a complete page. In development the browser console logs which
namespace fell back and why.

## Requirements for the API

- **HTTPS only** (plain `http://` is accepted only for `localhost` during development).
- **CORS**: allow `GET` from the site's origin(s); no credentials are sent (`credentials: 'omit'`),
  so `Access-Control-Allow-Credentials` is not needed.
- **No authentication** for these public endpoints. Never expose private data here: anything
  the API returns is visible to every visitor.
- **Caching** (recommended): `Cache-Control: public, max-age=300, stale-while-revalidate=600`
  plus an `ETag`. The site also caches each namespace in memory for 5 minutes.
- **Content Security Policy**: the API origin must be added to the site's `connect-src`
  (configured with the hosting headers, Phase 8).

## Trying it locally

The dev server includes a mock of this API (`vite/devMockContentApi.ts`, never built for
production) that serves the bundled JSON:

```bash
# Windows PowerShell
$env:VITE_API_BASE_URL = "http://localhost:5174/__mock-api"; npx vite --port 5174
```

Simulate problems, then reload the page:

| URL                               | Behaviour                                |
| --------------------------------- | ---------------------------------------- |
| `/__mock-api/__scenario/normal`   | Serves the bundled JSON                  |
| `/__mock-api/__scenario/slow`     | 3 s delay (within budget: API content)   |
| `/__mock-api/__scenario/timeout`  | 12 s delay (fallback to bundled content) |
| `/__mock-api/__scenario/fail-503` | Always `503` (retries, then fallback)    |
| `/__mock-api/__scenario/invalid`  | Invalid body (validation fallback)       |
