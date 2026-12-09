// Text -> .m4a using the Mac's built-in speech. voice "system" means whatever is
// set in System Settings > Accessibility > Spoken Content > System voice, which
// is the only way to reach Siri voices: \`say\` can't select them by name. To switch to ElevenLabs later,
// replace this one function (read the API key from an environment variable).
import { execFileSync } from 'node:child_process';
import { rmSync } from 'node:fs';

export function speak(text, outFile, { voice, rate }) {
  const tmp = `${outFile}.aiff`;
  try {
    execFileSync('say', [...(voice === 'system' ? [] : ['-v', voice]), '-r', String(rate), '-o', tmp, '--', text]);
    execFileSync('afconvert', ['-f', 'm4af', '-d', 'aac', '-b', '64000', tmp, outFile]);
  } finally {
    rmSync(tmp, { force: true });
  }
}
