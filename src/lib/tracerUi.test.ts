import { describe, expect, it } from 'vitest';
import { missingUiNames, retiredNamesIn, uiNamesIn } from './tracerUi';

const STRINGS: ReadonlySet<string> = new Set(['Trace a shot', 'Export', 'Save', 'Share', 'Start', 'Change start frame', 'Settings', 'Shot type', 'Any sport', 'Impact frame', 'Next', 'Style']);

describe('uiNamesIn', () => {
  it('reads every name after tap, split at commas, or, and and then', () => {
    expect(uiNamesIn('Tap Trace a shot and pick the swing. Then tap Export, then Save or Share.', STRINGS)).toEqual([
      'Trace a shot and pick the swing',
      'Export',
      'Save',
      'Share',
    ]);
  });

  it('reads the names around an arrow and before a screen, button, tool or sheet', () => {
    expect(uiNamesIn('If the start is wrong, tap Start → Change start frame. On the Impact frame screen, open the Style sheet.', STRINGS)).toEqual([
      'Start',
      'Change start frame',
      'Impact frame',
      'Style',
    ]);
  });

  it('takes only the name right before an arrow', () => {
    expect(uiNamesIn('You can change it using Settings > Shot type.', STRINGS)).toEqual(['Settings', 'Shot type']);
  });

  it('reads a quoted name after tap', () => {
    expect(uiNamesIn('Tap “Change start frame” again.', STRINGS)).toEqual(['Change start frame']);
  });

  it('skips lowercase targets such as the home screen or the ball', () => {
    expect(uiNamesIn('Back on the home screen, tap the ball.', STRINGS)).toEqual([]);
  });
});

describe('missingUiNames', () => {
  it('passes an app string followed by ordinary words', () => {
    expect(missingUiNames('Tap Trace a shot and pick the swing. In Settings → Shot type, pick Any sport. Tap Next 3 times. Settings → Shot type makes golf the default.', STRINGS)).toEqual([]);
  });

  it('flags the retired home button and the Preview button', () => {
    expect(missingUiNames('Tap Trace golf on the home screen. Tap Preview to check it.', STRINGS)).toEqual(['Trace golf on the home screen', 'Preview to check it']);
  });

  it('flags a retired name that starts with a shorter app string', () => {
    expect(missingUiNames('Tap Free curve on the home screen. Tap Export chip to save.', new Set([...STRINGS, 'Free']))).toEqual(['Free curve on the home screen']);
  });

  it('flags a capitalised word that runs on from an app string', () => {
    expect(missingUiNames('Tap Export Movie.', STRINGS)).toEqual(['Export Movie']);
  });

  it('ends a name at a comma that runs on in lowercase', () => {
    expect(missingUiNames('Tap Next, pick a line, then tap the Export chip. Tap Distance, type a number and tap Set.', new Set([...STRINGS, 'Distance', 'Set']))).toEqual([]);
  });

  it('passes the App Store subscription screens', () => {
    expect(missingUiNames('Tap your name, then Subscriptions. Tap SundayStroke Tracer, then Cancel Subscription.', STRINGS)).toEqual([]);
  });

  it('flags names after a comma, after the, and in quotes', () => {
    expect(missingUiNames('Tap Export, Fake. Tap the Fakebutton. Tap “Fake button”.', STRINGS)).toEqual(['Fake', 'Fakebutton', 'Fake button']);
  });

  it('checks every name joined by or, and or then', () => {
    expect(missingUiNames('Tap Export or Preview to check.', STRINGS)).toEqual(['Preview to check']);
    expect(missingUiNames('Then tap Save or Preview.', STRINGS)).toEqual(['Preview']);
  });

  it('checks the name on both sides of an arrow', () => {
    expect(missingUiNames('Preview → Save.', STRINGS)).toEqual(['Preview']);
  });

  it('reads a UI noun at the start of a sentence', () => {
    expect(missingUiNames('The Preview button is gone.', STRINGS)).toEqual(['Preview']);
  });

  it('stops a name at a dash', () => {
    expect(missingUiNames('Tap Save — it goes to Photos.', STRINGS)).toEqual([]);
  });

  it('flags a retired name the snapshot still holds as a tip', () => {
    expect(missingUiNames('Tap Color segments.', new Set([...STRINGS, 'Color segments']))).toEqual(['Color segments']);
  });

  it('passes names of Photos and the app itself', () => {
    expect(missingUiNames('Open Photos and tap Tracer.', STRINGS)).toEqual([]);
  });
});

describe('retiredNamesIn', () => {
  it('finds retired names with no cue in front of them', () => {
    expect(retiredNamesIn('In Trace golf, select the ball. Open the Free curve mode.')).toEqual(['Trace golf', 'Free curve']);
  });

  it('leaves the lowercase word preview alone', () => {
    expect(retiredNamesIn('A preview of the line plays as you edit.')).toEqual([]);
    expect(retiredNamesIn('Preview the clip before you share it.')).toEqual([]);
  });

  it('leaves prose about tracing golf balls and the tour alone', () => {
    expect(retiredNamesIn('Trace golf balls and discs on iPhone. The DGPT season ends in October.')).toEqual([]);
  });

  it('finds a retired name in the plural', () => {
    expect(retiredNamesIn('Pick one of the 3D looks.')).toEqual(['3D looks']);
  });

  it('finds a retired name in lower case', () => {
    expect(retiredNamesIn('Use the free curve mode for a disc.')).toEqual(['free curve']);
  });
});
