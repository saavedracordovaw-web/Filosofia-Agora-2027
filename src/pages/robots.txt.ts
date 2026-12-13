export const GET = ({ site }: { site: URL }) =>
  new Response(`User-agent: *\nAllow: /\nDisallow: /keystatic\nDisallow: /api/\nSitemap: ${new URL('sitemap.xml', site)}\n`);
