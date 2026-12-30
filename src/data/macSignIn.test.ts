import { describe, expect, it } from 'vitest';
import { macSignInReturn } from './macSignIn';

describe('macSignInReturn', () => {
  it("hands Apple's answer back to the Mac app as its query", () => {
    expect(macSignInReturn('#state=s1&code=c1&id_token=t1')).toBe('sundaystroke-signin://apple?state=s1&code=c1&id_token=t1');
  });

  it('hands back a cancelled sign-in so the app stops waiting', () => {
    expect(macSignInReturn('#error=user_cancelled_authorize&state=s1')).toBe(
      'sundaystroke-signin://apple?error=user_cancelled_authorize&state=s1',
    );
  });

  it('stays on the page when Apple sent no answer', () => {
    expect(macSignInReturn('')).toBeNull();
    expect(macSignInReturn('#')).toBeNull();
  });
});
