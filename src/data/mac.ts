import type { FaqItem } from '../types/tutorial';
import type { MacFeature, MacRequirements, MacShortcut } from '../types/mac';

export const MAC_PAGE_PATH: string = '/mac/';
export const MAC_RELEASE_BUCKET: string = 'https://pub-a8419a343cb544959b5d5d7eecb9f55d.r2.dev';
export const MAC_DOWNLOAD_URL: string = `${MAC_RELEASE_BUCKET}/SundayStroke.zip`;
export const MAC_UPDATE_FEED_URL: string = `${MAC_RELEASE_BUCKET}/appcast.xml`;

export const MAC_REQUIREMENTS: MacRequirements = {
  chip: 'A Mac with Apple silicon (M1 or later)',
  minimumMacos: 'macOS 26 or later',
};

export const MAC_FEATURES: readonly MacFeature[] = [
  {
    title: 'Golf, traced for you',
    body: 'Drop a golf video on the window or press ⌘O. The app finds the strike, follows the ball and keeps the line in place when the camera moved. If it misses, track again from the frame at the playhead (⇧⌘T) or draw the trace by hand.',
  },
  {
    title: 'Disc golf from one click',
    body: 'Open a disc golf video with ⌥⌘O, click the disc as it leaves the hand, and the app follows it. Track Disc (⌘T) tracks again from a point you placed. Trim either end of the line, add points to bend it onto the disc and drag where it lands.',
  },
  {
    title: 'Any other sport by hand',
    body: 'Open the video with ⌃⌘O and place points along the flight. Step frame by frame with the arrow keys, and add or delete a point at the playhead. Zoom in with ⌘= or a pinch to put a point right on a small ball, and ⌘0 fits the picture again.',
  },
  {
    title: 'A whole range session at once',
    body: 'Find Shots in Recording (⇧⌘O) lists every shot in a long range video. Review them in a grid, save each as its own traced shot, export them as separate movies or join them into one highlight video.',
  },
  {
    title: 'From Photos or a file',
    body: 'Import a golf video straight from your Photos library with ⇧⌘I, or a disc golf one with ⌥⇧⌘I. With Photos access, an unedited slow-motion clip keeps its full frame rate. In a long range video, Choose Part to Trace (⇧⌘R) lets you pick the stretch you want to trace.',
  },
  {
    title: 'Shape the flight',
    body: 'Drag the apex and the curve handles, set where and when the ball lands, pick the strike frame and trim the end of the clip. On a golf line you drew by hand, the Ball Speed slider sets how fast the ball flies. Undo brings back any change, and Reset Trace (⌥⌘R) returns to the tracked line.',
  },
  {
    title: 'Style it and share it',
    body: 'Line styles and a custom gradient, width, fade, light, depth and tail, motion and landing effects, slow motion at impact, colour segments and a distance label with the number you type. Then Export Video (⌥⌘E), Share Video or Add Video to Photos.',
  },
  {
    title: 'A library you can tidy',
    body: 'Right-click a project in the library to duplicate it (⌘D) or delete it (⌥⌘⌫). Until you quit the app, Edit › Undo brings a deleted project back.',
  },
  {
    title: 'Settings and help',
    body: 'In SundayStroke › Settings, pick Smart, Fast or Off stabilization, turn the sound off in exports, or export 4K videos at 1080p. The Help menu reports an issue, suggests a feature, and opens the tutorials, the FAQ, the Privacy Policy and the Terms of Service.',
  },
];

export const MAC_SHORTCUTS: readonly MacShortcut[] = [
  { action: 'Open a golf video', keys: '⌘O' },
  { action: 'Open a disc golf video', keys: '⌥⌘O' },
  { action: 'Open a video of another sport', keys: '⌃⌘O' },
  { action: 'Import a golf video from Photos', keys: '⇧⌘I' },
  { action: 'Find every shot in a long recording', keys: '⇧⌘O' },
  { action: 'Choose the part of a long video to trace', keys: '⇧⌘R' },
  { action: 'Track the golf ball again from the playhead', keys: '⇧⌘T' },
  { action: 'Track the disc again from the point at the playhead', keys: '⌘T' },
  { action: 'Reset the trace', keys: '⌥⌘R' },
  { action: 'Zoom in, zoom out, fit the picture', keys: '⌘=, ⌘-, ⌘0' },
  { action: 'Duplicate the project', keys: '⌘D' },
  { action: 'Delete the project', keys: '⌥⌘⌫' },
  { action: 'Export the video', keys: '⌥⌘E' },
];

export const MAC_NOT_YET: readonly string[] = [
  'Correcting the camera tilt by hand, and the hang time card',
  'Cancelling a golf track while it runs',
  'Picking up the unfinished project when you open the app',
  'One video that draws the line of every shot in it together',
  'Sign in, Premium and deleting an account',
];

export const MAC_FAQS: readonly FaqItem[] = [
  {
    question: 'Do I need an account on the Mac?',
    answer: 'No. The Mac app has no sign-in yet, and everything it does today works without an account. Nothing in it is locked behind Premium.',
  },
  {
    question: 'Does my iPhone Premium carry over to the Mac?',
    answer: 'There is nothing for it to unlock yet: the Mac app has no Premium and no sign-in, so it is not linked to your iPhone subscription.',
  },
  {
    question: 'How do I install it?',
    answer: 'Download the zip, open it from your Downloads folder to unzip it, drag SundayStroke into Applications and open it. The app is signed by us and notarized by Apple, so it opens like any other app.',
  },
  {
    question: 'How does it update?',
    answer: 'The app checks for a new version once a day and offers to install it. You can also choose Check for Updates in the SundayStroke menu.',
  },
  {
    question: 'Is it in the Mac App Store?',
    answer: 'Not yet. For now the Mac app is a direct download from this page.',
  },
];
