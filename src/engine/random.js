// Picking at random. Pass your own `random` to get the same picks every time, as the tests do.

export function shuffle(items, random = Math.random) {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const pickOne = (items, random = Math.random) => items[Math.floor(random() * items.length)];
