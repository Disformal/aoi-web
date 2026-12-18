# AOI Web — Static site for oppindx.net

The public website of the Academic Opportunity Index (AOI): a search index for
academic jobs, funding calls, fellowships and scholarships. A static Astro site
that reads AOI data **only** through the backend's public API.

The backend (crawler, pipeline, database, API) lives in a separate repo. The two
repos agree only on the API contract (`/api/v1`).

---

## Hard Rules

**Git — first and non-negotiable:**
- Never commit, push or pull without explicit approval — the user does these by hand
- Never `git stash`
- Never switch branches without explicit instruction
- Never amend a published commit
- Never commit to or edit the `deploy` branch — GitHub Actions writes it

**Package and environment:**
- `npm` only — never `yarn`, `pnpm`, or `bun`
- Node >= 22.12 required
- Never add dependencies without asking — this is a minimal static site
- Never modify `package-lock.json` manually

**Code discipline:**
- Minimum code that solves the problem — nothing speculative
- Every changed line must trace directly to what was asked
- No abstractions for single-use code
- Do not "improve" adjacent code while fixing something else

**Static site constraints:**
- No server-side logic — fully static output (`output: 'static'`), no SSR
- No client-side frameworks (React, Vue, etc.) — vanilla JS only
- Respect `prefers-reduced-motion` in all animations

**Data — build-time fetch from the AOI API (differs from disformal):**
- Pages are generated **at build time** from `${AOI_API_URL}/api/v1/...`
  (one page per open position, so search engines can index them)
- The API is the only data source — never read the backend database directly
- Never reimplement backend logic (public-field filtering, open/closed status,
  duplicate merging, field resolution) — display what the API returns
- If the API is unreachable or returns an error, **throw** so the build fails;
  a failed build deploys nothing and the live site stays up
- Page through `/positions` with `limit` (max 100) and `offset`
- Never hard-code the API address or a server IP — always use `AOI_API_URL`

---

## Epistemic Rules

**Before acting:** state your assumptions. If uncertain, ask.

**On conflict:** if a change conflicts with the API contract or a prior
decision, stop, describe the conflict and wait.

**On failure:** stop, explain the failure, wait for instruction. Do not patch
around it.

---

## Commands

```bash
npm install          # install dependencies
npm run dev          # dev server with hot reload
npm run build        # build to dist/ (calls the API)
npm run preview      # preview the built site
```

`AOI_API_URL` must be set (copy `.env.example` to `.env`). In development it
points at a locally running backend.

---

## API (backend `/api/v1`)

| Endpoint | Returns |
|---|---|
| `GET /api/v1/positions` | `{total, limit, offset, positions: PositionOut[]}` |
| `GET /api/v1/positions/{id}` | `PositionDetail`; 404 if not open |
| `GET /api/v1/vocabularies` | `{code, name}` lists for filters |
| `GET /api/v1/sources` | `SourceOut[]` |
| `GET /api/v1/openapi.json` | OpenAPI description (source of truth for types) |

`/positions` filters: `q`, `country`, `discipline`, `stage` (`r1`–`r4`),
`organization` (ROR ID), `kind`, `deadline_from`, `limit`, `offset`.

The backend sends no CORS headers, so the browser cannot call the API yet.

---

## Deployment

Not built yet: there is no `.github/workflows/` and no `deploy` branch. The
intended pipeline:

1. Merge to `main` (source only).
2. GitHub Actions builds the site (on push to `main`, daily schedule, or manual
   run) and pushes `dist/` to the `deploy` branch.
3. Hostinger's Git feature copies `deploy` to `public_html` on oppindx.net.

## Tech Stack

- **Framework:** Astro 7.x (static output)
- **Styling:** vanilla CSS with custom properties in `src/styles/global.css`
- **Licence:** code EUPL-1.2; site text may be CC BY 4.0; name and logo reserved

## Project Layout

```
aoi-web/
├── src/
│   ├── pages/          # file-based routing
│   ├── layouts/        # Base.astro
│   ├── lib/            # api.ts: build-time API client
│   └── styles/         # global.css (design tokens)
├── scripts/            # mock-api.mjs: dev-only mock of /api/v1
├── fixtures/           # backend CSV exports for the mock (gitignored)
├── astro.config.mjs
├── site.config.mjs     # site name and URL
└── .env.example        # AOI_API_URL
```
