export function chromePath(): string {
  const path: string | undefined = process.env['CHROME_PATH'];
  if (path === undefined || path === '') throw new Error('Set CHROME_PATH to a Chrome or Chromium binary');
  return path;
}
