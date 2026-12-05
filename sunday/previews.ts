import { validated } from './issueCheck.ts';
import { previewFrom } from './openGraph.ts';
import { sourcePage } from './site.ts';
import { statePaths, writeJson } from './state.ts';
import type { SundayNewsSource } from '../src/types/sunday.ts';

async function withPreview<T extends SundayNewsSource>(story: T): Promise<T> {
  const page = await sourcePage(story.sourceUrl);
  return { ...story, preview: page === null ? null : previewFrom(page.html, page.url, story.sourceLabel) };
}

export async function commandPreview(issueDate: string): Promise<void> {
  const issue = validated(issueDate, 'draft');
  writeJson(statePaths(issueDate).issueFile, { ...issue, lead: await withPreview(issue.lead), quickHits: await Promise.all(issue.quickHits.map(withPreview)) });
}
