// Records the same three words in several Mac voices for review.html.
// Usage: npm run voices
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { speak } from './say.mjs';

// Add a name here after downloading it in System Settings > Accessibility > Spoken Content.
const voices = ['Samantha', 'Samantha (Enhanced)', 'Ava (Premium)', 'Zoe (Premium)', 'Evan (Enhanced)', 'Daniel', 'Karen', 'Moira', 'Tessa'];
const installed = execFileSync('say', ['-v', '?'], { encoding: 'utf8' });
const dir = fileURLToPath(new URL('../audio/voices/', import.meta.url));
rmSync(dir, { recursive: true, force: true });
mkdirSync(dir, { recursive: true });
const made = ['system', ...voices.filter((v) => installed.split('\n').some((l) => l.startsWith(`${v} `) && /^\s+en_/.test(l.slice(v.length))))].map((voice, i) => {
  const file = `audio/voices/${i + 1}.m4a`;
  speak('iris. [[slnc 600]] siren. [[slnc 600]] violent.', `${dir}${i + 1}.m4a`, { voice, rate: 140 });
  return { voice: voice === 'system' ? 'System voice (set in Settings)' : voice, file };
});
writeFileSync(`${dir}voices.json`, `${JSON.stringify(made, null, 2)}\n`);
console.log(made.map((m) => m.voice).join(', '));
