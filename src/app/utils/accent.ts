/** The card colours repeat in this order, same as the design. */
const ACCENTS = ['red', 'orange', 'green', 'blue', 'purple'];

export function accentFor(index: number): string {
  return `var(--${ACCENTS[index % ACCENTS.length]})`;
}