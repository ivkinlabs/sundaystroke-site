import type { APIRoute } from 'astro';
import { pricingMarkdown, requireSiteOrigin } from '../lib/aiDiscovery';

export const GET: APIRoute = ({ site }) => {
  requireSiteOrigin(site);
  return new Response(pricingMarkdown(), { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
};
