// Puts the pets' files together: pets/catalog.json (types, rarities, eggs and
// numbers) and one file for each set in pets/sets/. No browser code, so the
// drawing script and the tests use it too.

const find = (list, id) => list.find((x) => x.id === id);

/**
 * A set's pets come from one tower, or from the weekly words ("weekly"). Every pet gets
 *   set     its set's id
 *   types   its types in full: [{ id, name, colors, trail }]
 *   rank    what is said under its name, { name, color }: its rarity (level 1 to 3),
 *           or a title for a tower's last pet and for a pet of the week
 * files: { [set id]: what is in pets/sets/<set id>.json }
 */
export function buildCatalog(settings, files) {
  const { types, rarities, titles } = settings;
  const sets = settings.sets.map((set) => ({
    ...set,
    pets: files[set.id].pets.map((pet) => ({
      ...pet,
      set: set.id,
      types: pet.types.map((id) => find(types, id)),
      rank: titles[pet.level] ?? (set.rarities ? find(rarities, set.rarities[pet.level - 1]) : titles.week),
    })),
  }));
  return { ...settings, sets, pets: sets.flatMap((s) => s.pets) };
}
