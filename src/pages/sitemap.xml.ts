import type { APIRoute } from 'astro';
import { sitemapEntries } from '../data/sitemap';

export const GET: APIRoute = ({ site }) => {
  if (site === undefined) throw new Error('astro.config.mjs must set site for the sitemap');
  const urls = sitemapEntries()
    .map((entry) => {
      const loc = `    <loc>${new URL(entry.path, site).href}</loc>`;
      const lastmod = entry.lastmod === '' ? '' : `\n    <lastmod>${entry.lastmod}</lastmod>`;
      return `  <url>\n${loc}${lastmod}\n  </url>`;
    })
    .join('\n');
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
};
