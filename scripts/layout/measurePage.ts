import type { PageMeasure } from './types.ts';

export async function measurePage(): Promise<PageMeasure> {
  const isScroller = (style: CSSStyleDeclaration): boolean => ['auto', 'scroll'].includes(style.overflowX);

  const spills = (element: HTMLElement): boolean => {
    const style = getComputedStyle(element);
    const isWider = element.clientWidth > 1 && element.scrollWidth > element.clientWidth + 1 && !isScroller(style);
    const isCutBelow = ['hidden', 'clip'].includes(style.overflowY) && element.scrollHeight > element.clientHeight + 1;
    return isWider || isCutBelow;
  };

  const isCutOff = (element: HTMLElement): boolean => {
    const box = element.getBoundingClientRect();
    for (let parent = element.parentElement; parent !== null && parent !== document.body; parent = parent.parentElement) {
      const style = getComputedStyle(parent);
      if (isScroller(style)) return false;
      if (style.overflowX === 'visible') continue;
      const frame = parent.getBoundingClientRect();
      if (box.left < frame.left - 1 || box.right > frame.right + 1 || box.top < frame.top - 1 || box.bottom > frame.bottom + 1) return true;
    }
    return box.right > 0 && box.left < -1;
  };

  const hasOwnText = (element: HTMLElement): boolean =>
    [...element.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && (node.textContent ?? '').trim() !== '');

  const isShown = (element: HTMLElement): boolean => element.getClientRects().length > 0 && getComputedStyle(element).clip === 'auto';

  const images = [...document.images].filter((image) => new URL(image.src).origin === location.origin);
  for (const image of images) image.loading = 'eager';
  await Promise.all(images.map((image) => image.decode().catch(() => undefined)));
  await document.fonts.ready;
  const text = [...document.body.querySelectorAll<HTMLElement>('*:not(script, style, noscript, svg, svg *)')].filter(hasOwnText);
  const clipped = text.filter((element) => isShown(element) && (spills(element) || isCutOff(element)));
  return {
    overflow: document.documentElement.scrollWidth - window.innerWidth,
    brokenImages: images.filter((image) => image.naturalWidth === 0).map((image) => image.currentSrc || image.src),
    clippedText: clipped.map((element) => `<${element.tagName.toLowerCase()}> "${(element.textContent ?? '').trim().slice(0, 60)}"`),
  };
}
