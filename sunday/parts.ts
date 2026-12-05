import type { SundayLongIssue, SundayPreview, SundaySectionKey } from '../src/types/sunday.ts';

export type PartKind = 'lead' | 'rule' | 'drill' | 'quick hit';

export interface IssuePart {
  kind: PartKind;
  headline: string;
  section: SundaySectionKey;
  sourceLabel: string;
  sourceUrl: string;
  published: string | null;
  preview: SundayPreview | null;
  claim: string;
}

export function issueParts(issue: SundayLongIssue): readonly IssuePart[] {
  const { lead, rule, drill } = issue;
  return [
    { kind: 'lead', headline: lead.headline, section: 'golf', sourceLabel: lead.sourceLabel, sourceUrl: lead.sourceUrl, published: lead.published, preview: lead.preview, claim: [lead.headline, lead.body, lead.take].join('\n\n') },
    { kind: 'rule', headline: rule.headline, section: 'golf', sourceLabel: rule.sourceLabel, sourceUrl: rule.sourceUrl, published: null, preview: null, claim: [`${rule.rule}: ${rule.headline}`, rule.body, rule.diagram.caption].join('\n\n') },
    { kind: 'drill', headline: drill.headline, section: 'golf', sourceLabel: drill.sourceLabel, sourceUrl: drill.sourceUrl, published: null, preview: null, claim: [drill.headline, drill.body, ...drill.steps, drill.drawing.caption].join('\n\n') },
    ...issue.quickHits.map((hit): IssuePart => ({ kind: 'quick hit', headline: hit.headline, section: hit.section, sourceLabel: hit.sourceLabel, sourceUrl: hit.sourceUrl, published: hit.published, preview: hit.preview, claim: [hit.headline, hit.body].join('\n\n') })),
  ];
}

export function isNews(part: IssuePart): boolean {
  return part.kind === 'lead' || part.kind === 'quick hit';
}

export function partUrls(issue: SundayLongIssue): readonly string[] {
  return issueParts(issue).map((part) => part.sourceUrl);
}
