// Text -> .m4a using the Mac's built-in speech. To switch to ElevenLabs later,
// replace this one function (read the API key from an environment variable).
import { execFileSync } from 'node:child_process';
import { rmSync } from 'node:fs';

export function speak(text, outFile, { voice, rate }) {
  const tmp = `${outFile}.aiff`;
  try {
    execFileSync('say', ['-v', voice, '-r', String(rate), '-o', tmp, '--', text]);
    execFileSync('afconvert', ['-f', 'm4af', '-d', 'aac', '-b', '64000', tmp, outFile]);
  } finally {
    rmSync(tmp, { force: true });
  }
}
