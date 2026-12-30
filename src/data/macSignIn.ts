export const MAC_SIGN_IN_PATH: string = '/mac/sign-in/';
export const MAC_SIGN_IN_CALLBACK: string = 'sundaystroke-signin://apple';

export function macSignInReturn(hash: string): string | null {
  const answer: string = hash.startsWith('#') ? hash.slice(1) : hash;
  if (answer === '') return null;
  return `${MAC_SIGN_IN_CALLBACK}?${answer}`;
}
