// The SFX and MUSIC switches in the corner, and which track is playing.
import { $ } from './dom.js';
import { isMuted, toggleMute, isMusicOn, toggleMusic, startMusic, stopMusic } from './sound.js';

function wire(button, toggle, label) {
  const draw = () => { button.textContent = label(); };
  button.addEventListener('click', () => { toggle(); draw(); button.blur(); });
  draw();
}
wire($('#mute'), toggleMute, () => (isMuted() ? 'SFX OFF' : 'SFX ON'));
wire($('#music'), toggleMusic, () => (isMusicOn() ? 'MUSIC ON' : 'MUSIC OFF'));

/** Loops a track (one of TRACKS), or null for silence. The MUSIC switch shows only when there is music. */
export function setMusic(track) {
  $('#music').hidden = !track;
  if (track) startMusic(track);
  else stopMusic();
}
