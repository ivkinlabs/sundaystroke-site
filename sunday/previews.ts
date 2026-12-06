import { isLongIssueFile, validated, validatedLongIssue } from './issueCheck.ts';
import { previewFrom } from './openGraph.ts';
import { sourcePage } from './site.ts';
import { MIN_DRAFT_ITEMS } from './sources.ts';
import { statePaths, writeJson } from './state.ts';
import type { SundayIssue, SundayItem, SundayLongIssue, SundayPreview, SundaySource } from '../src/types/sunday.ts';

async function previewOf(url: string, label: string): Promise<SundayPreview | null> {
  const page = await sourcePage(url);
  return page === null ? null : previewFrom(page.html, page.url, label);
}

async function withPreview(item: SundayItem): Promise<SundayItem> {
  return { ...item, preview: await previewOf(item.sourceUrl, item.sourceLabel) };
}

async function withSourcePreview(source: SundaySource): Promise<SundaySource> {
  return { ...source, preview: await previewOf(source.url, source.label) };
}

async function classicWithPreviews(issue: SundayIssue): Promise<SundayIssue> {
  const sections = await Promise.all(issue.sections.map(async (section) => ({ ...section, items: await Promise.all(section.items.map(withPreview)) })));
  return { ...issue, sections };
}

async function longWithPreviews(issue: SundayLongIssue): Promise<SundayLongIssue> {
  const [lead, rule, quickHits] = await Promise.all([
    withSourcePreview(issue.lead.source),
    withSourcePreview(issue.rule.source),
    Promise.all(issue.quickHits.map(async (hit) => ({ ...hit, source: await withSourcePreview(hit.source) }))),
  ]);
  return { ...issue, lead: { ...issue.lead, source: lead }, rule: { ...issue.rule, source: rule }, quickHits };
}

export async function commandPreview(issueDate: string): Promise<void> {
  const issue = isLongIssueFile(issueDate) ? await longWithPreviews(validatedLongIssue(issueDate)) : await classicWithPreviews(validated(issueDate, MIN_DRAFT_ITEMS));
  writeJson(statePaths(issueDate).issueFile, issue);
}
