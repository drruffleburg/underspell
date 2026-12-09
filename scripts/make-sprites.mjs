// Draws the placeholder boss art. Usage: npm run sprites
// Every layer of a boss is a 144x104 PNG, stacked by the game. You can skip this
// script and paint over the PNGs in any pixel editor. Re-running OVERWRITES them.
// To redraw only some bosses: npm run sprites -- oinkley ottoline
import { mkdirSync } from 'node:fs';
import { Pix } from './png.mjs';

const W = 144, H = 104;
const pix = () => new Pix(W, H);
const only = process.argv.slice(2);
function save(boss, layers) {
  if (only.length && !only.includes(boss)) return;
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
// ---------------------------------------------------------------- SNAILBERT (mail snail)
{
  const skin = '#62c9a5', skinD = '#2f8a6c', shell = '#ef9a3c', shellD = '#a85a1c', shellL = '#ffd08a', cap = '#3d6fd1', capD = '#213f8a', gold = '#ffd84a', paper = '#f4f1e4', red = '#ff4d5e';
  const body = pix();
  body.ellipse(72, 92, 62, 10, skin).ellipse(26, 64, 15, 24, skin).rect(13, 64, 27, 28, skin);
  body.shade(skin, skinD, (x, y) => y > 96 || (y > 92 && (x + y) % 2 === 0));
  body.ellipse(20, 58, 3, 5, '#a6f0d6');
  body.outline(K);
  const shellLayer = pix();
  shellLayer.ellipse(82, 58, 34, 32, shell);
  for (const [r, c] of [[26, shellD], [24, shell], [17, shellD], [15, shell], [9, shellD], [7, shell], [3, shellD]]) shellLayer.ellipse(86 - (26 - r) / 3, 60 - (26 - r) / 4, r, r * 0.92, c);
  shellLayer.shade(shell, shellL, (x, y) => ((x - 70) / 24) ** 2 + ((y - 40) / 14) ** 2 < 1 && (x + y) % 2 === 0);
  // An envelope stuck to the shell: he is a mail carrier.
  shellLayer.rect(56, 66, 22, 15, paper).path([[56, 66], [67, 74], [78, 66]], shellD).ellipse(67, 76, 2, 2, red);
  shellLayer.outline(WH);
  const head = pix();
  head.line(22, 42, 16, 22, skin, 3).line(32, 42, 38, 21, skin, 3);
  head.rect(10, 34, 32, 8, cap).rect(6, 41, 20, 3, capD).rect(23, 36, 6, 5, gold).rect(12, 34, 28, 2, '#6f97ff');
  head.outline(K);
  const face = (draw) => { const p = pix(); draw(p); return p; };
  const stalks = (p, l, r) => { p.ellipse(16, 20, 6, 6, WH).ellipse(39, 19, 6, 6, WH); l(p, 16, 20); r(p, 39, 19); };
  const dot = (p, x, y) => p.ellipse(x + 1, y + 1, 2.5, 3, K).rect(x, y - 1, 1, 1, WH);
  save('snailbert', {
    body, shell: shellLayer, head,
    idle: face((p) => { stalks(p, dot, dot); p.path([[20, 68], [25, 71], [31, 68]], K, 1); p.rect(17, 62, 4, 2, '#ff9fc0'); }),
    smug: face((p) => { stalks(p, dot, dot); p.line(10, 12, 21, 16, K, 2).line(45, 11, 34, 15, K, 2); p.ellipse(25, 70, 6, 3, K).rect(21, 68, 9, 1, WH); }),
    hurt: face((p) => { p.ellipse(16, 20, 6, 6, WH).ellipse(39, 19, 6, 6, WH); p.path([[13, 17], [18, 20], [13, 23]], K, 1).path([[42, 16], [37, 19], [42, 22]], K, 1); p.ellipse(25, 70, 3, 3, K); }),
    beaten: face((p) => { p.ellipse(16, 20, 6, 6, WH).ellipse(39, 19, 6, 6, WH); p.path([[12, 21], [16, 18], [20, 21]], K, 1).path([[35, 20], [39, 17], [43, 20]], K, 1); p.path([[20, 68], [25, 72], [31, 68]], K, 1); p.rect(16, 62, 5, 2, '#ff9fc0'); }),
  });
}

// ---------------------------------------------------------------- SHARKLES (librarian shark)
{
  const skin = '#7d9fcc', skinD = '#4d6a96', belly = '#e3ecf7', vest = '#a8324a', vestD = '#6e1d30', gold = '#ffd84a', book1 = '#3d6fd1', book2 = '#62c9a5', book3 = '#ef9a3c';
  const body = pix();
  body.poly([[71, 2], [58, 24], [86, 24]], skin);
  body.ellipse(71.5, 54, 34, 34, skin).rect(38, 54, 68, 50, skin);
  body.ellipse(71.5, 66, 22, 30, belly).rect(50, 66, 44, 38, belly);
  body.shade(skin, skinD, (x, y) => (x < 44 || x > 99) && (x + y) % 2 === 0);
  body.poly([[38, 74], [50, 70], [62, 104], [38, 104]], vest).poly([[105, 74], [93, 70], [81, 104], [105, 104]], vest);
  body.shade(vest, vestD, (x, y) => (x + y) % 6 === 0);
  for (const y of [80, 90, 100]) body.ellipse(59, y, 1.5, 1.5, gold).ellipse(84, y, 1.5, 1.5, gold);
  for (const [x, y] of [[100, 44], [102, 49], [104, 54]]) body.line(x, y, x - 6, y, skinD);
  body.outline(WH);
  const books = pix();
  books.rect(2, 82, 34, 8, book1).rect(5, 74, 30, 8, book2).rect(1, 66, 32, 8, book3);
  for (const [y, c] of [[82, '#9bb8ff'], [74, '#b6f0dc'], [66, '#ffd08a']]) books.rect(4, y + 3, 26, 1, c);
  books.ellipse(30, 86, 7, 5, skin).ellipse(30, 86, 7, 5, skin);
  books.outline(WH);
  const sign = pix();
  sign.line(124, 52, 124, 100, '#b98a5a', 3).rect(108, 30, 32, 22, '#f4f1e4').rect(108, 30, 32, 3, vest);
  // "SH" in tiny pixel letters on her sign
  for (const [x, y] of [[114, 37], [115, 36], [116, 36], [114, 38], [115, 40], [116, 41], [116, 42], [115, 43], [114, 43], [120, 36], [120, 37], [120, 38], [120, 39], [120, 40], [120, 41], [120, 42], [120, 43], [121, 39], [122, 39], [123, 36], [123, 37], [123, 38], [123, 39], [123, 40], [123, 41], [123, 42], [123, 43], [127, 36], [127, 37], [127, 38], [127, 39], [127, 40], [127, 43], [131, 36], [131, 37], [131, 38], [131, 39], [131, 40], [131, 43]]) sign.set(x, y, K);
  sign.ellipse(118, 88, 7, 5, skin);
  sign.outline(WH);
  const face = (draw) => { const p = pix(); draw(p); return p; };
  const glasses = (p) => p.poly([[47, 34], [66, 34], [64, 46], [50, 46], [44, 30]], '#d94f8a').poly([[96, 34], [77, 34], [79, 46], [93, 46], [99, 30]], '#d94f8a').poly([[50, 36], [63, 36], [62, 44], [52, 44]], '#cfe6ff').poly([[93, 36], [80, 36], [81, 44], [91, 44]], '#cfe6ff').rect(66, 37, 11, 2, '#d94f8a');
  const teeth = (p, y) => { for (let x = 56; x < 88; x += 5) p.poly([[x, y], [x + 4, y], [x + 2, y + 4]], WH); };
  save('sharkles', {
    body, books, sign,
    idle: face((p) => { glasses(p); p.ellipse(57, 40, 2, 3, K).ellipse(86, 40, 2, 3, K); p.path([[54, 58], [71, 62], [89, 58]], K, 2); }),
    smug: face((p) => { glasses(p); p.rect(53, 40, 8, 2, K).rect(82, 40, 8, 2, K); p.poly([[50, 54], [93, 54], [86, 66], [57, 66]], K); teeth(p, 54); }),
    hurt: face((p) => { p.poly([[47, 26], [66, 30], [64, 42], [50, 42], [44, 22]], '#d94f8a').poly([[96, 34], [77, 34], [79, 46], [93, 46], [99, 30]], '#d94f8a'); p.path([[53, 37], [59, 40], [53, 43]], K, 2).path([[90, 37], [84, 40], [90, 43]], K, 2); p.ellipse(71.5, 60, 6, 5, K); }),
    beaten: face((p) => { glasses(p); p.path([[53, 41], [57, 38], [61, 41]], K, 2).path([[82, 41], [86, 38], [90, 41]], K, 2); p.path([[60, 58], [71, 62], [83, 58]], K, 2); p.rect(46, 50, 6, 2, '#ff9fc0').rect(92, 50, 6, 2, '#ff9fc0'); }),
  });
}

// ---------------------------------------------------------------- BUZZWELL (bee)
{
  const yel = '#ffd23f', yelD = '#d69a12', blk = '#26222e', wing = '#cfeeff', wingD = '#8cc6e8', hat = '#3a3048';
  const wingLayer = pix();
  wingLayer.ellipse(44, 30, 24, 15, wing).ellipse(52, 50, 16, 10, wing);
  wingLayer.shade(wing, wingD, (x, y) => (x * 3 + y) % 7 === 0);
  wingLayer.outline(WH);
  const body = pix();
  body.ellipse(71.5, 64, 38, 32, yel);
  body.shade(yel, blk, (x, y) => (y > 70 && y < 78) || (y > 86 && y < 94));
  body.shade(yel, yelD, (x, y) => ((x - 71.5) / 38) ** 2 + ((y - 64) / 32) ** 2 > 0.75 && (x + y) % 2 === 0);
  body.poly([[66, 95], [77, 95], [71.5, 103]], blk);
  body.ellipse(36, 70, 5, 5, blk).ellipse(107, 70, 5, 5, blk);
  body.path([[60, 34], [54, 20], [48, 14]], blk, 2).path([[83, 34], [89, 20], [95, 14]], blk, 2).ellipse(47, 13, 3, 3, blk).ellipse(96, 13, 3, 3, blk);
  body.rect(60, 26, 24, 6, hat).rect(64, 14, 16, 13, hat).rect(64, 22, 16, 3, '#d94f8a');
  body.outline(K);
  const face = (draw) => { const p = pix(); draw(p); return p; };
  save('buzzwell', {
    wing: wingLayer, body,
    idle: face((p) => { p.ellipse(60, 52, 6, 7, blk).ellipse(83, 52, 6, 7, blk).rect(58, 48, 2, 3, WH).rect(81, 48, 2, 3, WH); p.path([[63, 62], [71, 66], [80, 62]], blk, 2); p.rect(50, 59, 5, 2, '#ff8a5c').rect(88, 59, 5, 2, '#ff8a5c'); }),
    smug: face((p) => { p.ellipse(60, 53, 6, 5, blk).ellipse(83, 53, 6, 5, blk); p.line(52, 44, 65, 48, blk, 2).line(91, 44, 78, 48, blk, 2); p.ellipse(71.5, 64, 7, 4, blk).rect(67, 62, 9, 1, WH); }),
    hurt: face((p) => { p.path([[55, 48], [63, 52], [55, 56]], blk, 2).path([[88, 48], [80, 52], [88, 56]], blk, 2); p.ellipse(71.5, 64, 4, 4, blk); }),
    beaten: face((p) => { p.path([[55, 53], [60, 49], [65, 53]], blk, 2).path([[78, 53], [83, 49], [88, 53]], blk, 2); p.path([[64, 62], [71, 65], [79, 62]], blk, 2); p.rect(50, 59, 5, 2, '#ff8a5c').rect(88, 59, 5, 2, '#ff8a5c'); }),
  });
}

// ---------------------------------------------------------------- BLENDO 3000 (blender robot)
{
  const metal = '#9aa6bb', metalD = '#5d677c', glass = '#c8f0fb', glassD = '#8fd3e8', juice = '#ff7fae', juiceD = '#d9497f', red = '#ff4d5e', green = '#7dff8a';
  const base = pix();
  base.poly([[46, 78], [98, 78], [106, 102], [38, 102]], metal).rect(38, 98, 68, 4, metalD);
  base.ellipse(56, 90, 4, 4, red).ellipse(71.5, 90, 4, 4, '#ffd84a').ellipse(87, 90, 4, 4, green);
  base.path([[44, 84], [26, 70], [18, 52]], metalD, 3).path([[99, 84], [117, 70], [125, 52]], metalD, 3);
  base.path([[18, 52], [12, 44]], metal, 3).path([[18, 52], [22, 43]], metal, 3).path([[125, 52], [131, 44]], metal, 3).path([[125, 52], [121, 43]], metal, 3);
  base.outline(WH);
  const jar = pix();
  jar.poly([[42, 18], [102, 18], [94, 78], [50, 78]], glass);
  jar.poly([[47, 46], [97, 46], [94, 78], [50, 78]], juice);
  jar.shade(juice, juiceD, (x, y) => (x * 5 + y * 3) % 11 === 0);
  jar.shade(glass, glassD, (x, y) => x > 92 || (x + y) % 9 === 0);
  jar.rect(49, 22, 3, 40, WH);
  for (let y = 26; y < 74; y += 10) jar.line(98 - (y - 18) * 0.13, y, 92 - (y - 18) * 0.13, y, metalD);
  jar.outline(WH);
  const lid = pix();
  lid.rect(40, 10, 64, 9, '#3a3048').rect(66, 2, 12, 9, '#3a3048').rect(68, 4, 8, 3, '#7a6a96');
  lid.outline(WH);
  const face = (draw) => { const p = pix(); draw(p); return p; };
  const screen = (p) => p.rect(54, 26, 36, 16, '#1d2a38');
  save('blendo', {
    base, jar, lid,
    idle: face((p) => { screen(p); p.rect(59, 30, 6, 8, green).rect(79, 30, 6, 8, green); p.rect(62, 52, 20, 3, '#5a1430'); }),
    smug: face((p) => { screen(p); p.poly([[58, 30], [66, 34], [66, 38], [58, 38]], red).poly([[86, 30], [78, 34], [78, 38], [86, 38]], red); p.poly([[58, 50], [86, 50], [80, 58], [64, 58]], '#5a1430'); }),
    hurt: face((p) => { screen(p); p.path([[58, 30], [64, 34], [58, 38]], '#ffd84a', 2).path([[86, 30], [80, 34], [86, 38]], '#ffd84a', 2); p.path([[60, 54], [64, 51], [68, 54], [72, 51], [76, 54], [80, 51], [84, 54]], '#5a1430', 2); }),
    beaten: face((p) => { screen(p); p.path([[58, 36], [62, 31], [66, 36]], green, 2).path([[78, 36], [82, 31], [86, 36]], green, 2); p.path([[62, 51], [71.5, 56], [82, 51]], '#5a1430', 2); }),
  });
}

// ---------------------------------------------------------------- YESTERBOT (clock robot)
{
  const cop = '#d98a4e', copD = '#8f5126', copL = '#f5bd8a', scr = '#203041', cyan = '#6ff0ff', clock = '#f4f1e4';
  const body = pix();
  body.rect(40, 56, 64, 44, cop).rect(36, 100, 72, 4, copD);
  body.shade(cop, copD, (x, y) => x > 98 || (x + y) % 8 === 0);
  body.shade(cop, copL, (x, y) => x < 44);
  body.ellipse(71.5, 77, 17, 17, clock).ring(71.5, 77, 17, 17, copD, 2);
  for (let i = 0; i < 12; i++) { const t = (i / 12) * Math.PI * 2; body.set(71.5 + Math.cos(t) * 13, 77 + Math.sin(t) * 13, K); }
  // The hands run backwards, of course.
  body.line(71.5, 77, 71.5, 66, K, 2).line(71.5, 77, 63, 81, '#d94f8a', 2);
  body.path([[40, 62], [24, 76], [26, 94]], copD, 5).path([[104, 62], [120, 76], [118, 94]], copD, 5);
  body.ellipse(26, 96, 5, 4, copL).ellipse(118, 96, 5, 4, copL);
  body.outline(WH);
  const head = pix();
  head.rect(44, 18, 56, 36, cop).rect(48, 22, 48, 28, scr);
  head.shade(cop, copD, (x, y) => x > 96);
  head.line(71.5, 18, 71.5, 6, copD, 2).ellipse(71.5, 5, 4, 4, '#ff4d5e');
  head.rect(38, 28, 6, 14, copD).rect(100, 28, 6, 14, copD);
  head.outline(WH);
  const face = (draw) => { const p = pix(); draw(p); return p; };
  save('yesterbot', {
    body, head,
    idle: face((p) => { p.rect(56, 28, 8, 8, cyan).rect(80, 28, 8, 8, cyan); p.rect(60, 42, 24, 2, cyan); }),
    smug: face((p) => { p.poly([[54, 30], [64, 33], [64, 36], [54, 36]], '#ff8a5c').poly([[90, 30], [80, 33], [80, 36], [90, 36]], '#ff8a5c'); p.path([[58, 41], [71.5, 46], [86, 41]], '#ff8a5c', 2); }),
    hurt: face((p) => { p.path([[55, 28], [61, 32], [55, 36]], cyan, 2).path([[89, 28], [83, 32], [89, 36]], cyan, 2); p.path([[58, 44], [62, 41], [66, 44], [70, 41], [74, 44], [78, 41], [82, 44], [86, 41]], cyan, 1); }),
    beaten: face((p) => { p.path([[55, 34], [60, 29], [65, 34]], cyan, 2).path([[79, 34], [84, 29], [89, 34]], cyan, 2); p.path([[62, 41], [71.5, 45], [81, 41]], cyan, 2); }),
  });
}

// ---------------------------------------------------------------- EDNA (the ghost of silent e)
{
  const ghost = '#c4f5e6', ghostD = '#7fd6bd', bow = '#ff7fae', wax = '#f4f1e4', flame = '#ffd84a';
  const body = pix();
  body.ellipse(68, 44, 32, 32, ghost).rect(36, 44, 64, 28, ghost);
  for (const [x, r] of [[42, 8], [58, 9], [74, 8], [90, 9]]) body.ellipse(x, 72, r, 10, ghost);
  body.poly([[96, 70], [120, 92], [128, 86], [124, 100], [104, 84]], ghost);
  body.shade(ghost, ghostD, (x, y) => ((x - 68) / 32) ** 2 + ((y - 44) / 32) ** 2 > 0.8 && (x + y) % 2 === 0);
  body.shade(ghost, ghostD, (x, y) => y > 66 && (x + y) % 2 === 0);
  body.poly([[60, 14], [48, 6], [48, 20]], bow).poly([[64, 14], [76, 6], [76, 20]], bow).ellipse(62, 14, 4, 4, '#d94f8a');
  // Her candle
  body.rect(102, 34, 8, 22, wax).ellipse(106, 30, 3, 5, flame).ellipse(106, 32, 1.5, 2, '#ff8a5c').ellipse(106, 58, 9, 4, '#b98a5a');
  body.ellipse(97, 54, 7, 6, ghost);
  body.outline(WH);
  const face = (draw) => { const p = pix(); draw(p); return p; };
  save('edna', {
    body,
    idle: face((p) => { p.ellipse(56, 44, 5, 7, K).ellipse(78, 44, 5, 7, K).rect(54, 40, 2, 3, WH).rect(76, 40, 2, 3, WH); p.ellipse(67, 57, 2, 2, K); p.rect(46, 52, 6, 2, '#ffb3cf').rect(83, 52, 6, 2, '#ffb3cf'); }),
    smug: face((p) => { p.ellipse(56, 45, 5, 5, K).ellipse(78, 45, 5, 5, K); p.line(49, 37, 61, 40, K, 2).line(85, 37, 73, 40, K, 2); p.path([[61, 56], [67, 59], [73, 56]], K, 2); }),
    hurt: face((p) => { p.path([[51, 40], [58, 44], [51, 48]], K, 2).path([[83, 40], [76, 44], [83, 48]], K, 2); p.ring(67, 58, 4, 4, K); }),
    beaten: face((p) => { p.path([[51, 46], [56, 42], [61, 46]], K, 2).path([[73, 46], [78, 42], [83, 46]], K, 2); p.path([[62, 56], [67, 59], [72, 56]], K, 1); p.rect(45, 51, 7, 2, '#ffb3cf').rect(82, 51, 7, 2, '#ffb3cf'); }),
  });
}

// ---------------------------------------------------------------- CAPTAIN ARRGYLE (pirate octopus)
{
  const purp = '#9a5fd1', purpD = '#5f3196', purpL = '#c9a3f5', sw1 = '#3fae8a', sw2 = '#ffd84a', sw3 = '#d94f8a', hat = '#26222e', gold = '#ffd84a';
  const body = pix();
  for (const [x0, dir] of [[44, -1], [56, -1], [66, 0], [78, 0], [88, 1], [100, 1]]) {
    const pts = []; for (let i = 0; i <= 8; i++) pts.push([x0 + dir * i * 3 + Math.sin(i * 0.9 + x0) * 3, 74 + i * 3.2]);
    body.path(pts, purp, 6);
    body.ellipse(pts.at(-1)[0] + dir * 2, pts.at(-1)[1], 3, 2, purp);
  }
  body.ellipse(71.5, 40, 34, 30, purp);
  body.shade(purp, purpL, (x, y) => ((x - 60) / 14) ** 2 + ((y - 24) / 8) ** 2 < 1);
  body.rect(38, 56, 68, 22, sw1).ellipse(71.5, 77, 34, 5, sw1);
  // Argyle diamonds
  body.shade(sw1, sw2, (x, y) => Math.abs(((x - 38) % 16) - 8) + Math.abs(((y - 56) % 16) - 8) < 5 && ((x - 38) >> 4) % 2 === 0);
  body.shade(sw1, sw3, (x, y) => Math.abs(((x - 38) % 16) - 8) + Math.abs(((y - 56) % 16) - 8) < 5 && ((x - 38) >> 4) % 2 === 1);
  body.shade(purp, purpD, (x, y) => y > 76 && (x + y) % 2 === 0);
  body.outline(WH);
  const hatLayer = pix();
  hatLayer.poly([[28, 22], [71.5, 2], [116, 22], [100, 26], [71.5, 18], [43, 26]], hat).rect(52, 6, 40, 12, hat);
  hatLayer.rect(52, 16, 40, 3, gold);
  // A little white anchor on the hat
  hatLayer.line(71.5, 6, 71.5, 13, WH).line(68, 8, 75, 8, WH).path([[67, 12], [71.5, 14], [76, 12]], WH);
  hatLayer.outline(WH);
  const face = (draw) => { const p = pix(); draw(p); return p; };
  const patch = (p) => p.ellipse(84, 38, 7, 7, hat).line(56, 24, 98, 46, hat, 1);
  save('arrgyle', {
    body, hat: hatLayer,
    idle: face((p) => { p.ellipse(59, 38, 6, 7, WH).ellipse(60, 39, 3, 4, K); patch(p); p.path([[60, 52], [71.5, 56], [84, 50]], K, 2); }),
    smug: face((p) => { p.ellipse(59, 39, 6, 5, WH).ellipse(61, 40, 3, 3, K); p.line(50, 30, 66, 33, K, 2); patch(p); p.poly([[56, 48], [88, 48], [80, 58], [62, 58]], K).rect(66, 48, 4, 4, gold); }),
    hurt: face((p) => { p.path([[54, 34], [61, 38], [54, 42]], WH, 2); patch(p); p.ellipse(71.5, 53, 5, 4, K); }),
    beaten: face((p) => { p.path([[54, 40], [59, 36], [64, 40]], WH, 2); patch(p); p.path([[62, 50], [71.5, 54], [81, 50]], K, 2); p.rect(48, 46, 6, 2, '#ff9fc0'); }),
  });
}


// ================================================================ TOWER BOSSES
// Twenty more, so a 30-floor tower can have a different boss on every floor.
const face = (draw) => { const p = pix(); draw(p); return p; };
const blush = (p, x1, x2, y, c = '#ff9fc0') => p.rect(x1, y, 6, 2, c).rect(x2, y, 6, 2, c);
const happyEyes = (p, xs, y, c = K) => { for (const x of xs) p.path([[x - 5, y + 2], [x - 2, y - 2], [x + 2, y - 2], [x + 5, y + 2]], c, 2); };
const ouchEyes = (p, xs, y, c = K) => { const [l, r] = xs; p.path([[l - 5, y - 5], [l + 3, y], [l - 5, y + 5]], c, 2).path([[r + 5, y - 5], [r - 3, y], [r + 5, y + 5]], c, 2); };
const dotEyes = (p, xs, y, rx = 4, ry = 5, c = K) => { for (const x of xs) p.ellipse(x, y, rx, ry, c).rect(x - Math.ceil(rx / 2), y - Math.ceil(ry / 2), 2, 2, WH); };

// ---------------------------------------------------------------- JUDGE OINKLEY (pig judge)
{
  const pink = '#ffb3c8', pinkD = '#e07a9a', snout = '#ff8fb0', robe = '#2a2438', robeL = '#4a4060', wig = '#f4f1e4', wigD = '#c9c3ae', wood = '#b97a46', woodD = '#7a4a24', gold = '#ffd84a';
  const body = pix();
  body.poly([[40, 64], [104, 64], [118, 104], [26, 104]], robe);
  body.shade(robe, robeL, (x, y) => (x + y) % 2 === 0 && (x < 44 || x > 99));
  body.poly([[62, 64], [82, 64], [77, 88], [67, 88]], WH);
  for (const y of [70, 76, 82]) body.line(65, y, 79, y, wigD);
  body.ellipse(34, 94, 8, 6, pink);
  body.outline(WH);
  const head = pix();
  for (let y = 28; y <= 68; y += 8) head.ellipse(38, y, 9, 6, wig).ellipse(105, y, 9, 6, wig);
  head.ellipse(71.5, 42, 29, 25, pink);
  head.poly([[46, 26], [40, 8], [60, 20]], pinkD).poly([[97, 26], [103, 8], [83, 20]], pinkD);
  head.ellipse(71.5, 20, 30, 10, wig);
  for (let x = 46; x <= 98; x += 9) head.ellipse(x, 14, 6, 5, wig);
  head.shade(wig, wigD, (x, y) => (x * 3 + y * 2) % 9 === 0);
  head.shade(pink, pinkD, (x, y) => ((x - 71.5) / 29) ** 2 + ((y - 42) / 25) ** 2 > 0.75 && y > 44 && (x + y) % 2 === 0);
  head.ellipse(71.5, 50, 12, 8, snout).ellipse(67, 50, 2, 3, '#8a3a5a').ellipse(76, 50, 2, 3, '#8a3a5a');
  head.outline(K);
  const gavel = pix();
  gavel.line(124, 88, 126, 48, woodD, 4).rect(112, 36, 28, 13, wood).rect(116, 36, 3, 13, gold).rect(133, 36, 3, 13, gold);
  gavel.shade(wood, woodD, (x, y) => y > 45);
  gavel.ellipse(124, 80, 7, 6, pink);
  gavel.outline(WH);
  save('oinkley', {
    body, head, gavel,
    idle: face((p) => { dotEyes(p, [60, 83], 36); p.path([[63, 61], [71.5, 64], [80, 61]], K, 2); blush(p, 48, 89, 44); }),
    smug: face((p) => { for (const x of [60, 83]) p.ellipse(x, 37, 4, 3, K); p.line(52, 28, 65, 32, K, 2).line(91, 28, 78, 32, K, 2); p.poly([[60, 59], [83, 59], [78, 66], [65, 66]], K).rect(64, 59, 15, 2, WH); }),
    hurt: face((p) => { ouchEyes(p, [60, 83], 36); p.ellipse(71.5, 62, 4, 3, K); }),
    beaten: face((p) => { happyEyes(p, [60, 83], 36); p.path([[65, 61], [71.5, 63], [78, 61]], K, 1); blush(p, 48, 89, 44); }),
  });
}

// ---------------------------------------------------------------- OTTOLINE (bathtub otter)
{
  const fur = '#a8703f', furD = '#6e4424', furL = '#e8c79a', tub = '#f4f1e4', tubD = '#b9c3d6', water = '#6fc6ff', waterL = '#c8f0fb', duck = '#ffd23f', cap = '#ff7fae';
  const tubLayer = pix();
  tubLayer.poly([[16, 66], [128, 66], [120, 96], [24, 96]], tub).rect(14, 62, 116, 6, tubD);
  tubLayer.shade(tub, tubD, (x, y) => y > 88 || x > 118);
  tubLayer.rect(30, 96, 6, 8, '#d9b23a').rect(108, 96, 6, 8, '#d9b23a');
  tubLayer.outline(WH);
  const bubbles = pix();
  for (const [x, y, r] of [[22, 58, 7], [34, 54, 9], [48, 59, 6], [118, 58, 6], [129, 55, 7], [18, 46, 3], [130, 42, 4], [40, 40, 2], [96, 60, 3]]) bubbles.ellipse(x, y, r, r, WH).ellipse(x - r / 3, y - r / 3, Math.max(1, r / 3), Math.max(1, r / 3), waterL);
  bubbles.outline(water);
  const body = pix();
  body.ellipse(71.5, 70, 26, 20, fur);
  body.ellipse(71.5, 38, 26, 22, fur).ellipse(48, 22, 6, 6, fur).ellipse(95, 22, 6, 6, fur).ellipse(48, 22, 3, 3, furD).ellipse(95, 22, 3, 3, furD);
  body.ellipse(71.5, 48, 17, 11, furL).ellipse(71.5, 70, 15, 16, furL);
  body.ellipse(71.5, 41, 5, 3, '#3a2418');
  for (const [d] of [[-1], [1]]) for (const k of [0, 3]) body.line(71.5 + d * 8, 44 + k, 71.5 + d * 20, 42 + k * 1.5, furD);
  body.rect(54, 14, 36, 5, cap).ellipse(71.5, 14, 18, 8, cap).ellipse(71.5, 5, 4, 4, WH);
  body.shade(cap, '#d9497f', (x, y) => (x + y) % 4 === 0);
  body.ellipse(44, 60, 7, 6, fur).ellipse(99, 60, 7, 6, fur);
  body.rect(92, 50, 14, 10, duck).ellipse(104, 48, 6, 6, duck).poly([[109, 48], [115, 50], [109, 51]], '#ff8a5c').rect(104, 46, 2, 2, K);
  body.shade(fur, furD, (x, y) => ((x - 71.5) / 26) ** 2 + ((y - 38) / 22) ** 2 > 0.8 && y > 40 && (x + y) % 2 === 0);
  body.each((x, y) => { if (y > 70) body.set(x, y, null); });
  body.outline(K);
  const waterLayer = pix();
  waterLayer.rect(18, 68, 108, 6, water);
  for (let x = 18; x < 126; x += 8) waterLayer.ellipse(x + 4, 68, 4, 2, waterL);
  save('ottoline', {
    tub: tubLayer, bubbles, body, water: waterLayer,
    idle: face((p) => { dotEyes(p, [62, 81], 34, 3, 4); p.path([[66, 48], [71.5, 51], [77, 48]], K, 1); blush(p, 52, 86, 40); }),
    smug: face((p) => { for (const x of [62, 81]) p.rect(x - 4, 34, 8, 2, K); p.line(56, 27, 66, 29, K, 2).line(87, 27, 77, 29, K, 2); p.path([[64, 47], [71.5, 52], [80, 46]], K, 2); }),
    hurt: face((p) => { ouchEyes(p, [62, 81], 34); p.ellipse(71.5, 50, 3, 3, K); }),
    beaten: face((p) => { happyEyes(p, [62, 81], 35); p.path([[66, 48], [71.5, 51], [77, 48]], K, 1); blush(p, 52, 86, 40); }),
  });
}

// ---------------------------------------------------------------- DRIZZELDA (rain cloud queen)
{
  const cloud = '#d8e2f2', cloudD = '#9aaac4', drop = '#5fb4ff', gold = '#ffd84a', red = '#ff4d5e', umb = '#d94f8a', umbD = '#8f2a5a';
  const rain = pix();
  for (const [x, y] of [[36, 76], [52, 88], [66, 80], [80, 92], [94, 78], [108, 88], [44, 98], [100, 100], [60, 100]]) rain.ellipse(x, y, 2, 3, drop).rect(x, y - 5, 1, 3, drop);
  const body = pix();
  for (const [x, y, r] of [[40, 52, 18], [58, 38, 22], [84, 36, 24], [104, 50, 18], [71.5, 58, 30]]) body.ellipse(x, y, r, r * 0.85, cloud);
  body.rect(26, 54, 92, 12, cloud).ellipse(71.5, 64, 46, 8, cloud);
  body.shade(cloud, cloudD, (x, y) => y > 62 && (x + y) % 2 === 0);
  body.shade(cloud, cloudD, (x, y) => y > 67);
  body.poly([[58, 18], [54, 4], [64, 12], [71.5, 0], [79, 12], [89, 4], [85, 18]], gold).ellipse(71.5, 3, 2, 2, red);
  // Her own little umbrella, which she holds over herself.
  body.line(116, 40, 116, 70, '#3a3048', 2).path([[116, 70], [116, 73], [113, 73]], '#3a3048', 2);
  body.poly([[100, 40], [116, 26], [132, 40]], umb).shade(umb, umbD, (x) => (x - 100) % 8 < 3);
  body.ellipse(112, 66, 5, 4, cloud);
  body.outline(WH);
  save('drizzelda', {
    rain, body,
    idle: face((p) => { dotEyes(p, [60, 84], 44); p.path([[66, 56], [72, 59], [78, 56]], K, 2); blush(p, 48, 92, 52, '#a9c4ff'); }),
    smug: face((p) => { for (const x of [60, 84]) p.ellipse(x, 45, 4, 3, K); p.line(52, 37, 65, 40, K, 2).line(92, 37, 79, 40, K, 2); p.ellipse(72, 57, 6, 3, K); }),
    hurt: face((p) => { ouchEyes(p, [60, 84], 44); p.ring(72, 58, 4, 4, K); p.ellipse(52, 52, 2, 3, drop); }),
    beaten: face((p) => { happyEyes(p, [60, 84], 45); p.path([[66, 56], [72, 59], [78, 56]], K, 2); blush(p, 48, 92, 52, '#a9c4ff'); }),
  });
}

// ---------------------------------------------------------------- LOOMINA (knitting spider)
{
  const body0 = '#4fb3a8', bodyD = '#2a7a72', leg = '#2f3e56', scarf = '#ff7fae', scarfD = '#d9497f', yarn = '#ffd84a', yarnD = '#c98a12', needle = '#c9d1e0';
  const legs = pix();
  for (const [d, k] of [[-1, 0], [-1, 1], [-1, 2], [-1, 3], [1, 0], [1, 1], [1, 2], [1, 3]]) {
    const sx = 71.5 + d * 22, sy = 52 + k * 8;
    legs.path([[sx, sy], [sx + d * (22 + k * 2), sy - 18 + k * 6], [sx + d * (30 + k * 4), 100 - k * 2]], leg, 3);
  }
  legs.outline(WH);
  const body = pix();
  body.ellipse(71.5, 62, 28, 26, body0).ellipse(71.5, 36, 20, 18, body0);
  body.shade(body0, bodyD, (x, y) => ((x - 71.5) / 28) ** 2 + ((y - 62) / 26) ** 2 > 0.7 && y > 58 && (x + y) % 2 === 0);
  // A half-knitted scarf she is wearing already.
  body.poly([[52, 48], [92, 48], [90, 56], [54, 56]], scarf).poly([[80, 54], [90, 54], [94, 80], [84, 80]], scarf);
  body.shade(scarf, scarfD, (x, y) => (x + y * 2) % 6 < 2);
  body.outline(K);
  const yarnLayer = pix();
  yarnLayer.ellipse(30, 86, 13, 12, yarn);
  for (let i = -2; i <= 2; i++) yarnLayer.line(20, 80 + i * 4, 40, 86 + i * 4, yarnD);
  yarnLayer.path([[38, 80], [50, 70], [60, 74]], yarn, 1);
  yarnLayer.line(48, 60, 66, 80, needle, 2).line(96, 60, 78, 80, needle, 2).ellipse(48, 60, 2, 2, scarf).ellipse(96, 60, 2, 2, scarf);
  yarnLayer.rect(62, 74, 20, 8, scarf).shade(scarf, scarfD, (x) => x % 3 === 0);
  yarnLayer.outline(WH);
  const eyes4 = (p, c = K) => { for (const [x, y, r] of [[61, 32, 4], [82, 32, 4], [66, 24, 2], [77, 24, 2]]) p.ellipse(x, y, r, r + 1, c); };
  save('loomina', {
    legs, body, yarn: yarnLayer,
    idle: face((p) => { eyes4(p); p.rect(59, 29, 2, 2, WH).rect(80, 29, 2, 2, WH); p.path([[66, 42], [71.5, 45], [77, 42]], K, 1); blush(p, 52, 87, 38); }),
    smug: face((p) => { eyes4(p); p.rect(56, 28, 10, 3, body0).rect(77, 28, 10, 3, body0); p.line(55, 25, 66, 28, K, 2).line(88, 25, 77, 28, K, 2); p.path([[64, 41], [71.5, 45], [79, 40]], K, 2); }),
    hurt: face((p) => { ouchEyes(p, [61, 82], 32); p.ellipse(71.5, 43, 3, 2, K); }),
    beaten: face((p) => { happyEyes(p, [61, 82], 33); p.rect(65, 23, 3, 2, K).rect(76, 23, 3, 2, K); p.path([[66, 42], [71.5, 45], [77, 42]], K, 1); blush(p, 52, 87, 38); }),
  });
}

// ---------------------------------------------------------------- CHEF MUSTACHIO (walrus chef)
{
  const skin = '#b98a6a', skinD = '#7a5240', tusk = '#fff8e0', stache = '#5a3a2a', hat = '#ffffff', hatD = '#c9d1e0', apron = '#f4f1e4', red = '#ff4d5e', ladle = '#9aa6bb';
  const body = pix();
  body.ellipse(71.5, 92, 50, 26, skin).rect(22, 92, 100, 12, skin);
  body.poly([[48, 74], [96, 74], [100, 104], [44, 104]], apron).rect(48, 74, 48, 3, red);
  body.shade(apron, hatD, (x, y) => (x + y) % 9 === 0);
  body.ellipse(26, 90, 9, 7, skinD).ellipse(118, 90, 9, 7, skinD);
  body.shade(skin, skinD, (x, y) => (x + y) % 2 === 0 && y > 84);
  body.outline(WH);
  const head = pix();
  head.ellipse(71.5, 52, 34, 28, skin);
  head.shade(skin, skinD, (x, y) => ((x - 71.5) / 34) ** 2 + ((y - 52) / 28) ** 2 > 0.75 && (x + y) % 2 === 0);
  head.rect(60, 66, 5, 16, tusk).rect(79, 66, 5, 16, tusk).rect(60, 80, 5, 2, hatD).rect(79, 80, 5, 2, hatD);
  head.ellipse(60, 62, 14, 8, stache).ellipse(83, 62, 14, 8, stache).poly([[46, 62], [36, 54], [44, 66]], stache).poly([[97, 62], [107, 54], [99, 66]], stache);
  for (const x of [52, 58, 64, 79, 85, 91]) head.line(x, 58, x, 68, '#3a2418');
  head.ellipse(71.5, 55, 6, 4, '#3a2418');
  head.outline(WH);
  const hatLayer = pix();
  hatLayer.rect(50, 18, 44, 10, hat).ellipse(56, 12, 10, 9, hat).ellipse(71.5, 8, 12, 9, hat).ellipse(87, 12, 10, 9, hat);
  hatLayer.shade(hat, hatD, (x, y) => y > 24 || x > 90);
  hatLayer.outline(K);
  const spoon = pix();
  spoon.line(118, 86, 128, 36, ladle, 3).ellipse(130, 30, 7, 6, ladle).ellipse(130, 28, 4, 3, '#ffd84a');
  spoon.ellipse(118, 86, 7, 6, skinD);
  spoon.outline(WH);
  save('mustachio', {
    body, spoon, head, hat: hatLayer,
    idle: face((p) => { dotEyes(p, [58, 85], 42, 3, 4); blush(p, 44, 94, 50); }),
    smug: face((p) => { for (const x of [58, 85]) p.rect(x - 4, 42, 8, 2, K); p.line(50, 34, 63, 38, K, 2).line(93, 34, 80, 38, K, 2); }),
    hurt: face((p) => { ouchEyes(p, [58, 85], 42); }),
    beaten: face((p) => { happyEyes(p, [58, 85], 43); blush(p, 44, 94, 50); }),
  });
}

// ---------------------------------------------------------------- QUILLIAM (pencil porcupine)
{
  const fur = '#8a6a5a', furD = '#5a4038', face0 = '#e8c79a', faceD = '#c9a070', wood = '#ffd23f', woodD = '#d69a12', tip = '#f4d6a8', lead = '#3a3048', eraser = '#ff8fb0', band = '#9aa6bb';
  const quills = pix();
  for (let i = 0; i < 11; i++) {
    const a = Math.PI * (1.05 + (i / 10) * 0.9), cx = 71.5, cy = 66, r0 = 26, r1 = 56;
    const x0 = cx + Math.cos(a) * r0, y0 = cy + Math.sin(a) * r0, x1 = cx + Math.cos(a) * r1, y1 = cy + Math.sin(a) * r1 * 0.95;
    const x2 = cx + Math.cos(a) * (r1 + 6), y2 = cy + Math.sin(a) * (r1 + 6) * 0.95;
    quills.line(x0, y0, x1, y1, i % 3 === 1 ? '#7fd6bd' : i % 3 === 2 ? '#ff9a5c' : wood, 5);
    quills.line(x1, y1, x2, y2, tip, 3).set(x2, y2, lead).set(x2 + Math.cos(a), y2 + Math.sin(a), lead);
  }
  quills.outline(K);
  const body = pix();
  body.ellipse(71.5, 70, 36, 30, fur);
  body.shade(fur, furD, (x, y) => (x * 2 + y) % 5 === 0);
  body.ellipse(71.5, 70, 24, 24, face0);
  body.shade(face0, faceD, (x, y) => y > 84 && (x + y) % 2 === 0);
  body.ellipse(71.5, 76, 5, 4, '#3a2418');
  body.ellipse(50, 48, 6, 5, face0).ellipse(93, 48, 6, 5, face0);
  body.ellipse(48, 96, 8, 5, furD).ellipse(95, 96, 8, 5, furD);
  // A pencil behind one ear, eraser end out.
  body.line(96, 40, 112, 30, eraser, 4).rect(97, 37, 3, 4, band);
  body.outline(WH);
  save('quilliam', {
    quills, body,
    idle: face((p) => { dotEyes(p, [62, 81], 64, 3, 4); p.path([[66, 83], [71.5, 86], [77, 83]], K, 1); blush(p, 52, 86, 72); }),
    smug: face((p) => { for (const x of [62, 81]) p.rect(x - 4, 64, 8, 2, K); p.line(56, 57, 66, 60, K, 2).line(87, 57, 77, 60, K, 2); p.path([[64, 82], [71.5, 87], [79, 81]], K, 2); }),
    hurt: face((p) => { ouchEyes(p, [62, 81], 64); p.ellipse(71.5, 85, 3, 3, K); }),
    beaten: face((p) => { happyEyes(p, [62, 81], 65); p.path([[66, 83], [71.5, 86], [77, 83]], K, 1); blush(p, 52, 86, 72); }),
  });
}

// ---------------------------------------------------------------- GRUMBLEROCK (mossy rock giant)
{
  const rock = '#8d8a9c', rockD = '#5c596b', rockL = '#b9b6c6', moss = '#6fc25a', mossD = '#3c8a3f', flower = '#ff9fc0', gold = '#ffd84a';
  const body = pix();
  body.poly([[30, 104], [24, 70], [40, 48], [62, 40], [88, 42], [108, 52], [120, 76], [114, 104]], rock);
  body.ellipse(20, 86, 12, 14, rock).ellipse(124, 86, 12, 14, rock);
  body.shade(rock, rockD, (x, y) => (x > 104 || y > 92) && (x + y) % 2 === 0);
  body.shade(rock, rockL, (x, y) => x < 44 && y < 70 && (x + y) % 2 === 0);
  for (const [a, b] of [[[44, 76], [52, 88]], [[94, 70], [100, 84]], [[70, 92], [78, 100]], [[14, 82], [20, 90]]]) body.line(...a, ...b, rockD);
  body.ellipse(71.5, 44, 22, 6, moss).ellipse(52, 47, 10, 4, moss).ellipse(94, 47, 10, 4, moss);
  body.shade(moss, mossD, (x, y) => (x + y) % 3 === 0);
  for (const x of [58, 66, 80, 90]) body.rect(x, 48, 1, 4 + (x % 3), mossD);
  body.outline(WH);
  const head = pix();
  head.poly([[46, 46], [52, 24], [70, 16], [92, 22], [100, 44], [92, 58], [52, 58]], rock);
  head.shade(rock, rockL, (x, y) => y < 28 && (x + y) % 2 === 0);
  head.shade(rock, rockD, (x, y) => x > 94 && (x + y) % 2 === 0);
  head.ellipse(72, 18, 14, 5, moss).ellipse(80, 14, 3, 3, flower).ellipse(80, 14, 1, 1, gold).ellipse(64, 15, 2, 2, flower);
  head.line(56, 34, 64, 34, rockD, 2).line(80, 34, 88, 34, rockD, 2);
  head.outline(WH);
  save('grumblerock', {
    body, head,
    idle: face((p) => { for (const x of [60, 84]) p.rect(x - 3, 38, 6, 6, K).rect(x - 2, 38, 2, 2, gold); p.line(64, 51, 80, 51, K, 2); }),
    smug: face((p) => { for (const x of [60, 84]) p.rect(x - 3, 40, 6, 3, K); p.line(52, 32, 66, 36, rockD, 3).line(92, 32, 78, 36, rockD, 3); p.path([[62, 50], [72, 53], [82, 49]], K, 2); }),
    hurt: face((p) => { ouchEyes(p, [60, 84], 40); p.rect(67, 49, 10, 5, K); }),
    beaten: face((p) => { happyEyes(p, [60, 84], 41); p.path([[64, 50], [72, 53], [80, 50]], K, 2); blush(p, 50, 88, 46); }),
  });
}

// ---------------------------------------------------------------- GUMBLE (gumball machine)
{
  const red = '#ff4d5e', redD = '#a3121f', glass = '#dff6ff', glassD = '#a9d9ec', metal = '#c9d1e0', metalD = '#7a8296', balls = ['#ffd23f', '#7fd6bd', '#ff7fae', '#6f97ff', '#ff9a5c', '#c9a3f5'];
  const base = pix();
  base.poly([[48, 64], [96, 64], [104, 100], [40, 100]], red).rect(36, 98, 72, 6, redD);
  base.shade(red, redD, (x, y) => x > 96 && (x + y) % 2 === 0);
  base.rect(64, 90, 16, 8, redD).rect(66, 92, 12, 4, K).ellipse(72, 94, 2, 2, balls[2]);
  base.ellipse(100, 80, 5, 5, metal).rect(98, 76, 10, 3, metalD);
  base.outline(WH);
  const globe = pix();
  globe.ellipse(71.5, 38, 34, 30, glass);
  let n = 0;
  for (let y = 30; y < 66; y += 9) for (let x = 42; x < 104; x += 9) { const gx = x + (y % 2 ? 4 : 0); if (((gx - 71.5) / 30) ** 2 + ((y - 40) / 26) ** 2 < 1) globe.ellipse(gx, y, 4, 4, balls[n++ % balls.length]); }
  globe.shade(glass, glassD, (x, y) => (x + y) % 7 === 0);
  globe.rect(48, 22, 3, 12, WH).rect(52, 16, 3, 4, WH);
  globe.rect(52, 62, 40, 4, metalD);
  globe.outline(WH);
  const cap = pix();
  cap.ellipse(71.5, 8, 14, 6, red).rect(68, 0, 8, 4, redD);
  cap.outline(WH);
  save('gumble', {
    base, globe, cap,
    idle: face((p) => { dotEyes(p, [62, 82], 75, 3, 4, WH); p.ellipse(62, 76, 2, 2, K).ellipse(82, 76, 2, 2, K); p.path([[67, 83], [72, 86], [77, 83]], WH, 2); }),
    smug: face((p) => { for (const x of [62, 82]) p.rect(x - 4, 75, 8, 3, WH); p.line(55, 69, 66, 72, redD, 2).line(89, 69, 78, 72, redD, 2); p.poly([[64, 81], [80, 81], [76, 87], [68, 87]], K).rect(70, 81, 4, 2, WH); }),
    hurt: face((p) => { ouchEyes(p, [62, 82], 76, WH); p.ellipse(72, 84, 3, 2, K); }),
    beaten: face((p) => { happyEyes(p, [62, 82], 76, WH); p.path([[67, 83], [72, 86], [77, 83]], WH, 2); blush(p, 52, 86, 81, '#ffb3c8'); }),
  });
}

// ---------------------------------------------------------------- SIR CRUMBLEWICK (cookie knight)
{
  const dough = '#e0a868', doughD = '#a86a30', chip = '#4a2a1a', steel = '#c9d1e0', steelD = '#7a8296', plume = '#ff4d5e', salt = '#ffffff', pretz = '#a8642a';
  const body = pix();
  body.ellipse(71.5, 64, 38, 36, dough);
  body.shade(dough, doughD, (x, y) => ((x - 71.5) / 38) ** 2 + ((y - 64) / 36) ** 2 > 0.82);
  body.shade(dough, doughD, (x, y) => (x * 7 + y * 13) % 41 === 0);
  for (const [x, y] of [[48, 50], [94, 46], [56, 84], [88, 82], [40, 70], [104, 68], [72, 94]]) body.rect(x - 3, y - 2, 6, 5, chip).rect(x - 2, y - 3, 3, 1, chip);
  body.rect(44, 98, 8, 6, doughD).rect(92, 98, 8, 6, doughD);
  body.outline(WH);
  const helmet = pix();
  helmet.ellipse(71.5, 30, 30, 18, steel).rect(41, 30, 61, 8, steel);
  helmet.shade(steel, steelD, (x, y) => x > 92 || y > 34);
  helmet.rect(70, 12, 4, 26, steelD);
  helmet.ellipse(72, 6, 8, 6, plume).ellipse(80, 8, 6, 4, plume).ellipse(86, 12, 4, 3, plume);
  helmet.each((x, y) => { if (y > 37) helmet.set(x, y, null); });
  helmet.outline(K);
  const sword = pix();
  // A pretzel-stick sword and a cracker shield.
  sword.line(118, 92, 128, 24, pretz, 4);
  for (let y = 30; y < 88; y += 7) sword.set(124 - (y - 30) / 8, y, salt).set(126 - (y - 30) / 8, y + 3, salt);
  sword.rect(112, 80, 18, 4, steelD).ellipse(119, 88, 6, 5, dough);
  sword.rect(8, 56, 30, 34, '#ffd08a').shade('#ffd08a', '#e0a868', (x, y) => (x + y) % 2 === 0 && (x < 11 || x > 34 || y < 59 || y > 86));
  for (let y = 62; y < 88; y += 8) for (let x = 14; x < 36; x += 8) sword.rect(x, y, 2, 2, doughD);
  sword.outline(WH);
  save('crumblewick', {
    body, sword, helmet,
    idle: face((p) => { dotEyes(p, [60, 83], 52); p.path([[65, 66], [71.5, 69], [78, 66]], K, 2); blush(p, 48, 89, 58); }),
    smug: face((p) => { for (const x of [60, 83]) p.ellipse(x, 53, 4, 3, K); p.line(52, 44, 65, 48, K, 2).line(91, 44, 78, 48, K, 2); p.poly([[62, 63], [82, 63], [76, 70], [68, 70]], K); }),
    hurt: face((p) => { ouchEyes(p, [60, 83], 52); p.ellipse(71.5, 67, 4, 3, K); }),
    beaten: face((p) => { happyEyes(p, [60, 83], 53); p.path([[65, 66], [71.5, 69], [78, 66]], K, 2); blush(p, 48, 89, 58); }),
  });
}

// ---------------------------------------------------------------- CACTILDA (opera cactus)
{
  const green = '#5fc27a', greenD = '#2f8a4c', greenL = '#9fe0a8', pot = '#d9774a', potD = '#8f3f22', flower = '#ff7fae', gold = '#ffd84a', pearl = '#f4f1e4';
  const potLayer = pix();
  potLayer.poly([[44, 80], [100, 80], [94, 104], [50, 104]], pot).rect(40, 76, 64, 8, potD);
  potLayer.shade(pot, potD, (x, y) => x > 90 && (x + y) % 2 === 0);
  for (let x = 54; x < 92; x += 10) potLayer.rect(x, 90, 6, 6, gold);
  potLayer.outline(WH);
  const body = pix();
  body.ellipse(71.5, 44, 22, 38, green).rect(50, 44, 44, 34, green);
  body.ellipse(34, 48, 8, 16, green).rect(34, 56, 18, 9, green).ellipse(110, 40, 8, 16, green).rect(92, 48, 18, 9, green);
  body.shade(green, greenL, (x, y) => (x - 52) % 10 === 0 || (x - 52) % 10 === 1);
  body.shade(green, greenD, (x, y) => x > 88 && (x + y) % 2 === 0);
  for (let y = 12; y < 76; y += 9) for (const x of [56, 66, 77, 87]) if (((x - 71.5) / 22) ** 2 + ((y - 44) / 38) ** 2 < 0.95 || y > 44) body.set(x, y + (x % 2) * 4, WH);
  // A string of pearls for the big performance.
  for (let x = 52; x <= 92; x += 4) body.ellipse(x, 66 + Math.round(Math.sin(((x - 52) / 40) * Math.PI) * 5), 2, 2, pearl);
  body.outline(K);
  const flowerLayer = pix();
  for (let i = 0; i < 6; i++) { const t = (i / 6) * Math.PI * 2; flowerLayer.ellipse(78 + Math.cos(t) * 7, 8 + Math.sin(t) * 5, 5, 4, flower); }
  flowerLayer.ellipse(78, 8, 4, 3, gold);
  flowerLayer.outline(K);
  save('cactilda', {
    pot: potLayer, body, flower: flowerLayer,
    idle: face((p) => { for (const x of [62, 82]) p.path([[x - 5, 30], [x, 27], [x + 5, 30]], K, 2).rect(x - 5, 31, 2, 3, K); p.ellipse(72, 44, 4, 5, K).ellipse(72, 46, 2, 2, '#ff4d5e'); blush(p, 52, 86, 36); }),
    smug: face((p) => { for (const x of [62, 82]) p.rect(x - 4, 30, 8, 3, K); p.line(54, 22, 68, 26, K, 2).line(90, 22, 76, 26, K, 2); p.ellipse(72, 45, 7, 7, K).ellipse(72, 49, 4, 2, '#ff4d5e'); }),
    hurt: face((p) => { ouchEyes(p, [62, 82], 30); p.ellipse(72, 44, 3, 3, K); }),
    beaten: face((p) => { happyEyes(p, [62, 82], 31); p.path([[66, 43], [72, 46], [78, 43]], K, 2); blush(p, 52, 86, 36); }),
  });
}

// ---------------------------------------------------------------- PROFESSOR HOOTENBERG (owl)
{
  const feath = '#a8784a', feathD = '#6e4424', belly = '#f2e2c0', bellyD = '#d0b88a', cap = '#26222e', tassel = '#ffd84a', beak = '#ff9a5c', book = '#3d6fd1', paper = '#f4f1e4';
  const body = pix();
  body.ellipse(71.5, 64, 38, 38, feath);
  body.ellipse(71.5, 72, 24, 28, belly);
  for (let y = 60; y < 98; y += 6) for (let x = 52; x < 92; x += 6) body.shade(belly, bellyD, (a, b) => b === y + ((x / 6) % 2) * 3 && Math.abs(a - x) < 2);
  body.ellipse(52, 52, 18, 16, belly).ellipse(91, 52, 18, 16, belly);
  body.poly([[38, 34], [34, 16], [50, 28]], feath).poly([[105, 34], [109, 16], [93, 28]], feath);
  body.poly([[67, 58], [76, 58], [71.5, 68]], beak);
  body.ellipse(32, 72, 9, 22, feathD).ellipse(111, 72, 9, 22, feathD);
  body.rect(54, 98, 8, 6, beak).rect(82, 98, 8, 6, beak);
  // An open book in one wing.
  body.poly([[96, 82], [120, 76], [120, 96], [96, 100]], paper).poly([[96, 82], [74, 76], [74, 96], [96, 100]], paper).line(96, 82, 96, 100, book, 2);
  for (const y of [84, 88, 92]) body.line(100, y - 2, 116, y - 5, bellyD).line(78, y - 5, 92, y - 2, bellyD);
  body.outline(WH);
  const capLayer = pix();
  capLayer.poly([[38, 22], [71.5, 10], [105, 22], [71.5, 32]], cap).rect(56, 22, 32, 8, cap);
  capLayer.line(71.5, 20, 100, 24, tassel).line(100, 24, 100, 38, tassel, 2).rect(98, 36, 5, 5, tassel);
  capLayer.outline(WH);
  const specs = (p) => p.ring(52, 52, 13, 12, '#ffd84a', 2).ring(91, 52, 13, 12, '#ffd84a', 2).rect(64, 50, 15, 2, '#ffd84a');
  save('hootenberg', {
    body, cap: capLayer,
    idle: face((p) => { for (const x of [52, 91]) p.ellipse(x, 52, 6, 6, K).rect(x - 3, 48, 2, 2, WH); specs(p); }),
    smug: face((p) => { for (const x of [52, 91]) p.ellipse(x, 54, 6, 4, K).rect(x - 7, 46, 14, 4, feath); specs(p); }),
    hurt: face((p) => { ouchEyes(p, [52, 91], 52); p.ring(52, 46, 13, 12, '#ffd84a', 2).ring(91, 56, 13, 12, '#ffd84a', 2); }),
    beaten: face((p) => { happyEyes(p, [52, 91], 53); specs(p); blush(p, 40, 98, 64); }),
  });
}

// ---------------------------------------------------------------- WAFFLEDRAKE (breakfast dragon)
{
  const waf = '#f0b45a', wafD = '#b8782a', wafL = '#ffd89a', syrup = '#c9641a', butter = '#fff1a0', wing = '#ff9fc0', wingD = '#d9497f', berry = '#6f97ff';
  const wingLayer = pix();
  wingLayer.poly([[60, 50], [30, 18], [14, 22], [20, 34], [8, 40], [22, 50], [14, 60], [40, 62]], wing);
  wingLayer.shade(wing, wingD, (x, y) => (x * 2 + y) % 9 < 2);
  wingLayer.path([[58, 50], [30, 18]], wingD, 2).path([[54, 54], [20, 34]], wingD).path([[50, 58], [22, 50]], wingD);
  wingLayer.outline(WH);
  const body = pix();
  body.path([[96, 88], [116, 92], [128, 82], [134, 70]], waf, 7).poly([[132, 60], [140, 70], [128, 72]], syrup);
  body.rect(40, 42, 64, 58, waf);
  body.shade(waf, wafD, (x, y) => (x - 40) % 8 < 2 || (y - 42) % 8 < 2);
  body.shade(waf, wafL, (x, y) => (x - 40) % 8 === 2 && (y - 42) % 8 > 2);
  body.rect(40, 42, 64, 3, wafD).rect(40, 97, 64, 3, wafD);
  // Syrup drips and a pat of butter on top
  body.rect(40, 40, 64, 6, syrup).rect(46, 46, 4, 10, syrup).rect(66, 46, 4, 16, syrup).rect(90, 46, 4, 8, syrup).ellipse(68, 62, 3, 3, syrup);
  body.rect(60, 30, 24, 10, butter).rect(60, 38, 24, 2, '#e0cf70');
  body.poly([[48, 40], [44, 28], [56, 36]], waf).poly([[96, 40], [100, 28], [88, 36]], waf);
  body.ellipse(110, 46, 4, 4, berry).ellipse(36, 98, 4, 4, berry);
  body.rect(46, 100, 10, 4, wafD).rect(88, 100, 10, 4, wafD);
  body.outline(WH);
  const panel = (p) => p.rect(52, 52, 40, 30, waf).rect(66, 52, 4, 10, syrup);
  save('waffledrake', {
    wing: wingLayer, body,
    idle: face((p) => { panel(p); dotEyes(p, [60, 84], 62); p.path([[64, 74], [72, 77], [80, 74]], K, 2); p.rect(70, 75, 3, 3, WH); blush(p, 50, 88, 68); }),
    smug: face((p) => { panel(p); for (const x of [60, 84]) p.ellipse(x, 63, 4, 3, K); p.line(52, 55, 65, 58, K, 2).line(92, 55, 79, 58, K, 2); p.poly([[62, 72], [82, 72], [76, 79], [68, 79]], K).rect(64, 72, 3, 3, WH).rect(77, 72, 3, 3, WH); }),
    hurt: face((p) => { panel(p); ouchEyes(p, [60, 84], 62); p.ellipse(72, 76, 4, 3, K); }),
    beaten: face((p) => { panel(p); happyEyes(p, [60, 84], 63); p.path([[64, 74], [72, 77], [80, 74]], K, 2); blush(p, 50, 88, 68); }),
  });
}

// ---------------------------------------------------------------- MR. MOUSERTON (three mice in a coat)
{
  const coat = '#c9a070', coatD = '#8a6a3c', fur = '#b6b0c6', furD = '#7a748e', pinkE = '#ffb3cf', hat = '#3a3048', hatB = '#d94f8a', cheese = '#ffd23f';
  const coatLayer = pix();
  coatLayer.poly([[44, 44], [100, 44], [108, 100], [36, 100]], coat);
  coatLayer.poly([[60, 44], [71.5, 64], [84, 44]], '#f4f1e4').poly([[56, 44], [71.5, 72], [64, 44]], coatD).poly([[88, 44], [71.5, 72], [80, 44]], coatD);
  coatLayer.line(71.5, 64, 71.5, 100, coatD);
  for (const y of [72, 82, 92]) coatLayer.ellipse(76, y, 1.5, 1.5, K);
  coatLayer.rect(36, 52, 10, 34, coat).rect(98, 52, 10, 34, coat).ellipse(40, 88, 5, 4, fur).ellipse(104, 88, 5, 4, fur);
  coatLayer.shade(coat, coatD, (x, y) => (x < 46 || x > 98) && (x + y) % 2 === 0);
  // The pocket, with the middle mouse peeking out, and a tail at the hem.
  coatLayer.rect(48, 74, 16, 12, coatD).ellipse(56, 72, 6, 5, fur).ellipse(52, 67, 3, 3, fur).ellipse(60, 67, 3, 3, fur).rect(54, 71, 1, 2, K).rect(58, 71, 1, 2, K).ellipse(56, 75, 1, 1, pinkE);
  coatLayer.path([[96, 100], [108, 102], [118, 96], [122, 88]], '#ffb3cf', 2);
  coatLayer.rect(48, 100, 12, 4, K).rect(84, 100, 12, 4, K);
  coatLayer.outline(WH);
  const head = pix();
  head.ellipse(71.5, 34, 18, 15, fur).ellipse(52, 22, 9, 9, fur).ellipse(91, 22, 9, 9, fur).ellipse(52, 22, 5, 5, pinkE).ellipse(91, 22, 5, 5, pinkE);
  head.ellipse(71.5, 42, 4, 3, pinkE);
  for (const d of [-1, 1]) for (const k of [0, 3]) head.line(71.5 + d * 6, 42 + k, 71.5 + d * 20, 40 + k * 1.5, furD);
  head.rect(52, 14, 40, 4, hat).rect(58, 2, 28, 13, hat).rect(58, 10, 28, 3, hatB);
  head.outline(K);
  const snack = pix();
  snack.poly([[110, 60], [128, 52], [128, 66], [110, 66]], cheese).ellipse(118, 62, 2, 2, '#d69a12').ellipse(124, 58, 1, 1, '#d69a12');
  snack.outline(WH);
  save('mouserton', {
    coat: coatLayer, snack, head,
    idle: face((p) => { dotEyes(p, [64, 79], 33, 3, 3); p.path([[68, 47], [71.5, 49], [75, 47]], K, 1); }),
    smug: face((p) => { for (const x of [64, 79]) p.rect(x - 3, 33, 6, 2, K); p.line(58, 27, 66, 29, K, 2).line(85, 27, 77, 29, K, 2); p.path([[67, 47], [71.5, 50], [77, 46]], K, 1); }),
    hurt: face((p) => { ouchEyes(p, [64, 79], 33); p.ellipse(71.5, 48, 2, 2, K); }),
    beaten: face((p) => { happyEyes(p, [64, 79], 34); p.path([[68, 47], [71.5, 49], [75, 47]], K, 1); blush(p, 56, 82, 38); }),
  });
}

// ---------------------------------------------------------------- BOINGO (bouncing kangaroo)
{
  const fur = '#e0955a', furD = '#a8602a', belly = '#ffd8b0', band = '#7fd6bd', shoe = '#ff4d5e', laces = '#ffffff';
  const body = pix();
  body.path([[86, 92], [112, 98], [134, 90]], fur, 7);
  body.ellipse(71.5, 70, 24, 26, fur).ellipse(71.5, 74, 15, 18, belly);
  // A little one peeking out of the pouch.
  body.poly([[66, 70], [64, 62], [69, 67]], fur).poly([[77, 70], [79, 62], [74, 67]], fur).ellipse(71.5, 74, 7, 6, fur);
  body.rect(70, 70, 1, 2, K).rect(73, 70, 1, 2, K).ellipse(71.5, 75, 2, 1, '#3a2418');
  body.ellipse(71.5, 84, 14, 8, furD).ellipse(71.5, 86, 12, 6, belly);
  body.path([[57, 80], [64, 78], [79, 78], [86, 80]], furD, 2);
  body.ellipse(52, 96, 16, 6, fur).ellipse(91, 96, 16, 6, fur);
  body.rect(36, 96, 20, 6, shoe).rect(88, 96, 20, 6, shoe).rect(40, 96, 10, 2, laces).rect(94, 96, 10, 2, laces);
  body.path([[54, 56], [44, 66], [50, 74]], fur, 5).path([[89, 56], [99, 66], [93, 74]], fur, 5);
  body.shade(fur, furD, (x, y) => (x + y) % 2 === 0 && y > 88);
  body.outline(WH);
  const head = pix();
  head.poly([[58, 22], [50, 0], [64, 16]], fur).poly([[85, 22], [93, 0], [79, 16]], fur).poly([[57, 16], [53, 4], [62, 14]], belly).poly([[86, 16], [90, 4], [81, 14]], belly);
  head.ellipse(71.5, 34, 20, 17, fur).ellipse(71.5, 44, 11, 7, belly);
  head.ellipse(71.5, 40, 4, 3, '#3a2418');
  head.rect(50, 18, 44, 5, band).rect(50, 20, 44, 1, WH);
  head.outline(K);
  save('boingo', {
    body, head,
    idle: face((p) => { dotEyes(p, [63, 80], 30, 3, 4); p.path([[67, 47], [71.5, 49], [76, 47]], K, 1); blush(p, 53, 85, 37); }),
    smug: face((p) => { for (const x of [63, 80]) p.rect(x - 3, 30, 7, 2, K); p.line(57, 25, 66, 27, K, 2).line(86, 25, 77, 27, K, 2); p.path([[66, 46], [71.5, 50], [78, 45]], K, 2); }),
    hurt: face((p) => { ouchEyes(p, [63, 80], 30); p.ellipse(71.5, 48, 2, 2, K); }),
    beaten: face((p) => { happyEyes(p, [63, 80], 31); p.path([[67, 47], [71.5, 49], [76, 47]], K, 1); blush(p, 53, 85, 37); }),
  });
}

// ---------------------------------------------------------------- LANTERNA (sky jellyfish)
{
  const dome = '#c9a3f5', domeD = '#8d6fd1', domeL = '#efe2ff', glow = '#fff1a0', tent = '#ff9fc0', tentD = '#d9497f';
  const tentacles = pix();
  for (const [x0, ph] of [[50, 0], [60, 1.5], [71, 3], [82, 4.5], [93, 6]]) {
    const pts = []; for (let i = 0; i <= 10; i++) pts.push([x0 + Math.sin(i * 0.8 + ph) * 4, 52 + i * 5]);
    tentacles.path(pts, x0 === 71 ? tentD : tent, x0 === 71 ? 3 : 2);
  }
  for (const [x, y] of [[44, 70], [100, 76], [56, 94], [88, 98]]) tentacles.rect(x, y, 2, 2, glow);
  const dome0 = pix();
  dome0.ellipse(71.5, 40, 36, 30, dome);
  dome0.each((x, y) => { if (y > 52) dome0.set(x, y, null); });
  for (let x = 38; x <= 106; x += 8) dome0.ellipse(x, 52, 4, 3, dome);
  dome0.shade(dome, domeD, (x, y) => y > 46 && (x + y) % 2 === 0);
  dome0.shade(dome, domeL, (x, y) => ((x - 56) / 10) ** 2 + ((y - 22) / 6) ** 2 < 1);
  // A little lantern glowing inside her.
  dome0.rect(66, 2, 12, 4, '#3a3048').ellipse(72, 13, 6, 7, glow).rect(68, 6, 8, 2, '#3a3048');
  dome0.outline(WH);
  save('lanterna', {
    tentacles, dome: dome0,
    idle: face((p) => { dotEyes(p, [60, 84], 36); p.path([[67, 45], [72, 48], [77, 45]], K, 2); blush(p, 48, 92, 42); }),
    smug: face((p) => { for (const x of [60, 84]) p.ellipse(x, 37, 4, 3, K); p.line(52, 29, 65, 32, K, 2).line(92, 29, 79, 32, K, 2); p.ellipse(72, 46, 5, 3, K); }),
    hurt: face((p) => { ouchEyes(p, [60, 84], 36); p.ring(72, 46, 3, 3, K); }),
    beaten: face((p) => { happyEyes(p, [60, 84], 37); p.path([[67, 45], [72, 48], [77, 45]], K, 2); blush(p, 48, 92, 42); }),
  });
}

// ---------------------------------------------------------------- DOLLOP (ice cream cone)
{
  const cone = '#e0a868', coneD = '#a86a30', mint = '#9ff0c8', mintD = '#4fc29a', straw = '#ffb3cf', strawD = '#e07a9a', chip = '#4a2a1a', cherry = '#ff3b47', sprink = ['#ffd84a', '#6f97ff', '#ff7fae', '#ffffff'];
  const coneLayer = pix();
  coneLayer.poly([[44, 66], [100, 66], [72, 104]], cone);
  coneLayer.shade(cone, coneD, (x, y) => (x + y) % 8 === 0 || (x - y + 200) % 8 === 0);
  coneLayer.outline(WH);
  const scoops = pix();
  scoops.ellipse(71.5, 58, 34, 16, mint);
  for (const x of [42, 54, 66, 78, 90, 100]) scoops.ellipse(x, 70, 7, 6, mint);
  for (const [x, y] of [[44, 60], [98, 58], [48, 70], [94, 70]]) scoops.rect(x, y, 3, 2, chip);
  scoops.shade(mint, mintD, (x, y) => y > 66 && (x + y) % 2 === 0);
  scoops.ellipse(71.5, 30, 26, 18, straw);
  for (const x of [52, 64, 78, 90]) scoops.ellipse(x, 42, 6, 5, straw);
  scoops.shade(straw, strawD, (x, y) => y > 40 && (x + y) % 2 === 0);
  let i = 0;
  for (const [x, y] of [[56, 20], [66, 16], [80, 18], [90, 26], [52, 30], [86, 36], [62, 38]]) scoops.rect(x, y, 3, 1, sprink[i++ % 4]);
  scoops.outline(WH);
  const cherryLayer = pix();
  cherryLayer.ellipse(74, 9, 6, 6, cherry).rect(72, 5, 2, 2, WH).path([[74, 3], [78, 0], [84, 0]], '#3c8a3f', 1);
  cherryLayer.outline(WH);
  save('dollop', {
    cone: coneLayer, scoops, cherry: cherryLayer,
    idle: face((p) => { dotEyes(p, [62, 82], 56); p.path([[67, 63], [72, 66], [77, 63]], K, 2); blush(p, 50, 88, 60, strawD); }),
    smug: face((p) => { for (const x of [62, 82]) p.ellipse(x, 57, 4, 3, K); p.line(54, 49, 66, 52, K, 2).line(90, 49, 78, 52, K, 2); p.path([[65, 62], [72, 66], [80, 61]], K, 2); }),
    hurt: face((p) => { ouchEyes(p, [62, 82], 56); p.ellipse(72, 64, 3, 3, K); p.ellipse(94, 70, 2, 3, mint); }),
    beaten: face((p) => { happyEyes(p, [62, 82], 57); p.path([[67, 63], [72, 66], [77, 63]], K, 2); blush(p, 50, 88, 60, strawD); }),
  });
}

// ---------------------------------------------------------------- OLD BARKLEY (grumpy old tree)
{
  const bark = '#8a5a3c', barkD = '#5a3622', barkL = '#b98a5a', leaf = '#5fc27a', leafD = '#2f8a4c', leafL = '#9fe0a8', nest = '#c9a070', egg = '#cfeeff', apple = '#ff4d5e';
  const trunk = pix();
  trunk.poly([[48, 104], [54, 40], [90, 40], [96, 104]], bark).poly([[40, 104], [52, 92], [56, 104]], bark).poly([[104, 104], [92, 92], [88, 104]], bark);
  trunk.shade(bark, barkD, (x, y) => (x * 5 + Math.floor(y / 3)) % 11 === 0 || x > 88);
  trunk.shade(bark, barkL, (x, y) => x < 58 && (x + y) % 3 === 0);
  trunk.path([[56, 56], [36, 44], [26, 48]], bark, 5).path([[88, 52], [108, 40], [116, 44]], bark, 5);
  trunk.ellipse(71.5, 86, 6, 8, barkD);
  trunk.outline(WH);
  const leaves = pix();
  for (const [x, y, r] of [[44, 32, 20], [71.5, 22, 24], [100, 32, 20], [56, 14, 14], [88, 14, 14], [30, 44, 10], [114, 44, 10]]) leaves.ellipse(x, y, r, r * 0.8, leaf);
  leaves.shade(leaf, leafD, (x, y) => (x * 3 + y * 5) % 7 === 0 || y > 42);
  leaves.shade(leaf, leafL, (x, y) => y < 14 && (x + y) % 2 === 0);
  for (const [x, y] of [[40, 24], [96, 22], [64, 34], [110, 38]]) leaves.ellipse(x, y, 3, 3, apple).rect(x - 1, y - 2, 1, 1, WH);
  // A bird's nest with one egg, which he is secretly very proud of.
  leaves.ellipse(112, 40, 10, 4, nest).rect(102, 36, 20, 3, nest).ellipse(110, 34, 3, 4, egg);
  leaves.outline(WH);
  save('barkley', {
    trunk, leaves,
    idle: face((p) => { for (const x of [62, 82]) p.rect(x - 4, 55, 8, 6, K).rect(x - 3, 55, 2, 2, WH); p.line(56, 50, 68, 52, barkD, 3).line(88, 50, 76, 52, barkD, 3); p.path([[64, 72], [72, 70], [80, 72]], K, 2); }),
    smug: face((p) => { for (const x of [62, 82]) p.rect(x - 4, 57, 8, 3, K); p.line(56, 50, 68, 54, barkD, 3).line(88, 50, 76, 54, barkD, 3); p.path([[64, 70], [72, 73], [80, 70]], K, 2); }),
    hurt: face((p) => { ouchEyes(p, [62, 82], 57); p.ellipse(72, 72, 4, 3, K); }),
    beaten: face((p) => { happyEyes(p, [62, 82], 58); p.path([[64, 70], [72, 73], [80, 70]], K, 2); blush(p, 52, 86, 64, '#d97a5a'); }),
  });
}

// ---------------------------------------------------------------- HUEGO (painter chameleon)
{
  const skin = '#7fd65a', skinD = '#3c8a3f', belly = '#e4f7b0', beret = '#d94f8a', beretD = '#8f2a5a', wood = '#d0a070', paints = ['#ff4d5e', '#ffd84a', '#6f97ff', '#ffffff', '#c9a3f5'];
  const body = pix();
  body.ellipse(68, 70, 30, 22, skin);
  body.path([[96, 76], [112, 86], [124, 82], [126, 72], [118, 66], [112, 72], [116, 76]], skin, 5);
  body.ellipse(64, 78, 20, 12, belly);
  for (let x = 44; x < 96; x += 6) body.shade(skin, skinD, (a, b) => Math.abs(a - x) < 1 && b < 62);
  body.ellipse(44, 92, 8, 6, skin).ellipse(86, 92, 8, 6, skin);
  body.ellipse(46, 40, 26, 20, skin).poly([[22, 44], [12, 50], [24, 54]], skin);
  body.ellipse(46, 40, 20, 14, skin).ellipse(36, 50, 10, 4, belly);
  body.ellipse(54, 36, 10, 10, skinD).ellipse(54, 36, 8, 8, skin);
  body.shade(skin, skinD, (x, y) => (x + y) % 2 === 0 && y > 86);
  body.ellipse(42, 18, 20, 7, beret).rect(40, 8, 4, 4, beretD);
  body.shade(beret, beretD, (x, y) => y > 21);
  body.outline(K);
  const palette = pix();
  palette.ellipse(110, 46, 20, 14, wood).ellipse(116, 52, 4, 4, null);
  palette.each((x, y) => { if (((x - 116) / 4) ** 2 + ((y - 52) / 4) ** 2 <= 1) palette.set(x, y, null); });
  [[100, 40], [110, 37], [120, 41], [102, 50], [124, 48]].forEach(([x, y], i) => palette.ellipse(x, y, 3, 3, paints[i]));
  palette.line(84, 82, 106, 60, '#b98a5a', 2).rect(104, 56, 5, 5, '#3a3048').ellipse(108, 56, 2, 2, paints[0]);
  palette.outline(WH);
  save('huego', {
    body, palette,
    idle: face((p) => { p.ellipse(55, 36, 4, 4, K).rect(54, 34, 2, 2, WH); p.path([[24, 50], [36, 53], [44, 50]], K, 1); }),
    smug: face((p) => { p.ellipse(56, 37, 4, 3, K); p.line(46, 28, 60, 31, K, 2); p.path([[24, 49], [36, 54], [46, 48]], K, 2); }),
    hurt: face((p) => { p.path([[51, 32], [58, 36], [51, 40]], K, 2); p.ellipse(32, 52, 3, 2, K); }),
    beaten: face((p) => { p.path([[50, 38], [55, 34], [60, 38]], K, 2); p.path([[24, 50], [36, 53], [44, 50]], K, 1); p.rect(40, 44, 6, 2, '#ff9fc0'); }),
  });
}

// ---------------------------------------------------------------- DUCHESS PURRINGTON (bossy cat)
{
  const fur = '#f4f1e4', furD = '#c9c3ae', ear = '#ffb3cf', cush = '#7a4ad1', cushD = '#4a2a8a', tassel = '#ffd84a', gem = '#6ff0ff', ruff = '#ffffff';
  const cushion = pix();
  cushion.ellipse(71.5, 94, 56, 10, cush).rect(16, 88, 112, 8, cush);
  cushion.shade(cush, cushD, (x, y) => y > 96 || (x + y) % 9 === 0);
  for (const x of [16, 127]) cushion.rect(x - 2, 94, 4, 8, tassel);
  cushion.outline(WH);
  const body = pix();
  body.ellipse(71.5, 70, 32, 24, fur);
  body.path([[100, 82], [120, 78], [126, 60], [120, 50]], fur, 7);
  body.ellipse(52, 90, 10, 6, fur).ellipse(91, 90, 10, 6, fur);
  for (let a = 0; a < 18; a++) { const t = Math.PI * (0.05 + (a / 17) * 0.9); body.ellipse(71.5 + Math.cos(t) * 24, 54 + Math.sin(t) * 6, 5, 4, ruff); }
  body.shade(fur, furD, (x, y) => (x + y) % 2 === 0 && y > 80);
  body.outline(K);
  const head = pix();
  head.poly([[46, 30], [44, 8], [62, 22]], fur).poly([[97, 30], [99, 8], [81, 22]], fur).poly([[48, 24], [47, 13], [57, 21]], ear).poly([[95, 24], [96, 13], [86, 21]], ear);
  head.ellipse(71.5, 36, 28, 20, fur).ellipse(50, 42, 8, 6, fur).ellipse(93, 42, 8, 6, fur);
  head.shade(fur, furD, (x, y) => y > 48 && (x + y) % 2 === 0);
  head.poly([[68, 42], [75, 42], [71.5, 46]], ear);
  for (const d of [-1, 1]) for (const k of [0, 3]) head.line(71.5 + d * 9, 46 + k, 71.5 + d * 26, 43 + k * 2, furD);
  head.outline(K);
  const tiara = pix();
  tiara.poly([[58, 18], [62, 8], [66, 14], [71.5, 4], [77, 14], [81, 8], [85, 18]], tassel).ellipse(71.5, 11, 2, 2, gem);
  tiara.outline(K);
  save('purrington', {
    cushion, body, head, tiara,
    idle: face((p) => { for (const x of [60, 83]) p.ellipse(x, 34, 5, 5, '#7fd6bd').rect(x - 1, 31, 2, 7, K); p.path([[66, 48], [71.5, 50], [77, 48]], K, 1); }),
    smug: face((p) => { for (const x of [60, 83]) p.ellipse(x, 35, 5, 3, '#7fd6bd').rect(x - 1, 33, 2, 4, K).rect(x - 6, 31, 12, 2, K); p.path([[64, 48], [68, 50], [71.5, 48], [75, 50], [79, 48]], K, 1); }),
    hurt: face((p) => { ouchEyes(p, [60, 83], 34); p.ellipse(71.5, 50, 3, 2, K); }),
    beaten: face((p) => { happyEyes(p, [60, 83], 35); p.path([[66, 48], [71.5, 50], [77, 48]], K, 1); blush(p, 48, 90, 41); }),
  });
}

// ---------------------------------------------------------------- CHEEKS (vowel-hoarding hamster)
{
  const fur = '#f0a860', furD = '#b8702a', white = '#fff4e0', whiteD = '#e0cfae', ear = '#ffb3cf', tile = '#f4e2b0', tileD = '#c9a070';
  const body = pix();
  body.ellipse(71.5, 64, 40, 36, fur);
  body.ellipse(71.5, 74, 30, 26, white);
  // The famous cheeks, stuffed with letter tiles.
  body.ellipse(38, 60, 16, 14, white).ellipse(105, 60, 16, 14, white);
  body.shade(white, whiteD, (x, y) => (x < 50 || x > 93) && (x + y) % 2 === 0);
  body.ellipse(42, 32, 8, 8, fur).ellipse(101, 32, 8, 8, fur).ellipse(42, 32, 4, 4, ear).ellipse(101, 32, 4, 4, ear);
  body.ellipse(71.5, 56, 4, 3, ear);
  body.rect(66, 60, 4, 5, WH).rect(73, 60, 4, 5, WH);
  body.ellipse(50, 98, 8, 5, ear).ellipse(93, 98, 8, 5, ear);
  // Holding one tile it hasn't eaten yet: a blank one, so it never spoils a word.
  body.rect(62, 76, 20, 18, tile).rect(62, 92, 20, 2, tileD).ellipse(58, 84, 5, 4, ear).ellipse(86, 84, 5, 4, ear);
  body.shade(fur, furD, (x, y) => ((x - 71.5) / 40) ** 2 + ((y - 64) / 36) ** 2 > 0.8 && (x + y) % 2 === 0);
  body.outline(K);
  save('cheeks', {
    body,
    idle: face((p) => { dotEyes(p, [58, 85], 44, 4, 5); p.rect(52, 52, 5, 2, '#ff9fc0').rect(87, 52, 5, 2, '#ff9fc0'); }),
    smug: face((p) => { for (const x of [58, 85]) p.ellipse(x, 45, 4, 3, K); p.line(50, 37, 63, 40, K, 2).line(93, 37, 80, 40, K, 2); }),
    hurt: face((p) => { ouchEyes(p, [58, 85], 44); }),
    beaten: face((p) => { happyEyes(p, [58, 85], 45); p.rect(50, 52, 6, 2, '#ff9fc0').rect(88, 52, 6, 2, '#ff9fc0'); }),
  });
}

console.log('Sprites written to assets/bosses/');
