// The pets of the Tower of Parts. They come apart and go back together, and the shares
// in their lines are true: PIZZARD's frill is a pizza cut in eighths, and MAGPIE's pie
// has one sixth missing. How to draw a pet is in pets/README.md.
import { ball, blank, cheeks, eyes, flame, heart, K, leaf, little, MID, mouth, outlines, over, pair, PINK, spark, star, TONGUE, tube, WH } from './draw.mjs';

// A slice of a circle, from one angle to another (clockwise from the top, in turns).
const slice = (cx, cy, r, from, to, bits = 6) => [[cx, cy], ...Array.from({ length: bits + 1 }, (_, i) => { const a = (from + ((to - from) * i) / bits) * Math.PI * 2; return [cx + Math.sin(a) * r, cy - Math.cos(a) * r]; })];

export default {
  'math-parts-01': { // PIZZARD: a frilled lizard whose frill is a pizza in eight slices
    draw(p, happy) {
      const g = ['#8fd05a', '#4a8c34', '#d0f4a0'], cy = 22;
      over(p, (q) => { tube(q, [[28, 41], [37, 44], [42, 40]], g[1], 2.4, 1); });
      over(p, (q) => { ball(q, MID, 39, 8, 6.5, g); q.ellipse(MID, 41, 4.4, 4, g[2]); });
      over(p, (q) => pair(q, (r) => r.ellipse(18, 44, 3.6, 2, g[0]), { [g[0]]: g[1] }));
      for (let i = 0; i < 8; i++) {
        const a = ((i + 0.5) / 8) * Math.PI * 2, out = happy ? 1.4 : 0.2, x = MID + Math.sin(a) * out, y = cy - Math.cos(a) * out;
        over(p, (q) => { q.poly(slice(x, y, 19.4, i / 8, (i + 1) / 8), '#d8903c').poly(slice(x, y, 16.6, i / 8, (i + 1) / 8), '#ffd05a'); q.ellipse(x + Math.sin(a) * 13.2, y - Math.cos(a) * 13.2, 2.3, 2.3, '#e8482c').set(Math.round(x + Math.sin(a) * 13.2) - 1, Math.round(y - Math.cos(a) * 13.2) - 1, '#ff9a7a'); }, '#7a3a1c');
      }
      over(p, (q) => { ball(q, MID, cy, 9.5, 8.5, g); q.ellipse(MID, cy + 4, 6, 3.4, g[2]); });
      outlines(p);
      eyes(p, [19, 28], cy - 1, happy);
      cheeks(p, [16, 31], cy + 3);
      mouth(p, MID, cy + 3, happy);
      if (happy) for (const [x, y] of [[4, 42], [44, 32]]) flame(p, x, y + 2, 3, 5, ['#ff5a2c', '#ffb02c', '#fff1a0']);
    },
    walk: little({ g: '#8fd05a', d: '#4a8c34', o: '#d8903c', y: '#ffd05a', r: '#e8482c', l: '#d0f4a0' }, [
      '.....oooo.....',
      '...ooyyyyoo...',
      '...oyryyryo...',
      '..oyyygggyo...',
      '..oryggkgkg...',
      '..oyyggkgkgg..',
      '..oyrgggllg...',
      '...oyyyyryo...',
      'd...ooyyoo....',
      'gd.ggggg......',
      '.ggggglg......',
    ], [
      '..gd..gd......',
      '..gg..gg......',
    ], [
      '...gdgd.......',
      '...gggg.......',
    ]),
  },

  'math-parts-02': { // JIGGLESAW: the last piece of the jigsaw
    draw(p, happy) {
      const c = ['#ffb84a', '#d0742c', '#ffe8a8'], sh = happy ? -1 : 0;
      over(p, (q) => {
        q.rect(10, 15 + sh, 26, 26, c[0]).ellipse(22.5, 11 + sh, 5, 4.6, c[0]).rect(20, 13 + sh, 6, 4, c[0]).ellipse(40, 27.5 + sh, 4.6, 5, c[0]).rect(35, 25 + sh, 4, 6, c[0]);
        q.shade(c[0], c[1], (x, y) => y > 37 + sh || (x > 32 && x < 36) || x > 42 || ((x + y) % 2 === 0 && (y > 35 + sh || (x > 30 && x < 36))));
        q.rect(11, 16 + sh, 9, 1, c[2]).rect(11, 16 + sh, 1, 7, c[2]).rect(20, 8 + sh, 4, 1, c[2]);
        q.ellipse(12, 27.5 + sh, 4.4, 4.4, null).rect(8, 25 + sh, 3, 6, null).ellipse(22.5, 40 + sh, 4.4, 4.4, null).rect(20, 40 + sh, 6, 4, null);
      });
      p.rect(12, 41 + sh, 5, 4 - sh, c[1]).rect(29, 41 + sh, 5, 4 - sh, c[1]);
      outlines(p);
      eyes(p, [20, 30], 25 + sh, happy);
      cheeks(p, [18, 33], 29 + sh);
      mouth(p, 25.5, 29 + sh, happy);
      if (happy) for (const d of [0, 1]) { p.path([[5 - d * 2, 14], [4 - d * 2, 17], [6 - d * 2, 19], [5 - d * 2, 22]], '#8ab4ff'); p.path([[40 + d * 3, 10], [41 + d * 3, 13], [39 + d * 3, 15], [40 + d * 3, 18]], '#8ab4ff'); }
      else spark(p, 6, 10, '#ffe14a', 1);
    },
    walk: little({ c: '#ffb84a', d: '#d0742c', l: '#ffe8a8' }, [
      '....lcc.....',
      '....ccc.....',
      '.lllcccccc..',
      '.lcccccccc..',
      '.ccccckckccc',
      '...ccckckccc',
      '...ccccccccc',
      '.ccccccccd..',
      '.cccccccdd..',
      '.ddd...ddd..',
    ], [
      '.dd.....dd..',
      '.dd.........',
    ], [
      '..dd...dd...',
      '.......dd...',
    ]),
  },

  'math-parts-03': { // HALF MOON: half of a moon, up past bedtime
    draw(p, happy) {
      const m = ['#ffe9a8', '#d0a860', '#fffbe0'], n = ['#7a68d0', '#4a3c98', '#b4a8f8'];
      over(p, (q) => {
        ball(q, 28, 27, 18.5, 17.5, m);
        q.rect(28, 0, 20, 48, null);
        for (const [x, y, r] of [[14, 33, 2.6], [19, 40, 1.8], [25, 17, 1.8]]) q.ellipse(x, y, r, r * 0.9, m[1]).ellipse(x + 0.6, y + 0.6, r - 1, r * 0.9 - 1, '#e4c480');
      });
      p.rect(26, 11, 2, 33, m[2]);
      over(p, (q) => {
        if (happy) tube(q, [[22, 9], [28, 5], [36, 6], [41, 10]], n[0], 5, 1.6); else tube(q, [[22, 9], [30, 5], [36, 11], [37, 18]], n[0], 5, 1.6);
        q.shade(n[0], n[1], (x, y) => (x + y) % 6 < 2);
        q.rect(12, 12, 17, 4, WH).rect(12, 15, 17, 1, '#d8d0f0');
      });
      over(p, (q) => q.ellipse(happy ? 42 : 37, happy ? 11 : 20, 2.6, 2.6, WH));
      outlines(p);
      eyes(p, [16, 24], 26, happy);
      cheeks(p, [13, 25], 30);
      if (happy) mouth(p, 20.5, 30, true); else p.rect(20, 30, 3, 2, K);
      for (const [x, y, r] of happy ? [[36, 24, 2], [42, 34, 1], [34, 40, 1], [5, 12, 1]] : [[36, 31, 2], [42, 40, 1], [5, 12, 1]]) spark(p, x, y, '#fff1a0', r);
    },
    walk: little({ m: '#ffe9a8', d: '#d0a860', l: '#fffbe0', n: '#7a68d0', e: '#4a3c98', w: WH }, [], [
      '....nnn.....',
      '..wennen....',
      '....wwwww...',
      '....mmmml...',
      '...mmmmml...',
      '..mmmkmkl...',
      '..mmmkmkl...',
      '..mdmmmml...',
      '..mmmmmml...',
      '...mdmmml...',
      '....mmmml...',
      '......mml...',
      '............',
    ], [
      '............',
      '....nnn.....',
      '....nnen....',
      '.w..wwwww...',
      '..n.mmmml...',
      '...mmmmml...',
      '..mmmkmkl...',
      '..mmmkmkl...',
      '..mdmmmml...',
      '..mmmmmml...',
      '...mdmmml...',
      '....mmmml...',
      '......mml...',
    ]),
  },

  'math-parts-04': { // FROGMENT: a frog who falls to pieces laughing
    draw(p, happy) {
      const g = ['#5fd08a', '#2a8c60', '#b8f8c8'], o = happy ? 1 : 0;
      const whole = blank();
      over(whole, (q) => pair(q, (r) => r.ellipse(11.5, 37, 6, 6, g[0]).ellipse(9, 42, 5, 2, g[0]), { [g[0]]: g[1] }));
      over(whole, (q) => { ball(q, MID, 36, 11, 7.5, g); q.ellipse(MID, 37, 7, 5.5, g[2]); });
      over(whole, (q) => { pair(q, (r) => r.ellipse(15, 11, 5, 5, g[0]), { [g[0]]: g[0] }); ball(q, MID, 20, 15.5, 10, g); q.ellipse(MID, 25, 11, 4, g[2]); });
      whole.each((x, y, c) => {
        const row = y < 17 ? 0 : y < 30 ? 1 : 2, side = x < 24 ? -1 : 1, seam = y === 17 || y === 30 || (x === 24 && row !== 1) || (row === 1 && (x === 16 || x === 31));
        if (!c || (seam && !happy)) return;
        const col = row === 1 ? (x < 16 ? -2 : x > 31 ? 2 : 0) : side;
        p.set(x + (seam ? 0 : col * o), y + (row - 1) * (o * 2) + (row === 2 ? -o : 0) + (row === 0 ? o : 0), c);
      });
      outlines(p);
      const u = happy ? -1 : 0;
      if (!happy) p.ellipse(15, 11, 3, 3.4, WH).ellipse(32, 11, 3, 3.4, WH);
      eyes(p, happy ? [14, 33] : [15, 32], 11 + u, happy);
      cheeks(p, [12, 35], 22);
      if (happy) p.rect(17, 22, 14, 1, K).rect(18, 23, 12, 3, TONGUE).rect(19, 26, 10, 1, K).rect(17, 23, 1, 2, K).rect(30, 23, 1, 2, K).rect(19, 23, 10, 1, '#b02c4c');
      else p.path([[17, 22], [20, 24], [27, 24], [30, 22]], K);
      if (happy) for (const [x, y] of [[5, 14], [42, 14], [3, 28], [44, 28]]) p.rect(x, y, 2, 2, g[0]);
    },
    walk: little({ g: '#5fd08a', d: '#2a8c60', l: '#b8f8c8', w: WH }, [
      '....gg..gg...',
      '...gwkggwkg..',
      '...gwkggwkg..',
      '.............',
      '..gggggggggg.',
      '..gggggggggg.',
      '..ggkkkkkkgg.',
      '...lllllllg..',
      '.............',
      '.dg.gglllg...',
      '.dgg.glllg.g.',
    ], [
      'ddgg.gggg.gg.',
      'dddd......ddd',
    ], [
      '.ddg.gggg.g..',
      '..ddd....dd..',
    ]),
  },

  'math-parts-05': { // TIPPYBERG: an iceberg, one tenth above the water
    draw(p, happy) {
      const i = ['#e8fbff', '#b0dcf0', WH], u = ['#6fc4e8', '#3a82b8', '#a8e4f8'], bob = happy ? -1 : 0;
      over(p, (q) => {
        q.poly([[16, 13], [33, 13], [38, 18], [43, 22], [41, 29], [43, 33], [34, 39], [31, 44], [23, 45], [18, 41], [10, 39], [8, 32], [4, 28], [7, 20]], u[0]);
        q.poly([[33, 13], [38, 18], [43, 22], [41, 29], [43, 33], [34, 39], [31, 44], [25, 45], [31, 36], [37, 30], [35, 22]], u[1]).poly([[16, 13], [23, 13], [15, 19], [11, 28], [8, 32], [4, 28], [7, 20]], u[2]);
        q.line(8, 32, 14, 34, u[1]).line(14, 34, 18, 41, u[1]).line(14, 34, 31, 36, u[1]).line(35, 22, 43, 22, '#2c6ca4').line(37, 30, 43, 33, '#2c6ca4').line(15, 19, 21, 17, WH);
      }, '#1c4c80');
      over(p, (q) => q.poly([[16, 13 + bob], [19, 8 + bob], [21, 8 + bob], [25, 3 + bob], [28, 6 + bob], [29, 9 + bob], [33, 13 + bob]], i[0]).poly([[25, 4 + bob], [28, 6 + bob], [29, 9 + bob], [33, 13 + bob], [25, 13 + bob], [26, 8 + bob]], i[1]), '#3a82b8');
      outlines(p);
      eyes(p, [17, 29], 24, happy);
      cheeks(p, [13, 33], 28);
      mouth(p, MID, 28, happy);
      for (const [x, w] of [[2, 5], [8, 4], [36, 4], [41, 5]]) p.rect(x, x % 4 ? 12 : 13, w, 1, u[2]);
      if (happy) { for (const [x, y] of [[10, 7], [37, 7], [6, 4], [41, 4]]) p.rect(x, y, 2, 2, '#a8e4f8'); }
      else p.ring(40, 40, 2, 2, '#a8e4f8', 1).ring(6, 40, 1.6, 1.6, '#a8e4f8', 1);
    },
    walk: little({ i: '#e8fbff', j: '#b0dcf0', u: '#6fc4e8', d: '#3a82b8', l: '#a8e4f8', w: WH }, [
      '.....ij.....',
      '....iijj....',
      'ww.llluuu.ww',
      '..lluuuuud..',
      '.lluukuukdd.',
      '.lluukuukdd.',
      '.luuuuuuudd.',
      '.uuuuuuuudd.',
      '..uuuuuudd..',
      '...uuuudd...',
    ], [
      '...dd..dd...',
      '...dd.......',
    ], [
      '....dd.dd...',
      '.......dd...',
    ]),
  },

  'math-parts-06': { // MAGPIE: a magpie in a pie with one sixth eaten
    draw(p, happy) {
      const c = ['#5a6490', '#343c64', '#8c9cd0'], crust = ['#f0b860', '#b87430', '#ffe0a0'], up = happy ? -3 : 0;
      over(p, (q) => q.poly([[29, 24], [43, 10 + up], [45, 15 + up], [35, 30]], '#3aa89c').line(31, 25, 43, 12 + up, '#8cf0dc'));
      over(p, (q) => { ball(q, 23, 27 + up, 10, 10, c); q.ellipse(22, 30 + up, 6.4, 7, WH); });
      if (happy) over(p, (q) => pair(q, (r) => r.poly([[14, 28], [4, 17], [3, 24], [6, 30]], c[1]).poly([[13, 29], [6, 22], [6, 25], [8, 29]], WH)));
      over(p, (q) => ball(q, 23, 15 + up, 10, 9, c));
      // The pie from above and in front: six slices, and one of them gone.
      over(p, (q) => {
        q.poly([[4, 34], [43, 34], [38, 45], [9, 45]], crust[1]);
        for (const x of [9, 14, 19, 24, 29, 34]) q.rect(x, 39, 2, 6, '#985820');
        q.ellipse(MID, 34, 20.4, 5.4, crust[0]);
        q.ellipse(MID, 33.6, 17.4, 3.8, '#a83c5c');
        for (const [x0, y0, x1, y1] of [[6, 34, 41, 34], [14, 30, 33, 37], [33, 30, 14, 37]]) q.line(x0, y0, x1, y1, crust[2], 1);
        q.poly([[23.5, 33], [33, 38], [32, 46], [15, 46], [14, 38]], '#ffe8b8').poly([[23.5, 33], [14, 38], [15, 45], [23.5, 39]], '#c84c70').poly([[23.5, 33], [33, 38], [32, 45], [23.5, 39]], '#8c2c50').line(23, 33, 14, 38, crust[0], 2).line(24, 33, 33, 38, crust[0], 2).rect(15, 44, 18, 2, '#d8a868');
      });
      outlines(p);
      if (!happy) for (const x of [18, 28]) p.ellipse(x, 14, 2.4, 3, WH);
      eyes(p, [18, 28], 14 + up, happy, happy ? '#e8f0ff' : K);
      cheeks(p, [15, 31], 18 + up, '#ff8fa8');
      p.poly([[20, 16 + up], [26, 16 + up], [23, 22 + up]], '#ffc83c').rect(21, 18 + up, 4, 1, '#b8741c');
      if (happy) { p.rect(22, 19 + up, 2, 1, TONGUE); for (const [x, y] of [[7, 6], [38, 4]]) spark(p, x, y, '#ffe14a', 2); }
      else p.rect(26, 21, 2, 2, crust[0]).rect(19, 23, 1, 1, crust[0]);
    },
    walk: little({ c: '#5a6490', d: '#343c64', w: WH, o: '#ffc83c', t: '#3aa89c', p: '#f0b860', q: '#b87430', r: '#a83c5c' }, [
      '......cccc....',
      '.....ccwkc....',
      't....ccwkcoo..',
      'tt...ccccco...',
      '.ttcccwww.....',
      '..ddccwww.....',
      '.prrdcwwrrp...',
      '.pppprrrppp...',
      '.qpqqrrrqpq...',
      '..qqqrrrqq....',
    ], [
      '....o..o......',
      '....oo.oo.....',
    ], [
      '.....oo.......',
      '.....ooo......',
    ]),
  },

  'math-parts-07': { // REMAINDEER: the one left over
    draw(p, happy) {
      const c = ['#d8a878', '#94603c', '#fff0d8'], ice = ['#c4f0ff', '#78b8e0'], s = ['#3fae5a', '#1f7040', '#a0ec90'], up = happy ? -2 : 0;
      over(p, (q) => pair(q, (r) => { tube(r, [[17, 13 + up], [12, 10 + up], [8, 3.5 + up / 2]], ice[0], 1.5, 0.8); tube(r, [[13, 11 + up], [7, 11 + up], [4, 8 + up]], ice[0], 1.2, 0.8); tube(r, [[11, 8 + up], [14, 6 + up], [15, 3.6 + up / 2]], ice[0], 1, 0.8); }, { [ice[0]]: ice[1] }));
      over(p, (q) => { ball(q, MID, 38 + up, 10, 7, c); q.ellipse(MID, 40 + up, 5.5, 5, c[2]); });
      for (const x of [15, 28]) over(p, (q) => q.rect(x, 39 + up, 5, 6 - (happy ? 1 : 0), x > 20 ? c[1] : c[0]).rect(x, 43 + (happy ? -1 : 0), 5, 2, '#50301c'));
      over(p, (q) => pair(q, (r) => r.ellipse(10.5, 20 + up, 4.6, 2.6, c[0]).ellipse(10.5, 20 + up, 2.6, 1.2, PINK), { [c[0]]: c[1] }));
      over(p, (q) => { ball(q, MID, 22 + up, 11, 10, c); q.ellipse(MID, 28 + up, 7, 4.4, c[2]); });
      over(p, (q) => { q.rect(14, 31 + up, 20, 4, s[0]).rect(14, 34 + up, 20, 1, s[1]); for (const x of [16, 22, 28]) q.rect(x, 31 + up, 2, 3, s[2]); q.poly(happy ? [[32, 31 + up], [43, 26], [44, 31], [33, 36 + up]] : [[30, 34], [35, 34], [36, 43], [31, 43]], s[0]); if (happy) q.line(38, 28, 39, 32, s[2], 2); else q.rect(31, 38, 5, 2, s[2]); });
      outlines(p);
      eyes(p, [18, 29], 21 + up, happy);
      cheeks(p, [14, 33], 25 + up);
      p.ellipse(MID, 26 + up, 2.4, 1.8, '#5c3828').set(23, 25 + up, '#c89878');
      if (happy) p.rect(21, 29 + up, 6, 2, TONGUE).rect(20, 28 + up, 8, 1, K); else p.path([[21, 29], [23, 30], [24, 30], [26, 29]], K);
      for (const [x, y] of happy ? [[4, 34], [4, 20], [43, 20], [42, 40]] : [[5, 32], [42, 29], [23, 5]]) spark(p, x, y, WH, 1);
    },
    walk: little({ c: '#d8a878', d: '#94603c', l: '#fff0d8', i: '#c4f0ff', j: '#78b8e0', s: '#3fae5a', t: '#1f7040', b: '#6c4028' }, [
      '....i.i.j.j...',
      '.....ii.jj....',
      '......i.j.....',
      '.....ccccc....',
      '....dcckckc...',
      '......ckckcb..',
      '......cclll...',
      '..s.sssssss...',
      '.tsssccccc....',
      'l.ccccccc.....',
      '..dccclcc.....',
    ], [
      '..cd...cd.....',
      '..bb...bb.....',
    ], [
      '...cd.cd......',
      '...bb.bb......',
    ]),
  },

  'math-parts-08': { // BABUSHKAT: a nesting doll cat with a cat inside
    draw(p, happy) {
      const r1 = ['#f0584a', '#a82c3c', '#ff9a80'], face = ['#ffe8cc', '#e0b890'], b = ['#4a9cd8', '#285c98', '#94d0f8'];
      const cut = happy ? 36 : 30, cy = happy ? 12 : 19, ry = happy ? 9.6 : 12.5;
      if (happy) over(p, (q) => { pair(q, (t) => t.poly([[17, 29], [16, 21], [22, 26]], b[0]), { [b[0]]: b[1] }); ball(q, MID, 32, 8, 7.5, b); q.ellipse(MID, 32, 6, 5, face[0]); });
      over(p, (q) => { // the bottom half
        const t = blank();
        ball(t, MID, 34, 15.5, 11.6, r1).each((x, y, c) => { if (c && y >= cut) q.set(x, y, c); });
        q.rect(8, cut, 32, 2, '#ffd05a');
        for (let i = -2; i <= 2; i++) { const x = MID + i * 5.4, y = 41 - Math.abs(i) * 0.8; q.ellipse(x, y, 1.8, 1.8, '#ffd05a').ellipse(x, y, 0.8, 0.8, '#fff6d8'); }
      });
      over(p, (q) => { // and the top half, with the ears
        const t = blank();
        pair(t, (u) => u.poly([[11, cy - 2], [10, happy ? 2 : 4], [20, cy - ry + 1]], r1[0]).poly([[13, cy - 5], [12.5, happy ? 4 : 8], [17, cy - ry + 2]], '#ffd05a'), { [r1[0]]: r1[1] });
        ball(t, MID, cy, 13.6, ry, r1);
        t.ellipse(MID, cy + 1.5, 9.6, ry * 0.64, face[0]).poly([[14, cy - 1], [23.5, cy - ry * 0.6], [33, cy - 1], [23.5, cy - ry * 0.4]], face[1]);
        t.each((x, y, c) => { if (c && y < (happy ? 21 : 30)) q.set(x, y, c); });
        if (happy) q.rect(12, 20, 24, 1, '#ffd05a');
      });
      outlines(p);
      const v = happy ? -7 : 0;
      eyes(p, [19, 28], 20 + v, happy);
      cheeks(p, [16, 31], 24 + v, '#ff8a7a');
      p.rect(23, 22 + v, 2, 1, '#e8485a');
      mouth(p, MID, 24 + v, false);
      for (const x of [12, 32]) p.rect(x, 22 + v, 3, 1, '#c89878');
      if (happy) { p.rect(20, 30, 2, 3, K).rect(26, 30, 2, 3, K).set(20, 30, WH).set(26, 30, WH).rect(23, 33, 2, 1, '#e8485a').rect(17, 33, 2, 1, PINK).rect(29, 33, 2, 1, PINK); for (const [x, y] of [[5, 28], [42, 28]]) star(p, x, y, 3, '#ffe14a'); }
    },
    walk: little({ r: '#f0584a', d: '#a82c3c', f: '#ffe8cc', y: '#ffd05a' }, [
      '..r.....r..',
      '..rr...rr..',
      '..rrrrrrr..',
      '.rrffffffr.',
      '.rffkffkfr.',
      '.rffkffkfr.',
      '.rrffffffd.',
      '.yyyyyyyyy.',
      '.rrryryrdd.',
      '.rrrryrrdd.',
      '..rrrrrdd..',
    ], [
      '..dd..dd...',
      '..dd.......',
    ], [
      '...dd.dd...',
      '......dd...',
    ]),
  },

  'math-parts-09': { // GLASSOWARY: a cassowary made of stained glass
    draw(p, happy) {
      const lead = '#2c2438', gem = ['#ff5a72', '#ffb03c', '#ffe86a', '#5fd890', '#5fc0f8', '#8a78f8', '#e078e8'], lift = happy ? -2 : 0;
      p.rect(17, 40, 3, 5, '#5c6494').rect(27, 40, 3, 5, '#5c6494').rect(13, 45, 8, 1, '#5c6494').rect(26, 45, 8, 1, '#5c6494');
      const pane = (pts, col) => over(p, (q) => q.poly(pts, col), lead);
      // The body: a fan of glass panes, darker lead between them.
      const C = [23.5, 31];
      const ring = (r0, r1, n, shift, off) => { for (let i = 0; i < n; i++) { const a = ((i + off) / n) * Math.PI * 2, b = ((i + 1 + off) / n) * Math.PI * 2, at = (r, t) => [C[0] + Math.sin(t) * r * 1.22, C[1] - Math.cos(t) * r * 0.86]; pane([at(r0, a), at(r1, a), at(r1, (a + b) / 2), at(r1, b), at(r0, b)], gem[(i * 3 + shift) % 7]); } };
      ring(9, happy ? 15.4 : 14, 12, 0, 0); ring(4, 9, 8, 3, 0.5); ring(0, 4, 4, 5, 0);
      // The neck and the head, with the tall crest a cassowary wears.
      for (const [y, h, col, w] of [[24, 6, gem[4], 4], [20, 5, gem[5], 4]]) pane([[MID - w, y + lift], [MID + w, y + lift], [MID + w + 0.6, y + h], [MID - w - 0.6, y + h]], col);
      pane([[19, 9 + lift], [20, 5 + lift], [24, 4 + lift], [24, 9 + lift]], gem[1]); pane([[24, 9 + lift], [24, 4 + lift], [28, 6 + lift], [29, 9 + lift]], gem[2]);
      over(p, (q) => { q.ellipse(MID, 15 + lift, 9.5, 7.4, '#5fc0f8').shade('#5fc0f8', '#8a78f8', (x) => x > 28).shade('#5fc0f8', '#94dcff', (x, y) => x < 20 && y < 14 + lift); }, lead);
      p.line(24, 8 + lift, 24, 12 + lift, lead);
      pane([[21, 23 + lift], [26, 23 + lift], [24, 28 + lift]], gem[0]);
      p.each((x, y, c) => { if (gem.includes(c) && (x * 2 + y) % 13 === 0 && y > 20) p.set(x, y, WH); });
      outlines(p);
      if (!happy) for (const x of [19, 28]) p.ellipse(x, 14, 2.4, 3, WH);
      eyes(p, [19, 28], 14 + lift, happy);
      cheeks(p, [16, 31], 18 + lift);
      p.poly([[21, 16 + lift], [27, 16 + lift], [24, 21 + lift]], '#ffd84a').rect(22, 18 + lift, 4, 1, '#c8841c');
      for (const [x, y, k] of happy ? [[5, 10, 0], [42, 10, 4], [7, 17, 2], [40, 17, 6], [12, 5, 3], [35, 5, 5]] : [[8, 12, 2], [39, 12, 4]]) spark(p, x, y, gem[k], happy ? 1 : 1);
    },
    walk: little({ r: '#ff5a72', o: '#ffb03c', y: '#ffe86a', g: '#5fd890', b: '#5fc0f8', v: '#8a78f8', m: '#e078e8', n: '#5c6494' }, [
      '.......oy.....',
      '......bbbb....',
      '......bbkb....',
      '......bbkbyy..',
      '......vbbb....',
      '..ryg..vv.....',
      '.rrygbbvv.....',
      'mokygkbr......',
      'moorkvbr......',
      '.mgyrvv.......',
      '..gykv........',
    ], [
      '...n.n........',
      '...nnnn.......',
    ], [
      '....n.........',
      '....nn........',
    ]),
  },

  'math-parts-10': { // WHOLEPHANT: all the parts, put together
    draw(p, happy) {
      const c = [['#b8a4f4', '#7c64c4'], ['#ffc490', '#d08850'], ['#94d4f4', '#4c98c8'], ['#a4e4b8', '#5cac80']], seam = '#4c3c74', gold = '#ffe14a', flap = happy ? -3 : 0;
      const whole = (q) => {
        over(q, (t) => pair(t, (r) => r.poly([[15, 14], [7, 9 + flap], [2, 14 + flap], [2, 25 + flap], [7, 31 + flap], [15, 27]], '#a').poly([[13, 16], [7, 13 + flap], [5, 16 + flap], [5, 24 + flap], [8, 27 + flap], [13, 24]], PINK)));
        over(q, (t) => { t.ellipse(MID, 36, 13, 9, '#a').rect(11, 36, 8, 9, '#a').rect(29, 36, 8, 9, '#a').rect(20, 43, 8, 3, null); });
        over(q, (t) => t.ellipse(MID, 19, 12.5, 11.5, '#a'));
      };
      const base = blank(); whole(base);
      // Every quarter of the plan gets its own stone, so he is a jigsaw of himself.
      base.each((x, y, k) => {
        if (!k) return;
        const knob = (d) => (Math.abs(d - 4) < 2 ? 2 : 0), i = Math.floor((x + knob(((y % 12) + 12) % 12)) / 12), j = Math.floor((y + knob(((x % 12) + 12) % 12)) / 12);
        const i2 = Math.floor((x + 1 + knob((((y) % 12) + 12) % 12)) / 12), j2 = Math.floor((y + 1 + knob((((x) % 12) + 12) % 12)) / 12);
        if (k !== '#a') { p.set(x, y, k); return; }
        const pal = c[(((i + j * 2) % 4) + 4) % 4];
        p.set(x, y, i !== i2 || j !== j2 ? (happy ? gold : seam) : (x > 33 || y > 41) ? pal[1] : pal[0]);
      });
      over(p, (q) => pair(q, (r) => tube(r, [[17, 27], [14, 32], [10, 33]], '#fff4d8', 1.8, 0.9)));
      over(p, (q) => { if (happy) tube(q, [[MID, 23], [24, 31], [31, 33], [34, 28]], c[0][0], 3.4, 2.2); else tube(q, [[MID, 23], [MID, 33], [21, 38], [17, 38]], c[0][0], 3.4, 2.2); for (const y of [27, 30]) q.rect(21, y, 6, 1, c[0][1]); });
      for (const x of [12, 15, 31, 34]) p.rect(x, 43, 2, 2, '#fff4d8');
      over(p, (q) => { q.poly([[17, 9], [17, 4], [20, 6], [23.5, 2], [27, 6], [30, 4], [30, 9]], gold).rect(17, 8, 14, 2, '#d89c2c'); q.rect(23, 5, 2, 2, '#ff5a72'); });
      outlines(p);
      eyes(p, [17, 30], 18, happy);
      cheeks(p, [14, 33], 22);
      if (happy) { for (const [x, y] of [[40, 34], [43, 38]]) p.path([[x, y], [x - 1, y + 2], [x + 1, y + 2], [x, y + 4]], gold); heart(p, 36, 24, '#ff6f9f'); }
    },
    walk: little({ a: '#b8a4f4', b: '#a4e4b8', c: '#ffc490', e: '#94d4f4', y: '#ffe14a', w: '#fff4d8' }, [
      '......yyy.....',
      '.....eeeec....',
      '...bbeeeccc...',
      '..bbbbekcckc..',
      '..bbbbekcckc..',
      '.abbbbeeccca..',
      'aaabbeeaaaaa..',
      'aacccceeawwa..',
      'baacccee..aa..',
      '.eeeaaac.aa...',
      '.eeeaaac......',
    ], [
      '.eeb..ccb.....',
      '.www..www.....',
    ], [
      '..eebccb......',
      '..wwwwww......',
    ]),
  },
};
