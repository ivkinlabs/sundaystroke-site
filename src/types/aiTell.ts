export type AiTellScope = 'site' | 'guides';

export interface AiTell {
  name: string;
  scope: AiTellScope;
  pattern: RegExp;
}
