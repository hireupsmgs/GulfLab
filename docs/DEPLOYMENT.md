# Deployment (Nginx)

The site is a static single-page app: `npm run build` produces `dist/`, which any web server can
host. This guide covers **Nginx** (the current host). Everything host-specific lives in
`deploy/`, generated from the same sources the app uses, so a future move (CDN, another
server) means generating a different config, not rewriting rules.

## 1. Build

```bash
npm ci                      # exact versions from package-lock.json
cp .env.example .env.production   # then set VITE_SITE_URL, and VITE_API_BASE_URL if a CMS exists
npm run images              # optimised images → public/images (commit the output)
npm run build               # type-checks, then writes dist/
npm run nginx:config        # regenerates deploy/nginx/*.conf snippets (see §3)
```

`.env.production` holds **public** values only (they end up in the JavaScript). Never put
secrets there. Production builds automatically drop content marked `"status": "draft"`.

Check the build locally with the real security headers before deploying:

```bash
npm run preview             # http://localhost:4173, same CSP as production (minus HTTPS-only headers)
```

## 2. Files in `deploy/nginx/`

| File                    | Maintained by          | Purpose                                                         |
| ----------------------- | ---------------------- | --------------------------------------------------------------- |
| `gulf-labs.conf`        | Hand                   | Server blocks: HTTPS, caching, compression, hardening, 404s     |
| `security-headers.conf` | `npm run nginx:config` | CSP, HSTS and other headers (from `deploy/securityHeaders.ts`)  |
| `app-routes.conf`       | `npm run nginx:config` | Known routes → `index.html` with 200 (from `src/app/routes.ts`) |

A test fails if `app-routes.conf` is out of date with the app's routes.

## 3. Install on the server

```bash
# 1. Site files
rsync -a --delete dist/ user@server:/var/www/gulf-labs/dist/

# 2. Snippets
sudo mkdir -p /etc/nginx/snippets/gulf-labs
sudo cp deploy/nginx/security-headers.conf deploy/nginx/app-routes.conf /etc/nginx/snippets/gulf-labs/

# 3. Server config: copy, then edit server_name, root and the certificate paths
sudo cp deploy/nginx/gulf-labs.conf /etc/nginx/sites-available/gulf-labs.conf
sudo ln -s /etc/nginx/sites-available/gulf-labs.conf /etc/nginx/sites-enabled/

# 4. Validate and apply
sudo nginx -t && sudo systemctl reload nginx
```

**Deploy order matters for caching:** upload `assets/` and `images/` first and `index.html`
last (the `rsync` above does a single pass; for zero-downtime use a new release folder and
switch a symlink). Old hashed assets can stay; they cost nothing and keep open tabs working.

### TLS certificates

Use Let's Encrypt (e.g. `certbot certonly --webroot -w /var/www/letsencrypt -d example.com`)
or your organisation's certificates, and point `ssl_certificate` / `ssl_certificate_key` at them.

## 4. What the config does

| Area        | Behaviour                                                                                  |
| ----------- | ------------------------------------------------------------------------------------------ |
| HTTPS       | Port 80 redirects to HTTPS (ACME challenges excepted); TLS 1.2/1.3 only; HSTS for 2 years  |
| Headers     | Strict CSP, `nosniff`, `X-Frame-Options: DENY`, Referrer-Policy, Permissions-Policy, COOP  |
| Caching     | `/assets/*` 1 year `immutable` · `/images/*` 1 week + background refresh · HTML `no-cache` |
| 404s        | Unknown URLs get the app's 404 page **with a real 404 status** (no "soft 404s")            |
| Hardening   | No server version, no directory listings, dotfiles return 404, only `GET`/`HEAD` allowed   |
| Compression | gzip for text assets; Brotli lines ready to uncomment if `ngx_brotli` is installed         |
| Rate limits | Commented `limit_req` lines: enable when forms or APIs are served from this host           |

**HSTS preload** is intentionally not enabled yet: it is hard to undo and requires every
subdomain to support HTTPS. Add `; preload` once hosting is final, then submit at
hstspreload.org.

## 5. Verify after deploying

```bash
curl -sI https://example.com/                 # 200, Cache-Control: no-cache, security headers
curl -sI https://example.com/drilling         # 200 (app route)
curl -sI https://example.com/no-such-page     # 404 (still renders the app's 404 page)
curl -sI https://example.com/assets/<file>.js # Cache-Control: public, max-age=31536000, immutable
curl -sI http://example.com/                  # 301 → https://
curl -s -o /dev/null -w "%{http_code}\n" https://example.com/.env   # 404
```

Then check the headers with an external scanner (e.g. securityheaders.com and Mozilla
Observatory) and open the site with the browser console visible: there must be **no CSP
violations**.

## 6. When something changes

| Change                                                                                           | Do this                                                              |
| ------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------- |
| New page/route in `src/app/routes.ts`                                                            | `npm run nginx:config`, redeploy `app-routes.conf`, reload           |
| `VITE_API_BASE_URL`, `VITE_QUOTE_API_URL`, `VITE_CONTACT_API_URL` or `VITE_CHAT_API_URL` changed | Rebuild, `npm run nginx:config` (CSP `connect-src`), redeploy        |
| CMS images served from another host                                                              | Add it to `imageOrigins` in the generator, regenerate                |
| New security header                                                                              | Edit `deploy/securityHeaders.ts`, regenerate, redeploy               |
| Moving off Nginx                                                                                 | Generate the new host's header/redirect format from the same sources |
