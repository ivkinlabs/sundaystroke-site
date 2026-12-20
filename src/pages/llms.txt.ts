import type { APIRoute } from 'astro';
import { llmsTxt, requireSiteOrigin } from '../lib/aiDiscovery';

export const GET: APIRoute = ({ site }) => {
  requireSiteOrigin(site);
  return new Response(llmsTxt(), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
