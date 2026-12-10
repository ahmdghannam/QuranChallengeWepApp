/** Pick a random element (uniform). */
export function pickRandomKind<T>(kinds: T[]): T {
  return kinds[Math.floor(Math.random() * kinds.length)]!;
}
