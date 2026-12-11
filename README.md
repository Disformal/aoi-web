# aoi-web

The public website of the **Academic Opportunity Index** at
[oppindx.net](https://oppindx.net): a search index for academic jobs, funding
calls, fellowships and scholarships.

It is a static [Astro](https://astro.build) site. At build time it reads data
from the AOI backend's public API and turns it into plain HTML pages.

## Setup

Requires Node 22.12 or newer.

```bash
npm install
cp .env.example .env     # then set AOI_API_URL
npm run dev              # http://localhost:4321
```

`AOI_API_URL` is the address of the AOI backend, for example a backend running
on your own machine during development.

## Build

```bash
npm run build            # writes the site to dist/
npm run preview          # serves dist/ locally
```

If the API can't be reached, the build fails on purpose so a broken site is
never deployed.

## Deployment

- `main` holds the source code.
- A GitHub Actions workflow builds the site and pushes the result to the
  `deploy` branch.
- Hostinger copies the `deploy` branch to oppindx.net automatically.

## Licence

Code: [EUPL-1.2](LICENSE). The name and logo are reserved.
