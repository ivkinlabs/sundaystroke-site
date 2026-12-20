import type { APIRoute } from 'astro';
import { robotsTxt, requireSiteOrigin } from '../lib/aiDiscovery';

export const GET: APIRoute = ({ site }) => {
  requireSiteOrigin(site);
  return new Response(robotsTxt(), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
