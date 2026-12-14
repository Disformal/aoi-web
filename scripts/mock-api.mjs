// Development-only stand-in for the AOI API, serving a backend CSV export in
// the /api/v1 shape so the site can be built without a running backend.
// The field mapping below is approximate; the real API is the source of truth.
//
//   node scripts/mock-api.mjs [csv]      (default: fixtures/aoi-inspire-postings.csv)
//   AOI_API_URL=http://127.0.0.1:8001 npm run build

import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';

const file = process.argv[2] ?? 'fixtures/aoi-inspire-postings.csv';
const port = Number(process.env.PORT ?? 8001);

// RFC 4180 CSV: quoted fields may contain commas, quotes ("") and newlines.
function parseCsv(text) {
  const rows = [];
  let row = [], field = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field); rows.push(row); row = []; field = '';
    } else field += c;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  const [header, ...body] = rows;
  return body.map((r) => Object.fromEntries(header.map((h, i) => [h, r[i] ?? ''])));
}

const list = (s) => s.split(';').map((x) => x.trim()).filter(Boolean);
const orNull = (s) => s || null;

const positions = parseCsv(readFileSync(file, 'utf8'))
  .filter((r) => r.category === 'open')
  .map((r) => ({
    id: r.inspire_id,
    kind: r.kind,
    title: r.title,
    organization: orNull(r.organizations),
    ror_id: null,
    country_code: null,
    city: null,
    posted_at: orNull(r.posted_at),
    deadline_at: orNull(r.deadline),
    application_url: orNull(r.application_url),
    disciplines: list(r.arxiv_categories),
    career_stages: list(r.career_stages),
    postings: [{
      id: r.inspire_id,
      source: 'inspire',
      page: `https://inspirehep.net/jobs/${r.inspire_id}`,
      application_url: orNull(r.application_url),
      state: r.state,
      first_seen_at: r.first_seen_at,
      last_seen_at: r.last_seen_at,
    }],
  }));

const send = (res, status, body) => {
  res.writeHead(status, { 'content-type': 'application/json' });
  res.end(JSON.stringify(body));
};

createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  if (url.pathname === '/api/v1/positions') {
    const limit = Math.min(Number(url.searchParams.get('limit') ?? 20), 100);
    const offset = Number(url.searchParams.get('offset') ?? 0);
    return send(res, 200, { total: positions.length, limit, offset, positions: positions.slice(offset, offset + limit) });
  }
  const match = url.pathname.match(/^\/api\/v1\/positions\/([^/]+)$/);
  const position = match && positions.find((p) => p.id === match[1]);
  if (position) return send(res, 200, position);
  send(res, 404, { detail: 'Not Found' });
}).listen(port, '127.0.0.1', () => {
  console.log(`Mock AOI API: ${positions.length} open positions at http://127.0.0.1:${port}/api/v1`);
});
