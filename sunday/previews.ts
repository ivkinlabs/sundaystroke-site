import { validated } from './issueCheck.ts';
import { previewFrom } from './openGraph.ts';
import { sourcePage } from './site.ts';
import { statePaths, writeJson } from './state.ts';
import type { SundayLongIssue, SundaySource } from '../src/types/sunday.ts';

async function withPreview(source: SundaySource): Promise<SundaySource> {
  const page = await sourcePage(source.url);
  return { ...source, preview: page === null ? null : previewFrom(page.html, page.url, source.label) };
}

export async function commandPreview(issueDate: string): Promise<void> {
  const issue = validated(issueDate);
  const previewed: SundayLongIssue = {
    ...issue,
    lead: { ...issue.lead, source: await withPreview(issue.lead.source) },
    rule: { ...issue.rule, source: await withPreview(issue.rule.source) },
    quickHits: await Promise.all(issue.quickHits.map(async (hit) => ({ ...hit, source: await withPreview(hit.source) }))),
  };
  writeJson(statePaths(issueDate).issueFile, previewed);
}
