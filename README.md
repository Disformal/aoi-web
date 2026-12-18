# aoi-web

The public website of the **Academic Opportunity Index** at
[oppindx.net](https://oppindx.net): a search index for academic opportunities: positions, funding, and more.

This is a static [Astro](https://astro.build) site. At build time it reads data
from the AOI backend's public API and turns it into plain HTML pages.

The backend (crawler, pipeline, database and API) lives in a separate repo,
[Disformal/Academic-opportunity-index](https://github.com/Disformal/Academic-opportunity-index).
The two repos are tied together only by the API (`/api/v1`).

## Setup

Requires Node 22.12 or newer. Run once:

```bash
npm install
cp .env.example .env     # then set AOI_API_URL
```

`AOI_API_URL` is the address of the AOI API that the site reads its data
from: the real backend (`http://127.0.0.1:8000` when it runs locally) or the mock API below. 

Both `npm run dev` and `npm run build` need
it to be running.

### Without the backend: mock API

To work on the site without a running backend, serve a CSV export from the
backend through a local mock of the API. Leave it running in its own
terminal:

```bash
node scripts/mock-api.mjs      # serves fixtures/aoi-inspire-postings.csv on port 8001
```

Then set `AOI_API_URL=http://127.0.0.1:8001` in `.env`, and set it back
for the real backend. 


## Develop
While working on the site:
```bash
npm run dev              # http://localhost:4321
```

Pages are made when opened. 
The browser updates as soon as you save a file. Nothing is written to disk.

## Build

Check exactly what would be deployed: 
```bash
npm run build            # writes the whole site to dist/
npm run preview          # serves dist/ locally
```

The build fetches all data once and saves every page as plain
HTML in `dist/`, which then works without the API. 

GitHub Actions runs the
same build to publish the site.

If the API can't be reached, the build fails on purpose so a broken site is
never deployed.

## Deployment

**Planned, not built yet:** the GitHub Actions workflow and the `deploy`
branch don't exist yet, so nothing is deployed automatically. Once built:

- `main` holds the source code.
- A GitHub Actions workflow builds the site and pushes the result to the
  `deploy` branch.
- Hostinger copies the `deploy` branch to oppindx.net automatically.
- If the API can't be reached, the build fails on purpose so a broken site is
never deployed.

## Licence

Code: [EUPL-1.2](LICENSE). The name and logo are reserved.
