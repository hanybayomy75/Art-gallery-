// Builds /sitemap.xml from the live gallery: the home page, the gallery page,
// every category and every approved artwork. Read-only against Firestore.
const PROJECT_ID = 'tower-control-259d4';
const API_KEY = 'AIzaSyDp1YTtf3D77mu2PL2itapeBhz7gtWeIaI';
const SITE = 'https://art-gallery-pink-six.vercel.app';

const DEFAULT_CATEGORIES = [
  'لوحات فنية',
  'رسم يدوي',
  'رسم رقمي',
  'تصوير فوتوغرافي',
  'فن معماري',
  'مناظر طبيعية',
  'بورتريه',
  'أعمال تجريدية',
  'أعمال أخرى',
];

function esc(value: any): string {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function fieldText(fields: any, key: string): string {
  const f = fields ? fields[key] : null;
  if (!f) return '';
  if (typeof f.stringValue === 'string') return f.stringValue;
  if (f.integerValue != null) return String(f.integerValue);
  return '';
}

function fieldDate(fields: any): string {
  const f = (fields && (fields.updatedAt || fields.createdAt)) || null;
  if (!f) return '';
  const raw = f.timestampValue || f.stringValue || '';
  const ms = Date.parse(raw);
  return isNaN(ms) ? '' : new Date(ms).toISOString().split('T')[0];
}

async function listDocs(collection: string, pageSize: number): Promise<any[]> {
  const docs: any[] = [];
  let token = '';
  for (let page = 0; page < 20; page++) {
    const url =
      'https://firestore.googleapis.com/v1/projects/' + PROJECT_ID + '/databases/(default)/documents/' +
      encodeURIComponent(collection) + '?pageSize=' + pageSize + '&key=' + API_KEY +
      (token ? '&pageToken=' + encodeURIComponent(token) : '');
    const res = await fetch(url);
    if (!res.ok) break;
    const body: any = await res.json();
    if (Array.isArray(body.documents)) docs.push(...body.documents);
    token = body.nextPageToken || '';
    if (!token) break;
  }
  return docs;
}

function urlEntry(loc: string, lastmod: string, changefreq: string, priority: string): string {
  return (
    '  <url>\n    <loc>' + esc(loc) + '</loc>\n' +
    (lastmod ? '    <lastmod>' + lastmod + '</lastmod>\n' : '') +
    '    <changefreq>' + changefreq + '</changefreq>\n    <priority>' + priority + '</priority>\n  </url>'
  );
}

export default async function handler(req: any, res: any) {
  const today = new Date().toISOString().split('T')[0];
  const entries: string[] = [];

  entries.push(urlEntry(SITE + '/', today, 'daily', '1.0'));
  entries.push(urlEntry(SITE + '/artworks', today, 'daily', '0.9'));

  let categories: string[] = [];
  try {
    const categoryDocs = await listDocs('categories', 100);
    categories = categoryDocs
      .map((doc) => fieldText(doc.fields, 'name') || fieldText(doc.fields, 'title') || fieldText(doc.fields, 'label'))
      .filter((name) => !!name);
  } catch (e) {
    categories = [];
  }
  if (!categories.length) categories = DEFAULT_CATEGORIES;
  for (const category of Array.from(new Set(categories))) {
    entries.push(urlEntry(SITE + '/artworks?category=' + encodeURIComponent(category), today, 'weekly', '0.7'));
  }

  let artworks: any[] = [];
  try {
    artworks = await listDocs('artworks', 300);
  } catch (e) {
    artworks = [];
  }
  for (const doc of artworks) {
    const status = fieldText(doc.fields, 'status');
    if (status && status !== 'approved') continue;
    const id = String(doc.name || '').split('/').pop();
    if (!id) continue;
    entries.push(urlEntry(SITE + '/art/' + encodeURIComponent(id), fieldDate(doc.fields) || today, 'weekly', '0.8'));
  }

  const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    entries.join('\n') + '\n</urlset>';

  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
  return res.status(200).send(xml);
}
