# PromptAI s.r.o. website

Premium, mobile-first Next.js website for PromptAI s.r.o. with static marketing pages, article publishing, SEO surfaces, structured data, RSS/Atom feeds, and a secured REST API for article management.

## Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- Static rendering / ISR for marketing and article pages
- Dockerized Node.js deployment with Next.js standalone output

## Local development

```bash
npm install
npm run dev
```

The dev server runs at:

```text
http://localhost:3000
```

Create `.env.local` from `.env.example` before using write API endpoints:

```bash
cp .env.example .env.local
```

Minimum useful local values:

```bash
NEXT_PUBLIC_SITE_URL=http://localhost:3000
ADMIN_USERNAME=admin
ADMIN_PASSWORD=replace-with-strong-initial-password
ADMIN_SESSION_SECRET=replace-with-at-least-32-random-characters
ARTICLE_API_KEYS=replace-with-long-random-key:articles:read,articles:write,articles:publish,articles:delete,media:read,media:write
ARTICLE_RATE_LIMIT_WINDOW_MS=60000
ARTICLE_RATE_LIMIT_MAX=60
```

Admin is available at:

```text
http://localhost:3000/admin
```

The first admin username and password are created from `ADMIN_USERNAME` and `ADMIN_PASSWORD`. After the first successful start, credentials are stored as a password hash in `.data/promptai.db` and can be changed in the admin UI.

## Build and production start

Run the production build:

```bash
npm run build
```

Because `next.config.mjs` uses `output: "standalone"`, production should be started with the standalone server:

```bash
node .next/standalone/server.js
```

For a quick local production-like run:

```bash
NEXT_PUBLIC_SITE_URL=http://localhost:3000 \
PROMPTAI_DATA_DIR="$(pwd)/.data" \
ADMIN_USERNAME=admin \
ADMIN_PASSWORD=replace-with-strong-initial-password \
ADMIN_SESSION_SECRET=replace-with-at-least-32-random-characters \
ARTICLE_API_KEYS=replace-with-long-random-key:articles:read,articles:write,articles:publish,articles:delete,media:read,media:write \
node .next/standalone/server.js
```

Open:

```text
http://localhost:3000
```

## Docker

Recommended local Docker run uses Docker Compose and named volumes. Create a Compose `.env` file first:

```bash
cp .env.example .env
```

For local HTTP testing, make sure `.env` contains at least:

```bash
NEXT_PUBLIC_SITE_URL=http://localhost:3000
ADMIN_USERNAME=admin
ADMIN_PASSWORD=replace-with-strong-initial-password
ADMIN_SESSION_SECRET=replace-with-at-least-32-random-characters
ADMIN_COOKIE_SECURE=false
ARTICLE_API_KEYS=replace-with-long-random-key:articles:read,articles:write,articles:publish,articles:delete,media:read,media:write
```

Then run:

```bash
docker compose up --build
```

Open:

```text
http://localhost:3000
http://localhost:3000/admin
http://localhost:3000/docs
```

Compose uses these Docker named volumes:

- `promptai-data` mounted to `/app/.data`
- `promptai-uploads` mounted to `/app/public/uploads`

Stop the app:

```bash
docker compose down
```

Reset local Docker data, including the SQLite DB and uploads:

```bash
docker compose down -v
```

Alternative manual Docker image build:

```bash
docker build -t promptai-website .
```

Alternative manual Docker run with named volumes:

```bash
docker volume create promptai-data
docker volume create promptai-uploads

docker run --rm \
  --name promptai-website \
  -p 3000:3000 \
  -e NEXT_PUBLIC_SITE_URL=http://localhost:3000 \
  -e PROMPTAI_DATA_DIR=/app/.data \
  -e ADMIN_USERNAME=admin \
  -e ADMIN_PASSWORD='replace-with-strong-initial-password' \
  -e ADMIN_SESSION_SECRET='replace-with-at-least-32-random-characters' \
  -e ARTICLE_API_KEYS='replace-with-long-random-key:articles:read,articles:write,articles:publish,articles:delete,media:read,media:write' \
  -v promptai-data:/app/.data \
  -v promptai-uploads:/app/public/uploads \
  promptai-website
```

Alternative manual Docker run with host bind mounts:

```bash
mkdir -p .data public/uploads
sudo chown -R 1001:1001 .data public/uploads

docker run --rm \
  --name promptai-website \
  -p 3000:3000 \
  -e NEXT_PUBLIC_SITE_URL=http://localhost:3000 \
  -e PROMPTAI_DATA_DIR=/app/.data \
  -e ADMIN_USERNAME=admin \
  -e ADMIN_PASSWORD='replace-with-strong-initial-password' \
  -e ADMIN_SESSION_SECRET='replace-with-at-least-32-random-characters' \
  -e ARTICLE_API_KEYS='replace-with-long-random-key:articles:read,articles:write,articles:publish,articles:delete,media:read,media:write' \
  -v "$(pwd)/.data:/app/.data" \
  -v "$(pwd)/public/uploads:/app/public/uploads" \
  promptai-website
```

Important Docker notes:

- `.data/promptai.db` stores runtime articles, admin credentials, audit events and media metadata.
- `public/uploads/` stores media uploaded from the admin UI.
- Mount `.data/` as a persistent volume in production.
- Mount `/app/public/uploads` as a persistent volume in production.
- The container runs as user `nextjs` with UID/GID `1001:1001`.
- If you bind-mount host directories, they must be writable by UID/GID `1001:1001`; otherwise admin login, audit logs, article writes or uploads can fail with `EACCES`.
- Docker named volumes avoid most host-permission problems and are preferred for local testing.
- For local standalone runs, prefer an absolute `PROMPTAI_DATA_DIR`, for example `PROMPTAI_DATA_DIR="$(pwd)/.data"`.
- Do not bake API keys or other secrets into the image.
- Put real secrets into your deployment platform, secret manager, or orchestrator environment.
- Put the container behind an HTTPS reverse proxy in production.

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Yes | Canonical domain used for metadata, sitemap, feeds and structured data. |
| `PROMPTAI_DATA_DIR` | Optional | Directory for SQLite runtime DB. Default: `.data` in the app working directory. |
| `ADMIN_USERNAME` | First start | Initial admin username before admin credentials exist in `.data/promptai.db`. |
| `ADMIN_PASSWORD` | First start | Initial admin password before admin credentials exist in `.data/promptai.db`. Use a strong value. |
| `ADMIN_SESSION_SECRET` | Yes | Secret for signing admin session cookies. Must be at least 32 characters in production. |
| `ADMIN_COOKIE_SECURE` | Optional | Override secure admin cookies. Defaults to `true` only when `NEXT_PUBLIC_SITE_URL` starts with `https://`. Use `false` for local HTTP testing if needed. |
| `ARTICLE_API_KEYS` | For write API | Semicolon-separated API keys with scopes. Example: `key1:articles:read,articles:write,articles:publish,media:write;key2:articles:delete`. |
| `ARTICLE_API_KEY` | Optional legacy fallback | Single full-access key. Prefer `ARTICLE_API_KEYS`. |
| `ARTICLE_RATE_LIMIT_WINDOW_MS` | Optional | Rate limit window. Default: `60000`. |
| `ARTICLE_RATE_LIMIT_MAX` | Optional | Max requests per window. Default: `60`. |
| `ARTICLE_HMAC_SECRET` | Optional | Enables `x-signature` HMAC verification for write requests. |
| `ARTICLE_ALLOWED_IPS` | Optional | Comma-separated allowlist for write endpoints. |

## Admin UI

Open:

```text
/admin
```

The admin UI supports:

- login/logout with an HTTP-only signed session cookie,
- listing all articles including drafts and archived items,
- creating runtime articles,
- editing runtime articles,
- previewing the current article before publication,
- publishing and unpublishing,
- archiving articles,
- uploading images and videos,
- viewing SQLite audit events at `/admin/audit`,
- changing admin username and password.

Seed articles stored in `content/articles.ts` are visible in the admin UI as read-only records. Runtime articles created through the admin are stored in SQLite at `.data/promptai.db`.

Legacy `.data/articles.json`, `.data/admin-credentials.json` and `.data/audit.log` files are imported into SQLite on first DB open when the target tables are empty or missing the relevant records.

## SEO endpoints

These are generated by the app:

- `/robots.txt`
- `/sitemap.xml`
- `/feed.xml`
- `/atom.xml`
- `/llms.txt`

Publishing or unpublishing an article through the API revalidates article pages, the article list, sitemap and feeds.

## Article API

Swagger UI is available at:

```text
/docs
```

The machine-readable OpenAPI document is available at:

```text
/openapi.json
/api/openapi
```

Protected endpoints require `x-api-key` and, in production, HTTPS via `x-forwarded-proto: https` behind a proxy:

- `GET /api/articles`
- `POST /api/articles`
- `GET /api/articles/{id}`
- `PUT /api/articles/{id}`
- `DELETE /api/articles/{id}`
- `POST /api/articles/{id}/publish`
- `POST /api/articles/{id}/unpublish`
- `GET /api/media`
- `POST /api/media`

Runtime articles, admin credentials, media metadata and audit events are stored in SQLite under `.data/promptai.db` by default. Mount `.data/` as a persistent volume in production. API keys belong in environment variables or a secret manager, not in the repository.

The browser admin UI does not expose `ARTICLE_API_KEYS`. It uses the same REST endpoints through an HTTP-only admin session cookie.

### Create draft article

```bash
curl -X POST http://localhost:3000/api/articles \
  -H 'content-type: application/json' \
  -H 'x-api-key: replace-with-long-random-key' \
  --data '{
    "title": "Testovaci clanek pro API",
    "slug": "testovaci-clanek-pro-api",
    "excerpt": "Kratky popis clanku, ktery bude videt v listu clanku a metadatech.",
    "seoTitle": "Testovaci clanek pro API | PromptAI",
    "metaDescription": "Meta description pro testovaci clanek publikovany pres zabezpecene API.",
    "body": "## Kratka odpoved\n\nObsah clanku v Markdown formatu. Text musi byt dostatecne dlouhy pro validaci.",
    "author": "tym-promptai",
    "tags": ["api", "publikace"],
    "category": "Technologie",
    "status": "draft"
  }'
```

### Publish article

```bash
curl -X POST http://localhost:3000/api/articles/{id}/publish \
  -H 'x-api-key: replace-with-long-random-key'
```

### Archive article

```bash
curl -X DELETE http://localhost:3000/api/articles/{id} \
  -H 'x-api-key: replace-with-long-random-key'
```

### Upload media

```bash
curl -X POST http://localhost:3000/api/media \
  -H 'x-api-key: replace-with-long-random-key' \
  -F 'file=@/path/to/image.webp'
```

## Quality checks

```bash
npm run typecheck
npm run lint
npm run build
```

`next lint` is currently used by the project. Next.js warns that this command is deprecated and should eventually be migrated to the ESLint CLI.
