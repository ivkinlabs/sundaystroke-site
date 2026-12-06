import { getViteConfig } from 'astro/config';

export default getViteConfig({ test: { setupFiles: ['sunday/liveIssuesGuard.setup.ts'] } });
