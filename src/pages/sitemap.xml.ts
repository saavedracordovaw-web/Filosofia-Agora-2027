import { articulos, categorias } from '../lib/datos';
export async function GET({ site }: { site: URL }) {
  const rutas = ['/', '/sobre-el-autor', ...Object.keys(categorias).map((c) => `/categoria/${c}`), ...(await articulos()).map((a) => `/articulos/${a.slug}`)];
  const xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${rutas.map((r) => `<url><loc>${new URL(r, site).href}</loc></url>`).join('')}</urlset>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml' } });
}
