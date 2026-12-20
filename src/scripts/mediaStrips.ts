import { requireIn } from './dom';

const OWNER: string = 'Media strip';
const EDGE_TOLERANCE: number = 4;
const STEP_SHARE: number = 0.7;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

for (const strip of document.querySelectorAll('[data-media-strip]')) {
  const rail = requireIn<HTMLElement>(strip, '[data-rail]', OWNER);
  const prev = requireIn<HTMLButtonElement>(strip, '[data-rail-prev]', OWNER);
  const next = requireIn<HTMLButtonElement>(strip, '[data-rail-next]', OWNER);
  const controls = requireIn<HTMLElement>(strip, '[data-rail-controls]', OWNER);

  const sync = (): void => {
    controls.classList.toggle('md:flex', rail.scrollWidth > rail.clientWidth + EDGE_TOLERANCE);
    prev.disabled = rail.scrollLeft <= EDGE_TOLERANCE;
    next.disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - EDGE_TOLERANCE;
  };

  const step = (direction: number): void => {
    rail.scrollBy({ left: direction * rail.clientWidth * STEP_SHARE, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
  };

  prev.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));
  rail.addEventListener('scroll', sync, { passive: true });
  window.addEventListener('resize', sync);
  sync();
}
