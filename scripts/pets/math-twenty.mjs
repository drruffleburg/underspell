// The pets of the Tower of Twenty: twins, doubles and things that add up. The
// numbers are right on purpose, because someone will count them: ABACUB has twenty
// beads and TWENTACLES has twenty arms. How to draw a pet is in pets/README.md.
import { ball, bolt, cheeks, eyes, heart, K, leaf, little, MID, mouth, outlines, over, pair, PINK, spark, TONGUE, tube, WH } from './draw.mjs';

/** A smaller face, for pets with more than one. */
const face = (p, x, y, happy, color = K) => {
  for (const e of [x - 4, x + 4]) {
    if (happy) p.path([[e - 1, y + 1], [e, y], [e + 1, y + 1]], color);
    else p.rect(e - 1, y - 1, 2, 4, color).set(e - 1, y - 1, WH);
  }
  if (happy) p.rect(x - 1, y + 3, 3, 1, color).set(x, y + 4, TONGUE);
  else p.set(x - 1, y + 3, color).set(x + 1, y + 3, color).set(x, y + 4, color);
};

export default {
  'math-twenty-01': { // COPYCAT: a cat, and the copy that does what she does
    draw(p, happy) {
      const cat = (q, x, y, [main, dark, light], side) => {
        tube(q, [[x + side * 7, y + 17], [x + side * 11, y + 16], [x + side * 11.5, y + 9 - (happy ? 4 : 0)]], dark, 1.8, 1.2);
        ball(q, x, y + 14, 8, 7, [main, dark]);
        q.rect(x - 6, y + 18, 5, 3, main).rect(x + 2, y + 18, 5, 3, main);
        q.poly([[x - 11, y - 1], [x - 10, y - 13], [x - 2, y - 7]], main).poly([[x + 11, y - 1], [x + 11, y - 13], [x + 2, y - 7]], main);
        q.poly([[x - 9, y - 5], [x - 8, y - 10], [x - 5, y - 7]], PINK).poly([[x + 9, y - 5], [x + 9, y - 10], [x + 5, y - 7]], PINK);
        ball(q, x, y, 11, 9, [main, dark, light]);
      };
      const copy = ['#cdb8f4', '#a88cdc', '#efe4ff'], real = ['#7a52c8', '#4a2c86', '#a582ea'];
      cat(p, 31, 18, copy, 1);
      over(p, (q) => cat(q, 16, 24, real, -1));
      outlines(p);
      for (const [x, y, c] of [[31, 18, '#6b4bb0'], [16, 24, K]]) {
        eyes(p, [x - 5, x + 5], y - 1, happy, c);
        cheeks(p, [x - 8, x + 8], y + 3);
        mouth(p, x, y + 3, happy, c);
      }
      if (happy) { heart(p, 21, 3, '#ff9fc0'); spark(p, 4, 9, '#efe4ff', 2); }
    },
    walk: little({ v: '#7a52c8', d: '#4a2c86', c: '#cdb8f4', e: '#a88cdc', p: PINK }, [
      '..c...c.......',
      '..cc.cc.v...v.',
      '..cccccvv..vv.',
      '..ccecevvvvvv.',
      '..ccecevvvvvvv',
      'c.cccccvvvkvkv',
      'c..cccvvvvkvkv',
      '.ccccvvvvvvvvv',
      '..cccdvvvvvpv.',
      '...ccdvvvvvv..',
    ], [
      '..c.c.vd..vd..',
      '..c.c.vv..vv..',
    ], [
      '...cc..vdvd...',
      '...cc..vvvv...',
    ]),
  },

  'math-twenty-02': { // DRIPDROP: two drops of water who are best friends
    draw(p, happy) {
      const a = ['#4f9dff', '#2456b4', '#b8dcff'], b = ['#5fe0e0', '#2a9cae', '#d0fff8'];
      const drop = (q, x, y, r, top, c) => { q.poly([[x - r * 0.86, y - r * 0.5], [x - r * 0.3, top + 6], [x, top], [x + r * 0.35, top + 6], [x + r * 0.86, y - r * 0.5]], c[0]); ball(q, x, y, r, r, c); q.shade(c[0], c[1], (u, v) => v < y - r * 0.4 && u > x + r * 0.35); };
      const [ya, yb] = happy ? [27, 32] : [31, 32];
      if (!happy) p.ellipse(MID, 43, 20, 2.4, '#8fc4ff'); else p.ellipse(33, 43, 11, 2.4, '#8fc4ff').ellipse(12, 43, 6, 1.6, '#8fc4ff');
      tube(p, [[22, ya + 2], [24, 34], [27, yb + 2]], a[1], 1.6);
      drop(p, 14, ya, 11.5, ya - 27, a);
      over(p, (q) => drop(q, 34, yb, 10.5, yb - 22, b));
      outlines(p);
      eyes(p, [9, 18], ya, happy); mouth(p, 13.5, ya + 4, happy); cheeks(p, [6, 21], ya + 4);
      eyes(p, [30, 39], yb, happy); mouth(p, 34.5, yb + 4, happy); cheeks(p, [27, 42], yb + 4);
      if (happy) for (const [x, y] of [[28, 6], [40, 4], [3, 6], [44, 12]]) p.rect(x, y, 2, 3, '#8fc4ff').set(x, y - 1, '#8fc4ff');
    },
    walk: little({ a: '#4f9dff', d: '#2456b4', l: '#b8dcff', b: '#5fe0e0', e: '#2a9cae' }, [], [
      '...a..........',
      '...a..........',
      '..laa....b....',
      '.laaaa...b....',
      '.aaaaaa.bbb...',
      'aaaaaaabbbbb..',
      'aaakakabbbbbb.',
      'aaakakabbkbkb.',
      'aaaaaadbbkbkb.',
      'daaaaaaebbbbb.',
      '.daaaa..ebbb..',
    ], [
      '...a......b...',
      '..laa.....b...',
      '.laaaa...bbb..',
      '.aaaaaa.bbbbb.',
      'aaaaaaabbbbbbb',
      'aaakakabbbkbkb',
      'aaakakabbbkbkb',
      'aaaaaadebbbbbb',
      'daaaaaa.ebbbb.',
      '.daaaa........',
      '..............',
    ]),
  },

  'math-twenty-03': { // TWINSICLE: a double ice pop with two faces
    draw(p, happy) {
      const a = ['#8fe4ff', '#46a4cc', '#dffaff'], b = ['#ffa8c8', '#d8648f', '#ffe0ec'], wood = '#e8c48c', woodD = '#b98a50';
      const bar = (x, c) => {
        p.ellipse(x + 8, 11, 8.6, 8.6, c[0]).rect(x, 11, 17, 24, c[0]).rect(x + 1, 35, 15, 1, c[0]);
        p.shade(c[0], c[1], (u, v) => u >= x && u < x + 17 && (u > x + 13 || (u > x + 11 && (u + v) % 2 === 0) || v > 33));
        p.line(x + 3, 9, x + 3, 15, c[2], 2).rect(x + 3, 18, 2, 2, c[2]);
      };
      for (const x of [10, 32]) p.rect(x, 34, 6, 11, wood).rect(x + 4, 34, 2, 11, woodD).rect(x, 36, 6, 1, woodD);
      p.rect(21, 14, 6, 19, a[1]);
      bar(5, a); bar(26, b);
      p.rect(23, 14, 2, 19, '#e4f4ff');
      p.ellipse(8, 37, 1.6, 2, a[0]).ellipse(39, 37, 1.6, 2.4, b[0]);
      if (happy) { p.ellipse(42, 4, 4, 4, null); pair(p, (q) => tube(q, [[5, 26], [3, 22], [3, 17]], a[1], 1), { [a[1]]: b[1] }); }
      outlines(p);
      eyes(p, [9, 17], 22, happy); mouth(p, 13, 26, happy); cheeks(p, [7, 19], 26);
      eyes(p, [30, 38], 22, happy, '#6b1f3c'); mouth(p, 34, 26, happy, '#6b1f3c'); cheeks(p, [28, 40], 26, '#ff5a8a');
    },
    walk: little({ a: '#8fe4ff', d: '#46a4cc', l: '#dffaff', p: '#ffa8c8', q: '#d8648f', w: '#e8c48c' }, [
      '..aa...pp..',
      '.laaa.pppp.',
      '.laaadppppq',
      '.aaaadppppq',
      '.akakdpkpkq',
      '.akakdpkpkq',
      '.aaaadppppq',
      '.aaaadppppq',
      '.aaaadppppq',
      '.ddddd.qqqq',
    ], [
      '..ww....ww.',
      '..ww.......',
    ], [
      '..ww....ww.',
      '........ww.',
    ]),
  },

  'math-twenty-04': { // ABACUB: a bear cub with an abacus for a belly, two rows of ten beads
    draw(p, happy) {
      const fur = ['#ffd45a', '#cf8f24', '#fff0b0'], wood = '#a8642c', woodD = '#74401c', dark = '#3a2418';
      pair(p, (q) => { q.ellipse(11, 7, 5, 5, fur[0]).ellipse(11.5, 7.5, 2.6, 2.6, '#c8742c'); q.ellipse(13, 44, 5, 2.4, fur[0]).rect(9, 45, 9, 1, fur[1]); }, { [fur[0]]: fur[1] });
      p.rect(5, 26, 38, 18, wood).rect(5, 42, 38, 2, woodD).rect(41, 26, 2, 18, woodD).rect(7, 28, 34, 13, dark);
      over(p, (q) => ball(q, MID, 15.5, 14.5, 11.5, fur), fur[1]);
      p.ellipse(MID, 20, 6, 4, '#fff0c8');
      outlines(p);
      for (const [row, y, slid] of [[0, 30, 6], [1, 36, 4]]) {
        p.rect(7, y + 1, 34, 1, '#8a8a9c');
        const left = happy ? 10 - slid : slid;
        for (let i = 0; i < 10; i++) { const x = 8 + i * 3 + (i >= left ? 3 : 0), c = i < 5 ? ['#ff5a6e', '#b8283f'] : row ? ['#5fe08a', '#2a9c58'] : ['#5fb4ff', '#2a6cc0']; p.rect(x, y, 2, 4, c[0]).set(x + 1, y + 3, c[1]).set(x, y, WH); }
      }
      pair(p, (q) => q.rect(2, 31, 5, 6, K).ellipse(5, 33.5, 2.6, 3, fur[0]));
      eyes(p, [16, 31], 14, happy);
      cheeks(p, [12, 35], 19);
      p.rect(22, 17, 4, 2, K);
      mouth(p, MID, 20, happy);
    },
    walk: little({ y: '#ffd45a', d: '#cf8f24', c: '#fff0c8', w: '#a8642c', r: '#ff5a6e', b: '#5fb4ff', n: '#3a2418' }, [
      '...yy...yy..',
      '...yyyyyyy..',
      '..yyyyyyyyy.',
      '..yyyykyyky.',
      '..yyyykyyky.',
      '..yyyyyyckk.',
      '..dyyyyycc..',
      '.wwwwwwwwww.',
      '.wrnrrbnbbw.',
      '.wnrrrbbbnw.',
      '.wwwwwwwwww.',
    ], [
      '..yy....yy..',
      '..yy........',
    ], [
      '..yy....yy..',
      '........yy..',
    ]),
  },

  'math-twenty-05': { // TWOCERATOPS: like the dinosaur with three horns, but with two
    draw(p, happy) {
      const g = ['#7fc85a', '#3f8a3c', '#c0f08a'], frill = ['#d8b48a', '#a07a54', '#f4dcb8'], horn = '#fff4dc', hornD = '#cdb48c';
      for (let i = 0; i <= 8; i++) { const a = Math.PI * (1.12 - (i / 8) * 1.24); p.ellipse(MID + Math.cos(a) * 18.5, 21 - Math.sin(a) * 14.5, 3, 3, i > 5 ? frill[1] : frill[2]); }
      ball(p, MID, 21, 18.5, 15, frill);
      for (const [x, y] of [[10, 16], [17, 9], [30, 9], [37, 16]]) p.ellipse(x, y, 2.4, 2.4, '#e07a3c');
      ball(p, MID, 39, 11, 6, g);
      pair(p, (q) => q.ellipse(16, 43, 5, 2.6, g[0]).rect(12, 45, 9, 1, '#f4dcb8'), { [g[0]]: g[1] });
      over(p, (q) => { ball(q, MID, 26, 13, 9.5, g); q.ellipse(MID, 33, 8.5, 5, g[0]).shade(g[0], g[1], (x, y) => y > 35 || (x > 28 && y > 31)); }, g[1]);
      p.poly([[19, 34], [29, 34], [24, 40]], '#f0dca8').poly([[24, 34], [29, 34], [24, 40]], '#c8a870');
      over(p, (q) => pair(q, (r) => { tube(r, [[14, 20], [11, 13], [happy ? 9 : 12, 5]], horn, 2.7, 0.7); r.shade(horn, hornD, (x, y) => (y === 17 || y === 13)); }));
      outlines(p);
      eyes(p, [15, 32], 26, happy);
      cheeks(p, [12, 35], 30);
      p.rect(20, 28, 7, 3, '#ffd9b0').rect(22, 28, 3, 3, '#ffb98a').rect(18, 32, 2, 1, g[1]).rect(28, 32, 2, 1, g[1]);
      if (happy) { p.rect(20, 34, 8, 1, K).rect(21, 35, 6, 2, TONGUE); for (const [x, y] of [[4, 8], [43, 8], [4, 38]]) spark(p, x, y, '#c0f08a', 2); }
      else p.path([[18, 34], [20, 35], [27, 35], [29, 34]], '#2a5a2c');
    },
    walk: little({ g: '#7fc85a', d: '#3f8a3c', f: '#d8b48a', e: '#a07a54', h: '#fff4dc', o: '#e07a3c', b: '#f0dca8' }, [
      '.....ff...h...',
      '....ffff.hh...',
      '...ffofffh.h..',
      '...ffffgggh...',
      '...fofgggggg..',
      '.ggfffggkgkg..',
      'gggggfggkgkgg.',
      'ggggggfgggggbb',
      'dgggggggggggbb',
      '.dgggggdddd.b.',
    ], [
      '.gd..gd.......',
      '.gg..gg.......',
    ], [
      '..gdgd........',
      '..gggg........',
    ]),
  },

  'math-twenty-06': { // DALMINO: a spotted dog who is also a domino, five and five
    draw(p, happy) {
      const w = ['#fbf4e6', '#c9b89c', WH], ink = '#33293f', inkL = '#584a6c', red = '#e8485a', wag = happy ? -5 : 0;
      tube(p, [[35, 41], [41, 39], [43, 31 + wag]], w[1], 1.8, 1.2);
      p.rect(9, 27, 30, 15, w[0]).rect(10, 26, 28, 18, w[0]).shade(w[0], w[1], (x, y) => x > 36 || y > 41);
      p.rect(12, 43, 8, 3, w[0]).rect(28, 43, 8, 3, w[1]);
      over(p, (q) => {
        ball(q, MID, 15.5, 13, 11, w);
        pair(q, (r) => over(r, (s) => s.poly(happy ? [[14, 6], [9, 3], [3, 8], [3, 14], [8, 16], [12, 13]] : [[14, 6], [9, 5], [5, 11], [5, 21], [8, 24], [11, 20], [12, 13]], ink), inkL));
        q.rect(13, 25, 21, 3, red);
      });
      p.ellipse(MID, 28, 2, 2, '#ffd84a');
      outlines(p);
      p.rect(23, 30, 2, 13, ink);
      for (const x of [12, 26]) for (const [u, v] of [[1, 31], [7, 31], [4, 35], [1, 39], [7, 39]]) p.rect(x + u - 1, v - 1, 3, 3, ink).set(x + u - 1, v - 1, inkL);
      eyes(p, [17, 30], 14, happy);
      cheeks(p, [14, 33], 19);
      p.rect(21, 17, 6, 2, K).rect(22, 19, 4, 1, K).set(22, 17, '#8a7a9c');
      mouth(p, MID, 21, happy);
    },
    walk: little({ w: '#fbf4e6', d: '#c9b89c', n: '#33293f', r: '#e8485a' }, [
      '......wwwww...',
      '.....nnwwwww..',
      '.....nnwkwkw..',
      'w....nnwkwkww.',
      '.w...nnwwwwkk.',
      '.w....rrrrr...',
      '.wwwwwwwwww...',
      '.wnwnwdnwnw...',
      '.wwnwwdwnww...',
      '.wnwnwdnwnw...',
    ], [
      '.wd.....wd....',
      '.ww.....ww....',
    ], [
      '..wd...wd.....',
      '..ww...ww.....',
    ]),
  },

  'math-twenty-07': { // TWOCAN: one toucan with two heads and two very big beaks
    draw(p, happy) {
      const ink = ['#1f5a48', '#103830', '#3f8a6a'], up = happy ? -7 : 0, bill = [['#ff8a3c', '#c2401c', '#ffd84a'], ['#7fd04a', '#2f8a44', '#e2f7a8']];
      p.rect(4, 42, 40, 3, '#8a5a34').rect(4, 44, 40, 1, '#5e3a20');
      leaf(p, 9, 42, 3, 36, 2.6, ['#6fcf5a', '#2f8a44']); leaf(p, 39, 42, 44, 36, 2.6, ['#6fcf5a', '#2f8a44']);
      pair(p, (q) => q.poly([[14, 27], [7, 31 + up], [6, 37 + up * 1.6], [13, 38 + up * 0.3], [17, 36]], ink[1]));
      ball(p, MID, 32, 10.5, 10.5, ink);
      p.ellipse(MID, 32, 6, 7.5, '#ffe27a').ellipse(MID, 36, 5, 4, '#ff8a3c');
      p.rect(18, 41, 4, 2, '#5fb4ff').rect(26, 41, 4, 2, '#5fb4ff');
      for (const side of [1, 0]) over(p, (q) => {
        const m = side ? (x) => 47 - x : (x) => x, [main, dark, tip] = bill[side];
        q.ellipse(m(17.5), 16, 7.5, 8, ink[0]).ellipse(m(18), 23, 5, 5, ink[0]);
        q.ellipse(m(16), 16, 4.6, 5, '#ffe27a');
        const open = happy ? 2 : 0;
        q.poly([[14, 9], [8, 8], [3, 12], [2, 19 - open], [4, 21 - open], [7, 17 - open], [14, 16 - open]].map(([x, y]) => [m(x), y]), main);
        q.poly([[14, 16 + open], [7, 17 + open], [6, 20 + open], [14, 21 + open]].map(([x, y]) => [m(x), y]), dark);
        q.shade(main, tip, (x, y) => m(x) < 5 || (y < 10 && m(x) < 12));
      });
      outlines(p);
      eyes(p, [17, 30], 15, happy);
      if (happy) { heart(p, 21, 2, '#ff5a72'); }
    },
    walk: little({ g: '#1f5a48', d: '#103830', y: '#ffe27a', o: '#ff8a3c', r: '#c2401c', l: '#7fd04a', m: '#2f8a44', b: '#5fb4ff' }, [
      '...gg.gg......',
      '.oogggyygllll.',
      'oooykgykgllllm',
      'oooykgykgll.lm',
      'o.ooyggygmm..m',
      '....gggg......',
      '...gggggg.....',
      '..dggyyyg.....',
      '..dggyyyg.....',
      '.dddgoogg.....',
      '.d..ggg.......',
    ], [
      '....b..b......',
      '....bb.bb.....',
    ], [
      '.....bb.......',
      '.....bbbb.....',
    ]),
  },

  'math-twenty-08': { // BATTERAM: a ram whose horns are the two ends of a battery
    draw(p, happy) {
      const wool = ['#6a72a8', '#3c3f70', '#a4aed8'], skin = ['#4a3a6c', '#2c2048', '#6c5896'], gold = ['#ffe14a', '#d8902c'], blue = ['#8fd0ff', '#3f78c8'];
      for (const [x, y, r] of [[12, 38, 5], [35, 38, 5], [18, 41, 5], [29, 41, 5], [17, 34, 6], [30, 34, 6], [23.5, 38, 8]]) ball(p, x, y, r, r - 0.5, wool);
      pair(p, (q) => q.rect(15, 43, 5, 3, skin[0]), { [skin[0]]: skin[1] });
      for (const [x, y, r] of [[17, 9, 5], [30, 9, 5], [23.5, 7, 6]]) ball(p, x, y, r, r - 0.5, wool);
      over(p, (q) => ball(q, MID, 21, 11, 13, skin));
      p.ellipse(MID, 30, 6, 4, skin[2]);
      for (const [x, c] of [[10, gold], [37, blue]]) over(p, (q) => {
        ball(q, x, 20, 8, 10, c);
        for (let a = 0; a < 9; a += 0.05) q.set(x + (x < 24 ? 1 : -1) * Math.cos(a) * (8.4 - a * 0.6), 20 - Math.sin(a) * (10.4 - a * 0.75), a < 1.2 ? c[0] : '#2c2048');
        for (const [u, v] of [[-7, 4], [-6, -6], [0, 9]]) q.rect(x + (x < 24 ? u : -u), 20 + v, 2, 1, c[1]);
        q.ellipse(x, 20, 2.9, 3.4, WH);
      });
      outlines(p);
      p.rect(8, 20, 5, 1, '#c2501c').rect(10, 18, 1, 5, '#c2501c').rect(35, 20, 5, 1, '#2456b4');
      if (happy) { p.path([[11, 7], [16, 3], [19, 7], [24, 2], [28, 7], [32, 3], [37, 7]], '#fff6a0'); for (const [x, y] of [[8, 5], [40, 5]]) spark(p, x, y, '#ffe14a', 1); }
      if (!happy) for (const x of [20, 27]) p.ellipse(x, 20, 2.5, 3.6, '#ffe14a');
      eyes(p, [20, 27], 20, happy, happy ? '#ffe14a' : K);
      p.rect(21, 28, 2, 1, K).rect(26, 28, 2, 1, K);
      mouth(p, MID, 30, happy);
      p.rect(18, 37, 12, 6, K).rect(30, 39, 1, 2, K).rect(19, 38, 10, 4, '#20283c');
      for (let i = 0; i < (happy ? 3 : 2); i++) p.rect(20 + i * 3, 39, 2, 2, happy ? '#6fdc7a' : '#ffe14a');
    },
    walk: little({ w: '#6a72a8', d: '#3c3f70', l: '#a4aed8', s: '#4a3a6c', t: '#6c5896', y: '#ffe14a', g: '#d8902c', b: '#8fd0ff' }, [
      '.......yyy....',
      '......ygggyss.',
      '.wwww.ygyygsss',
      'wlwwwwyggygsys',
      'wwwwwwwyyyssys',
      'dwwwwwwwwsssss',
      'dwwwwwwwwwstts',
      '.dwwwwwwwwsss.',
      '..dwwwwwww....',
    ], [
      '..ss....ss....',
      '..ss....ss....',
    ], [
      '...ss..ss.....',
      '...ss..ss.....',
    ]),
  },

  'math-twenty-09': { // HYDRANGIE: a hydra whose heads are flowers
    draw(p, happy) {
      const g = ['#5fb85a', '#2f7a44', '#b8ec8a'], sway = happy ? 1 : 0;
      const bloom = (q, x, y, r, [main, dark, light], skin) => {
        for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2 + 0.3; ball(q, x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.74, r * 0.42, r * 0.42, [i % 2 ? main : light, dark]); }
        q.ellipse(x, y + 0.5, r * 0.62, r * 0.58, skin);
      };
      tube(p, [[32, 41], [40, 42], [44, 37]], g[1], 2.6, 0.8);
      leaf(p, 14, 36, 4, 32 - sway * 2, 3.4, ['#8fdc6a', g[1]]); leaf(p, 33, 36, 43, 32 - sway * 2, 3.4, ['#6fc85a', g[1]]);
      for (const pts of [[[18, 36], [13, 32], [10, 25]], [[29, 36], [34, 32], [37, 25]]]) tube(p, pts, g[1], 2.6, 2);
      ball(p, MID, 38, 10, 7, g);
      p.ellipse(MID, 40, 6, 4.5, '#e2f7a8');
      pair(p, (q) => q.ellipse(16, 44, 4, 2, g[0]), { [g[0]]: g[1] });
      over(p, (q) => bloom(q, 11 - sway, 22, 8, ['#7f9cff', '#4456b8', '#b4c6ff'], '#eaf0ff'), '#2c2c6c');
      over(p, (q) => bloom(q, 36 + sway, 22, 8, ['#ff8fc8', '#b8488c', '#ffc4e4'], '#fff0f8'), '#5c1f4c');
      tube(p, [[23.5, 34], [23.5, 26]], g[0], 3);
      over(p, (q) => bloom(q, MID, 13 - (happy ? 1 : 0), 10.4, ['#b078f0', '#6a3cb0', '#dcb8ff'], '#f8f0ff'), '#351c60');
      outlines(p);
      eyes(p, [20, 27], 12 - (happy ? 1 : 0), happy); mouth(p, MID, 16 - (happy ? 1 : 0), happy);
      for (const x of [9 - sway, 38 + sway]) {
        for (const e of [x - 2, x + 2]) { if (happy) p.set(e, 21, K).set(e - 1, 22, K).set(e + 1, 22, K); else p.rect(e, 20, 1, 3, K); }
        p.rect(x - 1, 25, 3, 1, happy ? TONGUE : K);
      }
      if (happy) for (const [x, y] of [[5, 6], [41, 5], [44, 10]]) p.rect(x, y, 2, 2, '#ffc4e4');
    },
    walk: little({ g: '#5fb85a', d: '#2f7a44', b: '#7f9cff', p: '#ff8fc8', v: '#b078f0', l: '#dcb8ff', w: '#f8f0ff', c: '#e2f7a8' }, [
      '.....vlvv.....',
      '....lvvvvl....',
      '.bb.vwkwkv.pp.',
      'bbbbvwkwkvpppp',
      'bwkbvvwwlvpwkp',
      'bbbb.vlvv.pppp',
      '.bb...gg...pp.',
      '..d...gg...d..',
      '..dd.gggg.dd..',
      'd..dgggggdd...',
      '.ddggcccgg....',
    ], [
      '...gg...gg....',
      '...gg.........',
    ], [
      '...gg...gg....',
      '........gg....',
    ]),
  },

  'math-twenty-10': { // TWENTACLES: a storm kraken with twenty arms, ten up and ten down
    draw(p, happy) {
      const b = ['#3f7fe8', '#1f3f9c', '#8fc8ff'], tip = '#ffe14a', gold = ['#ffd84a', '#d8902c'], wave = happy ? 1 : 0;
      const up = [[[12, 30], [5, 31], [3, 27 - wave]], [[13, 27], [6, 25], [3, 20 - wave]], [[13, 24], [7, 18], [4, 13 - wave]], [[14, 21], [9, 12], [7, 7 - wave]], [[15, 18], [13, 9], [13, 3]]];
      for (const [i, arm] of up.entries()) over(p, (q) => pair(q, (r) => { tube(r, arm, i % 2 ? b[1] : b[0], 2, 1.2); const [x, y] = arm[2]; r.ellipse(x, y, 1.4, 1.4, tip); }));
      for (let i = 0; i < 10; i++) {
        const x = 4 + i * 4.33, mid = 16 + i * 1.66, low = (i + wave) % 2 ? 43 : 41;
        over(p, (q) => { tube(q, [[mid, 30], [x + (mid - x) * 0.25, 35], [x, low]], i % 2 ? b[1] : b[0], 1.8, 1.5); q.rect(Math.round(x) - 1, low + 1, 3, 1, tip); });
      }
      over(p, (q) => { ball(q, MID, 21, 12, 13, b); q.ellipse(MID, 29, 11, 5, b[0]).shade(b[0], b[1], (x, y) => y > 31 || (x > 31 && y > 24)); });
      over(p, (q) => q.poly([[17, 10], [15, 2], [20, 6], [23.5, 1], [28, 6], [33, 2], [31, 10]], gold[0]).shade(gold[0], gold[1], (x, y) => x > 28 || y > 8));
      p.rect(23, 6, 2, 2, '#ff5a72');
      outlines(p);
      bolt(p, 20, 12, 7, 8, '#ffe14a');
      if (happy) { bolt(p, 14, 24, 1, 1, tip); }
      for (const x of [17, 30]) if (!happy) p.ellipse(x, 23, 3.4, 4, WH);
      eyes(p, [17, 30], 23, happy, happy ? '#e8f4ff' : K);
      cheeks(p, [14, 33], 28);
      mouth(p, MID, 27, happy);
    },
    walk: little({ b: '#3f7fe8', d: '#1f3f9c', l: '#8fc8ff', y: '#ffe14a', g: '#d8902c', w: WH }, [
      '....y.y.y.....',
      'y...yyyyg...y.',
      'b..bbbbbbb..d.',
      'bb.blbbbbbb.d.',
      '.bbbbbwkwkbdd.',
      'y.bbbbwkwkbb.y',
      'bbbbbbbbbbbbdd',
      '..dbbbbbbbbd..',
      '.bdbdbdbdbdbd.',
    ], [
      'bdbdb.bdb.bdbd',
      'yyyyy.yyy.yyyy',
    ], [
      '.bdbdbd.bdbdb.',
      '.yyyyyy.yyyyy.',
    ]),
  },
};
