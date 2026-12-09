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

console.log('Sprites written to assets/bosses/');
