// Build-time client for the AOI API (/api/v1). Types follow /api/v1/openapi.json.

export interface Posting {
  id: string;
  source: string;
  page: string | null;
  application_url: string | null;
  state: string;
  first_seen_at: string;
  last_seen_at: string;
}

export interface Position {
  id: string;
  kind: string;
  title: string;
  organization: string | null;
  ror_id: string | null;
  country_code: string | null;
  city: string | null;
  posted_at: string | null;
  deadline_at: string | null;
  application_url: string | null;
  disciplines: string[];
  career_stages: string[];
  postings: Posting[];
}

interface Results {
  total: number;
  limit: number;
  offset: number;
  positions: Position[];
}

const API_URL = import.meta.env.AOI_API_URL ?? process.env.AOI_API_URL;

async function get<T>(path: string): Promise<T> {
  if (!API_URL) throw new Error('AOI_API_URL is not set');
  const url = `${API_URL}/api/v1${path}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`AOI API ${res.status} for ${url}`);
  return res.json() as Promise<T>;
}

// Every open position, paged with the API's maximum limit.
export async function getAllPositions(): Promise<Position[]> {
  const limit = 100;
  const all: Position[] = [];
  for (let offset = 0; ; offset += limit) {
    const page = await get<Results>(`/positions?limit=${limit}&offset=${offset}`);
    all.push(...page.positions);
    if (page.positions.length === 0 || all.length >= page.total) return all;
  }
}
