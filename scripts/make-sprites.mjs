// Draws the placeholder boss art. Usage: npm run sprites
// Every layer of a boss is a 144x104 PNG, stacked by the game. You can skip this
// script and paint over the PNGs in any pixel editor. Re-running OVERWRITES them.
import { mkdirSync } from 'node:fs';
import { Pix } from './png.mjs';

const W = 144, H = 104;
const pix = () => new Pix(W, H);
function save(boss, layers) {
  const dir = new URL(`../assets/bosses/${boss}/`, import.meta.url).pathname;
  mkdirSync(dir, { recursive: true });
  for (const [name, p] of Object.entries(layers)) p.save(`${dir}${name}.png`);
}
const K = '#000000', WH = '#ffffff';

// ---------------------------------------------------------------- MOTHEW
{
  const fur = '#efe6ff', furD = '#b9a3e3', wing = '#8d6fd1', wingD = '#5b3fa0', wingL = '#c9b3f5', gold = '#ffd84a', red = '#ff4d5e';
  const wingL_ = pix();
  wingL_.poly([[68, 46], [52, 20], [28, 6], [6, 8], [2, 22], [8, 40], [20, 52], [44, 60], [68, 60]], wing);
  wingL_.poly([[68, 54], [40, 56], [20, 62], [14, 76], [22, 92], [32, 88], [38, 97], [48, 88], [60, 78], [68, 66]], wingD);
  wingL_.shade(wing, wingL, (x, y) => y < 17 + (30 - x) * 0.12 && (x + y) % 2 === 0);
  // Bites and lines of "writing": his wings are old book pages.
  for (const [x, y, r] of [[3, 33, 4], [13, 50, 4], [40, 8, 3]]) wingL_.ellipse(x, y, r, r, null);
  for (let i = 0; i < 5; i++) for (let x = 40 - i * 2; x < 60; x++) if ((x * 7 + i * 5) % 9 > 2) wingL_.shade(wing, wingD, (a, b) => a === x && b === 30 + i * 5);
  wingL_.ellipse(24, 28, 11, 11, K).ellipse(24, 28, 9, 9, gold).ellipse(25, 29, 5, 6, K).rect(21, 23, 3, 3, WH);
  wingL_.ellipse(38, 74, 7, 7, K).ellipse(38, 74, 5, 5, wingL).ellipse(38, 74, 2, 2, K);
  wingL_.outline(WH);

  const body = pix();
  body.ellipse(71.5, 80, 13, 20, furD);
  for (let y = 70; y < 100; y += 7) body.shade(furD, wing, (x, b) => b === y || b === y + 1);
  for (let a = 0; a < 40; a++) { const t = (a / 40) * Math.PI * 2; body.ellipse(71.5 + Math.cos(t) * 17, 60 + Math.sin(t) * 8, 3, 3.5, fur); }
  body.ellipse(71.5, 60, 17, 8, fur);
  body.shade(fur, furD, (x, y) => y > 64 && (x + y) % 2 === 0);
  body.poly([[71, 66], [58, 60], [58, 73]], red).poly([[72, 66], [86, 60], [86, 73]], red).rect(69, 63, 6, 7, gold);
  body.outline(K);

  const head = pix();
  head.path([[62, 26], [56, 14], [46, 6]], WH, 2);
  for (const [x, y] of [[60, 21], [57, 16], [53, 11], [49, 8]]) head.line(x, y, x - 8, y + 2, furD).line(x, y, x + 2, y - 7, furD);
  head.ellipse(71.5, 40, 20, 17, fur);
  for (let a = 0; a < 26; a++) { const t = (a / 26) * Math.PI * 2; head.ellipse(71.5 + Math.cos(t) * 19, 40 + Math.sin(t) * 16, 2.5, 2.5, fur); }
  head.mirror();
  head.shade(fur, furD, (x, y) => y > 52 && (x + y) % 2 === 0);
  head.outline(K);

  const eyes = (draw) => { const p = pix(); draw(p); return p; };
  const monocle = (p) => p.ring(82, 38, 11, 11, gold, 2).path([[92, 42], [95, 52], [91, 62]], gold);
  save('mothew', {
    wing: wingL_, body, head,
    idle: eyes((p) => { for (const x of [61, 82]) p.ellipse(x, 38, 8, 9, K).ellipse(x, 40, 4, 5, red).rect(x - 4, 32, 3, 4, WH).rect(x + 2, 42, 2, 2, WH); monocle(p); p.path([[67, 51], [70, 53], [74, 53], [77, 51]], K, 1); }),
    smug: eyes((p) => { for (const x of [61, 82]) p.ellipse(x, 39, 8, 8, K).ellipse(x, 41, 4, 4, red); p.line(51, 29, 68, 36, K, 3).line(92, 29, 75, 36, K, 3); monocle(p); p.ellipse(71.5, 51, 7, 4, K).rect(66, 49, 12, 2, WH); }),
    hurt: eyes((p) => { p.path([[55, 32], [65, 38], [55, 44]], K, 2).path([[88, 32], [78, 38], [88, 44]], K, 2); p.ellipse(71.5, 51, 4, 4, K).ellipse(71.5, 53, 2, 1.5, red); p.ring(102, 20, 8, 8, gold, 2); }),
    beaten: eyes((p) => { for (const x of [61, 82]) p.path([[x - 6, 38], [x - 3, 41], [x + 3, 41], [x + 6, 38]], K, 2); p.path([[66, 50], [69, 53], [74, 53], [77, 50]], K, 2); p.rect(55, 45, 5, 2, '#ff9fc0').rect(84, 45, 5, 2, '#ff9fc0'); }),
  });
}

// ---------------------------------------------------------------- BLOTCH
{
  const ink = '#1c3fd6', inkD = '#10207a', inkL = '#5f8bff', gold = '#ffd84a', goldD = '#c98a12', red = '#ff4d5e';
  const body = pix();
  body.ellipse(71.5, 62, 44, 36, ink).rect(14, 84, 116, 12, ink);
  body.ellipse(20, 91, 13, 8, ink).ellipse(123, 91, 13, 8, ink).ellipse(71.5, 93, 56, 9, ink);
  body.ellipse(30, 66, 10, 16, ink).ellipse(113, 66, 10, 16, ink);
  body.shade(ink, inkD, (x, y) => ((x - 64) / 46) ** 2 + ((y - 52) / 36) ** 2 > 1);
  body.shade(ink, inkD, (x, y) => ((x - 64) / 41) ** 2 + ((y - 50) / 32) ** 2 > 1 && (x + y) % 2 === 0);
  body.ellipse(42, 44, 6, 9, inkL).ellipse(40, 42, 2, 4, WH).ellipse(37, 60, 2, 3, inkL);
  body.ellipse(98, 84, 4, 3, inkL).ellipse(22, 89, 4, 2, inkL);
  for (const [x, y, r] of [[6, 70, 3], [137, 64, 4], [130, 48, 2], [12, 52, 2]]) body.ellipse(x, y, r, r + 1, ink);
  body.outline(WH);

  const crown = pix();
  crown.poly([[50, 30], [46, 8], [58, 18], [71.5, 3], [85, 18], [98, 8], [94, 30]], gold).rect(50, 26, 45, 7, goldD);
  crown.ellipse(46, 8, 3, 3, red).ellipse(71.5, 4, 3, 3, red).ellipse(97, 8, 3, 3, red);
  for (const x of [57, 71, 85]) crown.rect(x, 28, 3, 3, WH);
  crown.shade(gold, goldD, (x, y) => x > 80 && (x + y) % 2 === 0);
  crown.outline(K);

  const face = (draw) => { const p = pix(); draw(p); return p; };
  const teeth = (p, y, h) => { for (let x = 50; x <= 92; x += 7) p.rect(x, y, 6, h, WH); };
  save('blotch', {
    body, crown,
    idle: face((p) => { p.ellipse(55, 50, 10, 11, WH).ellipse(58, 52, 4, 5, K).ellipse(89, 50, 8, 9, WH).ellipse(89, 52, 3, 4, K); p.poly([[46, 68], [98, 68], [90, 82], [72, 87], [54, 82]], K); teeth(p, 68, 6); p.ellipse(72, 82, 10, 3, red); }),
    smug: face((p) => { p.ellipse(55, 50, 11, 11, WH).ellipse(59, 53, 3, 4, red).ellipse(89, 50, 9, 10, WH).ellipse(86, 53, 3, 4, red); p.poly([[40, 34], [70, 46], [70, 50], [40, 44]], inkD).poly([[103, 34], [76, 46], [76, 50], [103, 44]], inkD); p.poly([[42, 64], [102, 64], [94, 84], [72, 90], [50, 84]], K); teeth(p, 64, 7); p.ellipse(72, 84, 12, 3, red); }),
    hurt: face((p) => { p.path([[47, 42], [60, 50], [47, 58]], WH, 3).path([[97, 42], [84, 50], [97, 58]], WH, 3); p.path([[50, 76], [57, 70], [64, 76], [71, 70], [78, 76], [85, 70], [92, 76]], WH, 3); }),
    beaten: face((p) => { p.ellipse(55, 50, 10, 11, WH).ellipse(55, 53, 7, 7, K).rect(51, 48, 4, 4, WH).ellipse(89, 50, 10, 11, WH).ellipse(89, 53, 7, 7, K).rect(85, 48, 4, 4, WH); p.path([[62, 74], [67, 70], [77, 70], [82, 74]], WH, 2); p.ellipse(44, 66, 2, 4, inkL); }),
  });
}

// ---------------------------------------------------------------- GRAMMAW
{
  const skin = '#6fc25a', skinD = '#3c8a3f', belly = '#e4efb0', hair = '#f2f2fa', hairD = '#b4b6d0', shawl = '#c2457a', shawlD = '#7f2552', red = '#ff3b47', redD = '#a3121f', gold = '#ffd84a';
  const body = pix();
  body.ellipse(71.5, 84, 46, 24, shawl).rect(26, 84, 92, 20, shawl);
  body.shade(shawl, shawlD, (x, y) => (x + y) % 10 < 2 || (x - y + 200) % 10 < 2);
  body.poly([[56, 62], [88, 62], [72, 94]], belly);
  body.ellipse(71.5, 80, 5, 5, gold).ellipse(71.5, 80, 2, 2, red);
  for (let x = 24; x < 120; x += 6) body.rect(x, 99, 3, 5, hair);
  body.ellipse(34, 92, 9, 7, skin);
  body.outline(WH);

  const head = pix();
  head.ellipse(71.5, 12, 14, 11, hair).ring(71.5, 12, 10, 7, hairD).ring(71.5, 12, 5, 3, hairD);
  head.ellipse(71.5, 26, 32, 10, hair);
  for (let x = 42; x < 102; x += 6) head.line(x, 30, 71 + (x - 71) * 0.5, 18, hairD);
  head.ellipse(71.5, 50, 44, 22, skin).ellipse(50, 33, 14, 13, skin).ellipse(93, 33, 14, 13, skin);
  head.ellipse(71.5, 62, 34, 10, belly).shade(belly, skin, (x, y) => y < 59);
  head.shade(skin, skinD, (x, y) => ((x - 71.5) / 41) ** 2 + ((y - 46) / 20) ** 2 > 1 && y > 48 && (x + y) % 2 === 0);
  for (const [x, y, r] of [[34, 48, 3], [40, 56, 2], [107, 46, 3], [102, 54, 2], [71, 34, 2]]) head.ellipse(x, y, r, r, skinD);
  head.outline(WH);

  const pen = pix();
  pen.poly([[112, 20], [124, 20], [124, 78], [112, 78]], red).rect(120, 20, 4, 58, redD).rect(111, 14, 14, 7, K).rect(112, 14, 12, 6, hair).rect(114, 24, 2, 40, '#ff9aa0');
  pen.rect(125, 20, 3, 26, gold).rect(123, 20, 4, 3, gold);
  pen.poly([[112, 78], [124, 78], [119, 92], [117, 92]], hairD).rect(117, 90, 3, 5, red);
  pen.ellipse(118, 66, 11, 7, skin); for (const y of [62, 66, 70]) pen.line(110, y, 120, y, skinD);
  pen.outline(WH);

  const face = (draw) => { const p = pix(); draw(p); return p; };
  const specs = (p) => p.ring(50, 34, 14, 12, gold, 2).ring(93, 34, 14, 12, gold, 2).rect(63, 33, 17, 2, gold);
  save('grammaw', {
    body, head, pen,
    idle: face((p) => { for (const x of [50, 93]) p.ellipse(x, 34, 10, 9, WH).rect(x - 6, 33, 12, 4, K).rect(x - 4, 33, 2, 2, WH); specs(p); p.path([[40, 56], [52, 60], [71, 61], [91, 60], [103, 56]], K, 2); }),
    smug: face((p) => { for (const x of [50, 93]) p.ellipse(x, 34, 11, 10, WH).rect(x - 5, 34, 11, 4, red); p.line(37, 22, 62, 30, skinD, 4).line(106, 22, 81, 30, skinD, 4); specs(p); p.poly([[38, 54], [105, 54], [92, 66], [71, 69], [51, 66]], K).ellipse(71.5, 65, 15, 4, '#ff8fa8'); }),
    hurt: face((p) => { p.path([[43, 28], [56, 34], [43, 40]], K, 2).path([[100, 28], [87, 34], [100, 40]], K, 2); p.ellipse(71.5, 60, 9, 6, K); p.ring(50, 22, 14, 12, gold, 2).ring(93, 24, 14, 12, gold, 2).line(63, 20, 80, 24, gold, 2); }),
    beaten: face((p) => { for (const x of [50, 93]) p.path([[x - 8, 37], [x - 4, 32], [x + 4, 32], [x + 8, 37]], K, 2); specs(p); p.poly([[48, 55], [95, 55], [84, 65], [71, 67], [59, 65]], K).ellipse(71.5, 64, 9, 3, '#ff8fa8'); p.rect(34, 50, 7, 3, '#ff9fc0').rect(103, 50, 7, 3, '#ff9fc0'); }),
  });
}
console.log('Sprites written to assets/bosses/');
