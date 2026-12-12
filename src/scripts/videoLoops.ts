interface LoopControls {
  video: HTMLVideoElement;
  button: HTMLButtonElement;
  playIcon: SVGElement;
  pauseIcon: SVGElement;
}

function requireIn<T extends Element>(root: Element, selector: string): T {
  const element = root.querySelector<T>(selector);
  if (!element) throw new Error(`Video loop is missing ${selector}`);
  return element;
}

function controlsFor(root: Element): LoopControls {
  return {
    video: requireIn<HTMLVideoElement>(root, 'video'),
    button: requireIn<HTMLButtonElement>(root, 'button'),
    playIcon: requireIn<SVGElement>(root, '[data-icon="play"]'),
    pauseIcon: requireIn<SVGElement>(root, '[data-icon="pause"]'),
  };
}

function showPlaying(controls: LoopControls, playing: boolean): void {
  const name = controls.button.dataset.name;
  if (!name) throw new Error('Video loop button is missing data-name');
  controls.button.setAttribute('aria-label', `${playing ? 'Pause' : 'Play'} the ${name} video`);
  controls.playIcon.classList.toggle('hidden', playing);
  controls.pauseIcon.classList.toggle('hidden', !playing);
}

const motionAllowed = window.matchMedia('(prefers-reduced-motion: no-preference)');
const loops = Array.from(document.querySelectorAll('[data-video-loop]'), controlsFor);
const pausedByVisitor = new WeakSet<HTMLVideoElement>();

function playMuted(video: HTMLVideoElement): void {
  void video.play().catch(() => undefined);
}

function startUnlessPausedByVisitor(video: HTMLVideoElement): void {
  if (pausedByVisitor.has(video)) return;
  playMuted(video);
}

function syncWithMotionPreference(): void {
  for (const { video } of loops) {
    if (motionAllowed.matches) startUnlessPausedByVisitor(video);
    else video.pause();
  }
}

for (const controls of loops) {
  const { video, button } = controls;
  video.addEventListener('play', () => showPlaying(controls, true));
  video.addEventListener('pause', () => showPlaying(controls, false));
  button.addEventListener('click', () => {
    if (video.paused) {
      pausedByVisitor.delete(video);
      playMuted(video);
    } else {
      pausedByVisitor.add(video);
      video.pause();
    }
  });
}

syncWithMotionPreference();
motionAllowed.addEventListener('change', syncWithMotionPreference);
