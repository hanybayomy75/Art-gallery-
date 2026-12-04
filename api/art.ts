// Serves /art/:id and /artwork/:id with real per-artwork SEO tags (title, description,
// canonical, Open Graph, Twitter, JSON-LD) and a crawler-readable summary of the work.
// It only READS approved artworks from Firestore: no writes, no auth, no cookies.
// The React app still loads and takes over in the browser exactly as before.
import fs from 'fs';
import path from 'path';

const PROJECT_ID = 'tower-control-259d4';
const API_KEY = 'AIzaSyDp1YTtf3D77mu2PL2itapeBhz7gtWeIaI';
const SITE = 'https://art-gallery-pink-six.vercel.app';
const FALLBACK_IMAGE =
  'https://res.cloudinary.com/fdl4gjvt/image/upload/f_jpg,q_auto:good,w_1200,h_630,c_pad,b_auto:predominant/v1785506686/ihm5sexgn3oi2qxdn47j.jpg';

function esc(value: any): string {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Cloudinary images get a 1200x630 social crop; anything else is used as-is.
function socialImage(url?: string): string {
  if (!url || url.startsWith('data:')) return FALLBACK_IMAGE;
  if (url.includes('cloudinary.com') && url.includes('/upload/')) {
    const at = url.indexOf('/upload/');
    const head = url.slice(0, at + 8);
    const segments = url.slice(at + 8).split('/');
    if (segments[0] && !/^v\d+$/.test(segments[0]) && (segments[0].includes('_') || segments[0].includes(','))) {
      segments.shift();
    }
    return head + 'f_jpg,q_auto:good,w_1200,h_630,c_pad,b_auto:predominant/' + segments.join('/');
  }
  return url;
}

function fieldText(fields: any, key: string): string {
  const f = fields ? fields[key] : null;
  if (!f) return '';
  if (typeof f.stringValue === 'string') return f.stringValue;
  if (f.integerValue != null) return String(f.integerValue);
  if (f.doubleValue != null) return String(f.doubleValue);
  return '';
}

function fieldDate(fields: any): string {
  const f = (fields && (fields.updatedAt || fields.createdAt)) || null;
  if (!f) return '';
  const raw = f.timestampValue || f.stringValue || '';
  const ms = Date.parse(raw);
  return isNaN(ms) ? '' : new Date(ms).toISOString().split('T')[0];
}

async function fetchArtwork(id: string): Promise<any | null> {
  const url =
    'https://firestore.googleapis.com/v1/projects/' + PROJECT_ID +
    '/databases/(default)/documents/artworks/' + encodeURIComponent(id) + '?key=' + API_KEY;
  const res = await fetch(url);
  if (!res.ok) return null;
  const doc: any = await res.json();
  return doc && doc.fields ? doc : null;
}

// The app shell (built index.html with the hashed script tags) is needed to boot React.
async function getShell(origin: string): Promise<string> {
  const candidates = [
    path.join(process.cwd(), 'dist', 'index.html'),
    path.join(process.cwd(), 'index.html'),
  ];
  for (const candidate of candidates) {
    try {
      if (fs.existsSync(candidate)) return fs.readFileSync(candidate, 'utf-8');
    } catch (e) {}
  }
  for (const target of [origin + '/index.html', origin + '/']) {
    try {
      const res = await fetch(target);
      if (res.ok) {
        const html = await res.text();
        if (html && html.indexOf('<div id="root"') !== -1) return html;
      }
    } catch (e) {}
  }
  return '';
}

function stripHead(html: string): string {
  return html
    .replace(/<title>[\s\S]*?<\/title>/gi, '')
    .replace(/<meta\s+[^>]*?(?:name|property)=["'](?:og:[^"']+|twitter:[^"']+|description|title)["'][^>]*?\/?>/gi, '')
    .replace(/<link\s+[^>]*?rel=["'](?:canonical|image_src)["'][^>]*?\/?>/gi, '');
}

export default async function handler(req: any, res: any) {
  const proto = String(req.headers['x-forwarded-proto'] || 'https').split(',')[0].trim() || 'https';
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || 'art-gallery-pink-six.vercel.app').split(',')[0].trim();
  const origin = proto + '://' + host;

  let id = '';
  if (req.query && typeof req.query.id === 'string') id = req.query.id;
  if (!id && typeof req.url === 'string') {
    const match = req.url.match(/\/(?:art|artwork)\/([^/?#]+)/);
    if (match) id = decodeURIComponent(match[1]);
  }
  id = (id || '').replace(/\.jpg$/i, '').trim();

  const shell = await getShell(origin);
  if (!shell) {
    // Never serve a page that cannot boot the app: send the visitor to the gallery instead.
    res.setHeader('Cache-Control', 'no-store');
    return res.redirect(302, '/');
  }

  res.setHeader('Content-Type', 'text/html; charset=utf-8');

  let artwork: any = null;
  try {
    artwork = id ? await fetchArtwork(id) : null;
  } catch (e) {
    artwork = null;
  }

  const status = artwork ? fieldText(artwork.fields, 'status') : '';
  const isPublic = artwork && (!status || status === 'approved');

  // Unknown or not-yet-approved work: serve the app exactly as it is today.
  if (!isPublic) {
    res.setHeader('Cache-Control', 'public, max-age=60');
    return res.status(200).send(shell);
  }

  const fields = artwork.fields;
  const title = fieldText(fields, 'title') || 'عمل فني';
  const artist = fieldText(fields, 'artistName') || fieldText(fields, 'userName') || 'فنان المعرض';
  const category = fieldText(fields, 'category') || 'لوحة فنية';
  const rawDescription = fieldText(fields, 'description');
  const shortDescription = rawDescription.length > 160 ? rawDescription.slice(0, 157) + '...' : rawDescription;
  const isPhotography = category.indexOf('تصوير') !== -1 || /photo/i.test(category);
  const verb = isPhotography ? 'تصوير الفنان' : 'بريشة الفنان';
  const image = socialImage(fieldText(fields, 'imageUrl'));

  const pageTitle = title + ' - ' + verb + ' ' + artist + ' | معرض الفنون';
  const description = shortDescription
    ? verb + ' ' + artist + '. ' + shortDescription + ' (التصنيف: ' + category + ')'
    : 'شاهد العمل الفني "' + title + '" ' + verb + ' ' + artist + ' في معرض الفنون العربية. التصنيف: ' + category + '.';
  const canonical = SITE + '/art/' + encodeURIComponent(id);
  const lastmod = fieldDate(fields);

  const head = [
    '<title>' + esc(pageTitle) + '</title>',
    '<meta name="title" content="' + esc(pageTitle) + '" />',
    '<meta name="description" content="' + esc(description) + '" />',
    '<meta name="robots" content="index,follow,max-image-preview:large" />',
    '<link rel="canonical" href="' + esc(canonical) + '" />',
    '<meta property="og:type" content="article" />',
    '<meta property="og:site_name" content="معرض الفنون" />',
    '<meta property="og:url" content="' + esc(canonical) + '" />',
    '<meta property="og:title" content="' + esc(title + ' - ' + verb + ' ' + artist) + '" />',
    '<meta property="og:description" content="' + esc(description) + '" />',
    '<meta property="og:image" content="' + esc(image) + '" />',
    '<meta property="og:image:url" content="' + esc(image) + '" />',
    '<meta property="og:image:secure_url" content="' + esc(image) + '" />',
    '<meta property="og:image:width" content="1200" />',
    '<meta property="og:image:height" content="630" />',
    '<meta property="og:image:alt" content="' + esc(title + ' - ' + artist) + '" />',
    '<meta property="article:section" content="' + esc(category) + '" />',
    '<meta name="twitter:card" content="summary_large_image" />',
    '<meta name="twitter:title" content="' + esc(title + ' - ' + verb + ' ' + artist) + '" />',
    '<meta name="twitter:description" content="' + esc(description) + '" />',
    '<meta name="twitter:image" content="' + esc(image) + '" />',
    '<meta name="twitter:image:alt" content="' + esc(title + ' - ' + artist) + '" />',
    '<link rel="image_src" href="' + esc(image) + '" />',
    '<script type="application/ld+json">' + JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'VisualArtwork',
      name: title,
      description: description,
      image: image,
      url: canonical,
      artform: category,
      artMedium: isPhotography ? 'تصوير فوتوغرافي' : 'رسم',
      creator: { '@type': 'Person', name: artist },
      ...(lastmod ? { datePublished: lastmod } : {}),
      isPartOf: { '@type': 'CollectionPage', name: 'معرض الفنون العربية', url: SITE + '/artworks' },
    }).replace(/</g, '\\u003c') + '</script>',
    '<script type="application/ld+json">' + JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'الرئيسية', item: SITE + '/' },
        { '@type': 'ListItem', position: 2, name: 'الأعمال الفنية', item: SITE + '/artworks' },
        { '@type': 'ListItem', position: 3, name: title, item: canonical },
      ],
    }).replace(/</g, '\\u003c') + '</script>',
  ].join('\n    ');

  // Crawler-readable summary inside #root: React replaces it the moment the app mounts,
  // and visitors without JavaScript still get the work, the artist and a link back.
  const preview = [
    '<div style="max-width:880px;margin:0 auto;padding:24px;font-family:system-ui,\'Segoe UI\',Tahoma,sans-serif;direction:rtl;text-align:right;color:#1f2937">',
    '<h1 style="font-size:1.6rem;margin:0 0 8px">' + esc(title) + '</h1>',
    '<p style="margin:0 0 16px;color:#6b7280">' + esc(verb + ' ' + artist) + ' &middot; ' + esc(category) + '</p>',
    '<img src="' + esc(image) + '" alt="' + esc(title + ' - ' + artist + ' - ' + category) + '" width="1200" height="630" style="max-width:100%;height:auto;border-radius:12px" />',
    rawDescription ? '<p style="margin:16px 0">' + esc(rawDescription) + '</p>' : '',
    '<p style="margin:16px 0"><a href="' + esc(SITE + '/artworks') + '">تصفح كل الأعمال الفنية</a></p>',
    '</div>',
  ].join('');

  let html = stripHead(shell).replace('<div id="root"></div>', '<div id="root">' + preview + '</div>');
  if (html.indexOf('<div id="root">' + preview) === -1) {
    html = stripHead(shell).replace(/<div id="root"[^>]*>/, '<div id="root">' + preview);
  }
  html = html.replace('</head>', head + '\n  </head>');

  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=86400');
  return res.status(200).send(html);
}
