import { once } from 'node:events';
import { createServer } from 'node:net';
import { preview } from 'astro';
import type { SiteUnderCheck } from './types.ts';

async function freePort(): Promise<number> {
  const probe = createServer().listen(0);
  await once(probe, 'listening');
  const address = probe.address();
  probe.close();
  await once(probe, 'close');
  if (address === null || typeof address === 'string') throw new Error('The system gave no free port');
  return address.port;
}

export async function startPreview(): Promise<SiteUnderCheck> {
  const port = await freePort();
  const server = await preview({ root: '.', logLevel: 'error', server: { port } });
  return { url: `http://localhost:${port}`, stop: () => server.stop() };
}
