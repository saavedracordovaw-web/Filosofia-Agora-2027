import { articulos, categorias } from '../lib/datos';
export async function GET({ site }: { site: URL }) {
  const rutas: [string, string?][] = [
    ['/'], ['/sobre-el-autor'], ['/privacidad'],
    ...Object.keys(categorias).map((c): [string] => [`/categoria/${c}`]),
    ...(await articulos()).map((a): [string, string] => [`/articulos/${a.slug}`, a.entry.fecha]),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${rutas.map(([r, f]) => `<url><loc>${new URL(r, site).href}</loc>${f ? `<lastmod>${f}</lastmod>` : ''}</url>`).join('')}</urlset>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml' } });
}
