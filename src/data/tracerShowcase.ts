import type { PictureCard } from '../types/feature';
import type { VideoLoop } from '../types/video';

export const TRACER_HIGHLIGHTS: readonly PictureCard[] = [
  {
    title: 'Automatic ball tracking',
    body: 'Pick a swing and Tracer finds the strike and follows the ball through the air. Move the start and the landing by hand whenever you want.',
    picture: { src: '/media/tracer/features/whole-flight.webp', alt: 'A golf shot over a large oak tree, traced from the club to the landing' },
  },
  {
    title: 'Follows a disc too',
    body: 'Tap the disc at release and Tracer follows it. For putts and other sports, Other sport draws the line through points you place.',
    picture: { src: '/media/tracer/features/disc-follow.webp', alt: 'A disc golfer by a pond with the flight of the disc drawn in pink and blue' },
  },
  {
    title: 'The line stays put',
    body: 'The line stays in place when the camera moves, so you can film with the phone in your hands. No tripod needed.',
    picture: { src: '/media/tracer/features/landing-scope.webp', alt: 'A golfer watching a white line come down to a marked landing on the fairway' },
  },
];

export const TRACER_PREVIEW: VideoLoop = {
  src: '/media/tracer/app-preview.mp4',
  poster: '/media/tracer/app-preview.webp',
  description: 'Golf swings traced in the app, with the line in different looks and motion effects, a distance counter and the landing',
  caption: 'Real swings, traced in the app.',
};
