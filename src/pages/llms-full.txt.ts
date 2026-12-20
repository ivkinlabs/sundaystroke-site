import type { APIRoute } from 'astro';
import { llmsFullTxt, requireSiteOrigin } from '../lib/aiDiscovery';

export const GET: APIRoute = ({ site }) => {
  requireSiteOrigin(site);
  return new Response(llmsFullTxt(), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
