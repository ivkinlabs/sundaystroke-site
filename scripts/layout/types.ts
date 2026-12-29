export interface Viewport {
  name: string;
  width: number;
  height: number;
}

export interface SiteUnderCheck {
  url: string;
  stop: () => Promise<void>;
}

export interface LayoutOptions {
  site: string | null;
  shotsDir: string | null;
  paths: readonly string[];
}

export interface PageMeasure {
  overflow: number;
  brokenImages: readonly string[];
  clippedText: readonly string[];
}

export interface PageJob {
  path: string;
  viewport: Viewport;
}

export interface PageResult extends PageJob {
  problems: readonly string[];
  slices: readonly Buffer[];
}
