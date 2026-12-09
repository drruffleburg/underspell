// Lines up what was typed with the correct spelling, so the miss screen can
// highlight only the letters that differ (edit distance, then walk back).

/** @returns {{ given: {ch: string, ok: boolean}[], expected: {ch: string, ok: boolean}[] }} */
export function diffLetters(given, expected) {
  const a = [...given];
  const b = [...expected];
  const same = (i, j) => a[i].toLowerCase() === b[j].toLowerCase();
  const d = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(
        d[i - 1][j - 1] + (same(i - 1, j - 1) ? 0 : 1),
        d[i - 1][j] + 1,
        d[i][j - 1] + 1,
      );
    }
  }
  const outA = a.map((ch) => ({ ch, ok: false }));
  const outB = b.map((ch) => ({ ch, ok: false }));
  let i = a.length;
  let j = b.length;
  while (i > 0 && j > 0) {
    const match = same(i - 1, j - 1);
    if (d[i][j] === d[i - 1][j - 1] + (match ? 0 : 1)) {
      i--; j--;
      outA[i].ok = outB[j].ok = match;
    } else if (d[i][j] === d[i - 1][j] + 1) i--;
    else j--;
  }
  return { given: outA, expected: outB };
}
