// Turns every list in words/ into audio clips plus audio/manifest.json.
// Usage: npm run audio
//        npm run audio -- --voice Daniel --rate 130
// The default, "system", is the voice set in System Settings (currently a Siri voice).
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { listIds, readList } from './words.mjs';
import { speak } from './say.mjs';

const { values } = parseArgs({ options: { voice: { type: 'string', default: 'system' }, rate: { type: 'string', default: '140' } } });
const root = fileURLToPath(new URL('..', import.meta.url));

// Check every list before touching any audio, so a typo can't leave things half done.
const ids = listIds();
if (!ids.length) throw new Error('No lists found in words/');
const parsed = ids.map((id) => ({ id, words: readList(id) }));

const lists = parsed.map(({ id, words }) => {
  const dir = `audio/${id}`;
  rmSync(`${root}${dir}`, { recursive: true, force: true });
  mkdirSync(`${root}${dir}`, { recursive: true });
  return {
    id,
    words: words.map(({ word, sentence }, i) => {
      const base = `${dir}/${String(i + 1).padStart(2, '0')}`;
      speak(word, `${root}${base}.m4a`, values);
      // Like a spelling test: the word, a sentence using it, then the word again.
      if (sentence) speak(`${word}. [[slnc 500]] ${sentence} [[slnc 600]] ${word}.`, `${root}${base}-sentence.m4a`, values);
      console.log(`${id}  ${word}`);
      return { word, audio: `${base}.m4a`, ...(sentence && { sentence, sentenceAudio: `${base}-sentence.m4a` }) };
    }),
  };
});
writeFileSync(`${root}audio/manifest.json`, `${JSON.stringify({ voice: values.voice, lists }, null, 2)}\n`);
console.log(`Done: ${lists.length} list(s), voice ${values.voice}. The game uses the newest: ${lists.at(-1).id}`);
