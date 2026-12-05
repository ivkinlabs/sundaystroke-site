import { describe, expect, it } from 'vitest';
import { TRACER_STRINGS } from './tracerStrings';
import { missingSentinels } from '../lib/tracerStrings';

describe('tracer strings snapshot', () => {
  it('holds the strings every page relies on', () => {
    expect(missingSentinels(TRACER_STRINGS.strings)).toEqual([]);
  });
});
