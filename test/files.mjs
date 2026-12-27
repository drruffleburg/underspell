// Reads the game's own files, for the tests.
import { readFileSync, readdirSync } from 'node:fs';

export const root = new URL('../', import.meta.url);

export const read = (path) => JSON.parse(readFileSync(new URL(path, root)));

/** The names of a folder's JSON files, without the .json. */
export const names = (dir) => readdirSync(new URL(`${dir}/`, root)).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5));

export const readAll = (dir) => names(dir).map((name) => read(`${dir}/${name}.json`));

/** Every boss file's name. */
export const bosses = names('bosses');
