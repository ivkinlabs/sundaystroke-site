import type { FaqItem } from '../types/tutorial';

export const TRACER_FAQS: readonly FaqItem[] = [
  {
    question: 'Does Tracer work as a golf shot tracer?',
    answer: 'Yes. On iPhone it finds the strike, follows the ball and draws a TV-style tracer line along the shot on your swing video. Disc golf draws the same kind of line for a disc, and Other sport for a putt.',
  },
  {
    question: 'Do I need a tripod?',
    answer: 'No. The line stays in place when the camera moves. Clear, reasonably steady footage still makes tracing easier.',
  },
  {
    question: 'Can I fix automatic tracking?',
    answer: 'Yes. Move the start or the landing, or reset the trace to run the automatic detection again. You can also draw it by hand.',
  },
  {
    question: 'Does it work on videos I already have?',
    answer: 'Yes, you pick a video from your Photos library. It traces best when the ball or disc is clearly visible as it leaves the club or hand.',
  },
  {
    question: 'Does Tracer know how far my shot went?',
    answer: 'No. Tracer does not work out how far it went. The distance label shows the number you type, and a counter runs up to it during the flight.',
  },
  {
    question: 'Is there a watermark?',
    answer: 'Free saves carry a small watermark and an end card. Premium saves have neither and are unlimited.',
  },
  {
    question: 'Which iPhone videos work best?',
    answer: 'Clips filmed from behind the golfer, on the normal 1x lens, with the ball visible against trees or a darker background, and the whole flight in the frame.',
  },
];
