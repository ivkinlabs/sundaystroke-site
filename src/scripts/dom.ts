export function requireIn<T extends Element>(root: ParentNode, selector: string, owner: string): T {
  const element = root.querySelector<T>(selector);
  if (!element) throw new Error(`${owner} is missing ${selector}`);
  return element;
}
