const NAME_COLOR_COUNT = 8;
const HASH_MULTIPLIER = 31;

export function getNameColor(author: string): string {
  let hash = 0;
  for (const char of author) {
    hash = (hash * HASH_MULTIPLIER + (char.codePointAt(0) ?? 0)) >>> 0;
  }
  return `var(--color-name-${hash % NAME_COLOR_COUNT})`;
}
