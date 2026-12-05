import { describe, expect, it } from 'vitest';
import { missingSentinels, uiStringsIn, withoutComments, SENTINEL_STRINGS } from './tracerStrings';

describe('uiStringsIn', () => {
  it('takes short capitalised literals from UI code', () => {
    expect(uiStringsIn('Button("Trace a shot") { }\nText("Reset trace")')).toEqual(['Trace a shot', 'Reset trace']);
  });

  it('skips literals in comments', () => {
    expect(uiStringsIn('// Button("Free curve")\n/* Text("Trace golf") */\nText("Next")')).toEqual(['Next']);
  });

  it('keeps a URL inside a string from opening a comment', () => {
    expect(uiStringsIn('let url = "https://example.com"; Text("Done")')).toEqual(['Done']);
  });

  it('skips literals passed to logging calls', () => {
    expect(uiStringsIn('log("Adapty was already activated")\nlogger.error("Preview failed")\nText("Export")')).toEqual(['Export']);
  });

  it('skips every argument of a logging call, across lines', () => {
    expect(uiStringsIn('logger.error(\n  "Preview failed")\nlog("a", "Free curve")\nText("Next")')).toEqual(['Next']);
  });

  it('skips nested block comments', () => {
    expect(uiStringsIn('/* outer /* inner */ Text("Ghost") */ Text("Done")')).toEqual(['Done']);
  });

  it('keeps short all-caps buttons', () => {
    expect(uiStringsIn('Button("OK") Text("GIF")')).toEqual(['OK', 'GIF']);
  });

  it('skips identifiers, colours, log tags, interpolations and long sentences', () => {
    expect(uiStringsIn('"MixpanelToken" "FFAA00" "TAG: x" "Value \\(x)" "This label is far too long to be a button"')).toEqual([]);
  });
});

describe('withoutComments', () => {
  it('keeps escaped quotes inside strings', () => {
    expect(withoutComments('Text("a \\" // b") // gone')).toBe('Text("a \\" // b") ');
  });
});

describe('missingSentinels', () => {
  it('names the sentinels a snapshot lacks', () => {
    expect(missingSentinels(SENTINEL_STRINGS.slice(1))).toEqual([SENTINEL_STRINGS[0]]);
  });
});
