// The pets of the Tower of Ten. Each one has as many of something as its number: SOLO
// has one tooth, TWOASTER two slices, and so on to TENDRIL's ten flowers. Keep those
// counts right in both pictures. How to draw a pet is in pets/README.md.
import { ball, cheeks, eyes, flame, heart, K, leaf, little, MID, mouth, outlines, over, pair, PINK, spark, star, TONGUE, tube, WH } from './draw.mjs';

export default {
  'math-ten-01': { // SOLO: one rock with one tooth
    draw(p, happy) {
      const s = ['#c0a888', '#7a6450', '#f0e4d0'], up = happy ? -2 : 0;
      p.rect(14, 41, 7, 4, s[1]).rect(27, 41, 7, 4, s[1]);
      if (happy) over(p, (q) => pair(q, (r) => tube(r, [[8, 28], [4, 23], [4, 18]], s[0], 2, 2.6), { [s[0]]: s[1] }));
      else over(p, (q) => pair(q, (r) => tube(r, [[7, 30], [4, 34], [6, 37]], s[0], 2, 2.6), { [s[0]]: s[1] }));
      over(p, (q) => {
        ball(q, MID, 26 + up, 17, 16.5, s);
        q.poly([[9, 18 + up], [13, 9 + up], [21, 7 + up], [16, 14 + up]], s[2]).poly([[33, 40 + up], [40, 32 + up], [37, 41 + up]], s[1]);
        for (const [x, y, w] of [[33, 15, 3], [35, 17, 2], [11, 34, 3], [30, 38, 2]]) q.rect(x, y + up, w, 1, s[1]);
      });
      leaf(p, 24, 10 + up, 31, 4 + up, 2.6, ['#6fcf5a', '#2f8a44']);
      outlines(p);
      eyes(p, [17, 30], 24 + up, happy);
      cheeks(p, [13, 34], 28 + up);
      if (happy) p.rect(19, 28 + up, 10, 1, K).rect(20, 29 + up, 8, 3, TONGUE).rect(20, 32 + up, 8, 1, K).rect(19, 29 + up, 1, 3, K).rect(28, 29 + up, 1, 3, K).rect(22, 29 + up, 3, 2, WH);
      else p.path([[18, 28], [20, 30], [27, 30], [29, 28]], K).rect(22, 31, 3, 3, WH).rect(21, 31, 1, 3, K).rect(25, 31, 1, 3, K).rect(22, 34, 3, 1, K);
    },
    walk: little({ s: '#c0a888', d: '#7a6450', l: '#f0e4d0', g: '#6fcf5a', w: WH }, [
      '......gg...',
      '.....g.....',
      '...lsssss..',
      '..llssssss.',
      '.lsssssssss',
      '.ssssskssks',
      '.ssssskssks',
      '.dsssssssss',
      '.dsssskwkks',
      '.ddsssssss.',
      '..ddddsss..',
    ], [
      '..dd...dd..',
      '..dd.......',
    ], [
      '...dd.dd...',
      '......dd...',
    ]),
  },

  'math-ten-02': { // TWOASTER: two slices, always two
    draw(p, happy) {
      const m = ['#ff8a4a', '#c2481c', '#ffc49a'], bread = ['#ffe0a0', '#c8843c'], up = happy ? -4 : 1;
      for (const [x, c] of [[10, 0], [25, 1]]) over(p, (q) => { q.rect(x, 9 + up, 13, 18, bread[1]).ellipse(x + 3, 9 + up, 3.6, 3, bread[1]).ellipse(x + 9.5, 9 + up, 3.6, 3, bread[1]).rect(x + 2, 9 + up, 9, 16, bread[0]); if (c) q.shade(bread[0], '#f4cc84', () => true); q.ellipse(x + 6, 14 + up, 2, 1.6, '#ffc83c'); });
      p.rect(9, 42, 7, 3, '#4c3a44').rect(31, 42, 7, 3, '#4c3a44');
      over(p, (q) => q.rect(38, happy ? 24 : 31, 5, 4, '#4c3a44').rect(38, happy ? 24 : 31, 5, 1, '#8a7a88'));
      over(p, (q) => {
        q.rect(5, 20, 34, 22, m[0]).rect(4, 22, 36, 19, m[0]).rect(6, 19, 32, 24, m[0]);
        q.shade(m[0], m[1], (x, y) => x > 36 || y > 40 || (x > 34 && (x + y) % 2 === 0)).rect(7, 20, 28, 1, m[2]).rect(5, 22, 1, 14, m[2]).rect(7, 23, 2, 6, WH);
      });
      p.rect(8, 20, 28, 2, '#5c2c1c');
      if (happy) for (const [x, y] of [[8, 13], [23, 11], [38, 13]]) p.path([[x, y + 5], [x + 1, y + 3], [x, y + 1]], '#ffd0a0');
      outlines(p);
      eyes(p, [15, 29], 29, happy);
      cheeks(p, [11, 33], 34);
      mouth(p, 22, 33, happy);
      if (happy) for (const [x, y] of [[3, 8], [43, 9]]) spark(p, x, y, '#ffe14a', 2);
    },
    walk: little({ m: '#ff8a4a', d: '#c2481c', l: '#ffc49a', b: '#ffe0a0', c: '#c8843c', n: '#6c5464' }, [], [
      '..cccc.cccc..',
      '..cbbc.cbbc..',
      '..cbbc.cbbc..',
      '.lllllllllll.',
      'lmmmmmmmmmmmn',
      'lmmmmmkmmkmdn',
      'mmmmmmkmmkmd.',
      'mmmmmmmmmmmd.',
      'dmmmmmmkkmmd.',
      '.ddddddddddd.',
      '..nn.....nn..',
    ], [
      '..cccc.......',
      '..cbbc.cccc..',
      '..cbbc.cbbc..',
      '..cbbc.cbbc..',
      '.lllllllllll.',
      'lmmmmmmmmmmm.',
      'lmmmmmkmmkmdn',
      'mmmmmmkmmkmdn',
      'mmmmmmmmmmmd.',
      'dmmmmmmkkmmd.',
      '.ddddddddddd.',
      '....nn.nn....',
    ]),
  },

  'math-ten-03': { // TRIKITE: a kite with three bows on his tail
    draw(p, happy) {
      const c = ['#93a4d8', '#5b6cb0', '#ffe14a', '#f0b83c'], sway = happy ? 3 : 0;
      const tail = [[23, 36], [28 + sway, 39], [36, 37 - sway], [42, 42 - sway]];
      tube(p, [[23, 33], ...tail], '#e8ecff', 0.8);
      const bow = (x, y, a, b) => over(p, (q) => q.poly([[x, y], [x - 4, y - 3], [x - 4, y + 3]], a).poly([[x, y], [x + 4, y - 3], [x + 4, y + 3]], b).rect(x - 1, y - 1, 2, 2, WH));
      p.poly([[23.5, 2], [42, 19], [23.5, 37], [5, 19]], c[0]);
      p.each((x, y, col) => { if (col !== c[0]) return; const l = x < 24, t = y < 19; p.set(x, y, l === t ? (l ? c[0] : c[1]) : t ? c[2] : c[3]); });
      p.rect(23, 4, 1, 32, '#4a5688').rect(7, 18, 34, 1, '#4a5688');
      p.ellipse(MID, 20, 11, 8.6, '#e8ecff');
      bow(28 + sway, 40, '#ff5a72', '#c23f64'); bow(36, 38 - sway, '#5fe0a0', '#2f9c6c'); bow(41, 32 - sway, '#ff9a3c', '#c8641c');
      p.line(37, 37 - sway, 41, 33 - sway, '#e8ecff');
      outlines(p);
      eyes(p, [18, 29], 18, happy);
      cheeks(p, [15, 32], 22);
      mouth(p, MID, 22, happy);
      for (const [x, y, w] of happy ? [[3, 8, 7], [2, 31, 8], [38, 6, 7], [5, 36, 6]] : [[3, 31, 6], [39, 7, 5]]) p.rect(x, y, w, 1, '#cfe0ff').set(x + w, y - 1, '#cfe0ff');
    },
    walk: little({ a: '#93a4d8', b: '#5b6cb0', y: '#ffe14a', o: '#f0b83c', w: '#e8ecff', r: '#ff5a72', g: '#5fe0a0', n: '#ff9a3c' }, [], [
      '........a.....',
      '.......aay....',
      '......aaayy...',
      '.....awwwwwy..',
      '....aawkwkwyy.',
      '.....owkwkwb..',
      '......owwwb...',
      '..r...oobb....',
      '.rwr...ob.....',
      '...w.gww......',
      'n.w..w........',
      'nwn.g.........',
      '..............',
    ], [
      '..............',
      '........a.....',
      '.......aay....',
      '......aaayy...',
      '.....awwwwwy..',
      '....aawkwkwyy.',
      '.....owkwkwb..',
      '......owwwb...',
      'n.n...oobb....',
      '.w.w...ob.....',
      'r.r.wgww......',
      '.w..w.g.......',
      '..............',
    ]),
  },

  'math-ten-04': { // LUCKY FOUR: a clover with all four leaves
    draw(p, happy) {
      const g = ['#5fc85a', '#2f8a44', '#a8ec8a'], big = happy ? 1 : 0;
      tube(p, [[24, 32], [26, 39], [22, 44]], g[1], 1.6, 1.4);
      leaf(p, 25, 40, 35, 36, 2.6, [g[0], g[1]]);
      for (const [x, y, s, t] of [[13, 11, 1, 1], [34, 11, -1, 1], [13, 28, 1, -1], [34, 28, -1, -1]]) over(p, (q) => {
        const u = x - s * big, v = y - t * big * 0.6;
        ball(q, u - 3, v + 2 * t, 7, 6.4, g); ball(q, u + 3 * s + (s < 0 ? -1 : 0), v - 3 * t, 7, 6, g);
        q.poly([[u - 8 * s, v + 4 * t], [u + 8 * s, v - 6 * t], [23.5, 19.5]], g[0]);
        q.shade(g[0], g[1], (a, b) => (s < 0 && a > 40) || (t < 0 && b > 32) || ((a + b) % 2 === 0 && (a > 38 || b > 31)));
        q.path([[u - s * 3, v - t * 2], [23.5, 19.5]], g[2]);
      }, '#1c5c30');
      over(p, (q) => ball(q, MID, 20, 10.5, 9.5, ['#d0f4a8', '#98d070', '#f0ffd8']), '#1c5c30');
      outlines(p);
      eyes(p, [18, 29], 18, happy);
      cheeks(p, [16, 31], 22);
      mouth(p, MID, 22, happy);
      if (happy) for (const [x, y] of [[23, 3], [3, 20], [44, 20], [10, 40], [41, 42]]) spark(p, x, y, '#ffe14a', x === 10 || x === 41 ? 2 : 1);
    },
    walk: little({ g: '#5fc85a', d: '#2f8a44', l: '#a8ec8a', f: '#d0f4a8' }, [
      '..ggg.ggg...',
      '.glgggglgg..',
      '.gggggggggg.',
      '.ggffffffgg.',
      '..fffkffkf..',
      '..fffkffkf..',
      '.ggffffffgg.',
      '.gggggggggd.',
      '.glgggglgdd.',
      '..ggg.gdd...',
    ], [
      '.....dd.....',
      '....d.......',
      '...dd.......',
    ], [
      '.....d......',
      '......d.....',
      '......dd....',
    ]),
  },

  'math-ten-05': { // HIGH FIVE: a starfish with five arms
    draw(p, happy) {
      const c = ['#ff8a6a', '#cc4c48', '#ffc4a4'], base = happy ? 0.16 : 0;
      over(p, (q) => {
        for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i * Math.PI * 2) / 5 + base, r = happy && i === 1 ? 21 : 19; tube(q, [[MID, 25], [MID + Math.cos(a) * r * 0.55, 25 + Math.sin(a) * r * 0.55], [Math.min(42, MID + Math.cos(a) * r), 25 + Math.sin(a) * r]], c[0], 9, 3.4); }
        q.shade(c[0], c[1], (x, y) => x * 0.8 + y > 53 || (x * 0.8 + y > 49 && (x + y) % 2 === 0));
        ball(q, 19, 20, 7, 6, [c[0], c[0], c[2]]);
      });
      for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i * Math.PI * 2) / 5 + base; for (const r of [13, 17]) p.ellipse(MID + Math.cos(a) * r, 25 + Math.sin(a) * r, r > 15 ? 1 : 1.6, r > 15 ? 1 : 1.6, '#ffe0b0'); }
      outlines(p);
      eyes(p, [18, 29], 24, happy);
      cheeks(p, [15, 32], 28, '#ff4a6a');
      mouth(p, MID, 28, happy);
      if (happy) { star(p, 40, 5, 4, '#ffe14a'); for (const [x, y, u, v] of [[3, 10, 6, 13], [10, 5, 11, 9], [33, 3, 35, 5]]) p.line(x, y, u, v, '#ffe14a'); }
      else for (const [x, y] of [[6, 8], [41, 10]]) p.ring(x, y, 2, 2, '#a6e4ff', 1);
    },
    walk: little({ c: '#ff8a6a', d: '#cc4c48', l: '#ffc4a4', y: '#ffe0b0' }, [
      '.....cc.....',
      '.....yc.....',
      '....cccc....',
      'cc..cccc..cc',
      'cyccccccccyc',
      '.ccccckckcc.',
      '..lccckckc..',
      '...ccccccc..',
      '...cccccdd..',
    ], [
      '..ccycccyd..',
      '..cc...ccd..',
      '.cc.....dd..',
    ], [
      '..cycc.ccyd.',
      '...cc...cdd.',
      '...cc...dd..',
    ]),
  },

  'math-ten-06': { // SIXFLAKE: a snowflake with six points
    draw(p, happy) {
      const i = ['#c4f2ff', '#6fc0e4', WH], turn = happy ? Math.PI / 6 : 0;
      for (let k = 0; k < 6; k++) {
        const a = -Math.PI / 2 + (k * Math.PI) / 3 + turn, at = (r, s = 0) => [MID + Math.cos(a) * r - Math.sin(a) * s, 23.5 + Math.sin(a) * r + Math.cos(a) * s], c = k === 2 || k === 3 ? i[1] : i[0];
        p.line(...at(6), ...at(20), c, 3);
        for (const [r, w] of [[13, 5], [17, 4]]) p.line(...at(r), ...at(r + w * 0.8, w), c, 2).line(...at(r), ...at(r + w * 0.8, -w), c, 2);
        p.ellipse(...at(20), 2, 2, i[2]);
      }
      over(p, (q) => { q.poly(Array.from({ length: 6 }, (_, k) => [MID + Math.cos((k * Math.PI) / 3 + turn) * 12.5, 23.5 + Math.sin((k * Math.PI) / 3 + turn) * 12.5]), i[0]); q.shade(i[0], i[1], (x, y) => x + y > 58 || (x + y > 54 && (x + y) % 2 === 0)).shade(i[0], WH, (x, y) => x + y < 38); }, '#3f8cb4');
      outlines(p);
      eyes(p, [18, 29], 22, happy);
      cheeks(p, [16, 31], 26);
      mouth(p, MID, 26, happy);
      if (happy) for (const [x, y] of [[4, 4], [43, 4], [4, 43], [43, 43]]) spark(p, x, y, WH, 1);
    },
    walk: little({ i: '#c4f2ff', d: '#6fc0e4', w: WH }, [], [
      '......w.....',
      '..w.i.i.i.w.',
      '...i.iii.i..',
      '..i.wiiid.i.',
      '...wiiiiid..',
      '...iikiikd..',
      '...iikiikd..',
      '...iiiiidd..',
      '..i.iiidd.d.',
      '...i.iid.d..',
      '..w.i.d.d.w.',
      '......w.....',
      '............',
    ], [
      '............',
      '...w...w....',
      '..i.i.i.i...',
      '...iiiii....',
      '.i.wiiidd.d.',
      'w.wiikiikd.w',
      '.iiiikiikdd.',
      'w.iiiiiiid.w',
      '.i.iiiidd.d.',
      '...iiidd....',
      '..i.i.d.d...',
      '...w...w....',
      '............',
    ]),
  },

  'math-ten-07': { // PEACOLOR: a peacock with seven feathers, one of each color
    draw(p, happy) {
      const b = ['#4f8df0', '#2450a8', '#a8d0ff'], hue = ['#ff4a5a', '#ff9a3c', '#ffe14a', '#5fd068', '#5fc8f0', '#5a6af0', '#b06af0'], dark = ['#b02840', '#c0641c', '#c89c1c', '#2f8a44', '#2f8ab8', '#3438a4', '#743cac'], wide = happy ? 1.02 : 0.9;
      for (const i of [0, 6, 1, 5, 2, 4, 3]) over(p, (q) => {
        const a = Math.PI * (0.5 + wide * (0.5 - i / 6)), r = 19.5, x = MID + Math.cos(a) * r * 0.98, y = 27 - Math.sin(a) * (r + 1);
        tube(q, [[MID, 32], [(MID + x) / 2, (32 + y) / 2], [x, y]], hue[i], 2, 4);
        q.ellipse(x, y, 2.6, 2.6, dark[i]).ellipse(x, y, 1.2, 1.2, WH);
      });
      p.rect(18, 42, 3, 3, '#e0a03c').rect(27, 42, 3, 3, '#e0a03c').rect(15, 45, 7, 1, '#e0a03c').rect(26, 45, 7, 1, '#e0a03c');
      over(p, (q) => { ball(q, MID, 34, 10, 9.5, b); q.ellipse(MID, 37, 5.5, 5.5, b[2]); });
      over(p, (q) => pair(q, (r) => r.ellipse(14, happy ? 32 : 36, 2.6, 5, b[1])));
      p.rect(23, 9, 1, 6, b[1]).rect(19, 11, 1, 4, b[1]).rect(28, 11, 1, 4, b[1]);
      for (const [x, y] of [[23, 9], [19, 11], [28, 11]]) p.ellipse(x, y, 1.4, 1.4, '#ffe14a');
      over(p, (q) => ball(q, MID, 22, 9.5, 8.5, b));
      outlines(p);
      if (!happy) for (const x of [19, 28]) p.ellipse(x, 21, 2.4, 3, WH);
      eyes(p, [19, 28], 21, happy);
      cheeks(p, [16, 31], 25);
      p.poly([[21, 23], [27, 23], [24, happy ? 29 : 27]], '#ffc83c').rect(22, 25, 4, 1, '#c8741c');
      if (happy) for (const [x, y] of [[4, 40], [43, 40]]) spark(p, x, y, '#ffe14a', 2);
    },
    walk: little({ b: '#4f8df0', d: '#2450a8', l: '#a8d0ff', r: '#ff4a5a', o: '#ff9a3c', y: '#ffe14a', g: '#5fd068', c: '#5fc8f0', i: '#5a6af0', v: '#b06af0', f: '#e0a03c' }, [
      '..yy.gg...y...',
      '.oyyggcc.bb...',
      'oooyygcccbbb..',
      'oooyygccbbkb..',
      'rroyygcbbbkbff',
      'rrroygcbbbbbf.',
      'rrrroygibbb...',
      '.vvvrobbbb....',
      '..vvvdbbbb....',
      '...dddbblb....',
      '....dbbll.....',
    ], [
      '.....f..f.....',
      '.....ff.ff....',
    ], [
      '......ff......',
      '......ffff....',
    ]),
  },

  'math-ten-08': { // SPIDER PLANT: a houseplant with eight legs
    draw(p, happy) {
      const g = ['#6fcf5a', '#2f8a44', '#d8f8a8'], pot = ['#d8785a', '#944434', '#f4a888'], up = happy ? -4 : 0;
      const legs = [[[16, 24], [7, 12 + up], [2.5, 20 + up]], [[15, 26], [6, 21 + up], [3, 30 + up]], [[15, 28], [7, 29], [4, 38 + up]], [[17, 30], [11, 35], [8, 44]]];
      for (const leg of legs) over(p, (q) => pair(q, (r) => { tube(r, leg, g[0], 2.3, 0.9); tube(r, leg.map(([x, y]) => [x, y - 0.4]), g[2], 0.5); }, { [g[0]]: g[1], [g[2]]: '#a8dc7a' }), '#1c5c30');
      over(p, (q) => { q.poly([[14, 34], [33, 34], [31, 46], [16, 46]], pot[0]).shade(pot[0], pot[1], (x, y) => x > 28 || y > 44).rect(12, 32, 23, 4, pot[0]).rect(12, 32, 22, 1, pot[2]).rect(32, 33, 3, 3, pot[1]); for (const x of [17, 21, 25]) q.poly([[x, 41], [x + 2, 38], [x + 4, 41]], pot[2]); });
      for (const [x, y] of [[17, 7], [23.5, 4], [30, 7]]) leaf(p, 23.5, 15, x, y, 2.4, g);
      over(p, (q) => { ball(q, MID, 22, 11.5, 11, g); q.ellipse(MID, 13, 2, 2, '#fff8e0').ellipse(MID, 13, 1, 1, '#ffd84a'); });
      outlines(p);
      eyes(p, [18, 29], 21, happy);
      if (!happy) { p.rect(22, 18, 1, 2, K).rect(25, 18, 1, 2, K); }
      cheeks(p, [15, 32], 25);
      mouth(p, MID, 25, happy);
      if (happy) for (const [x, y] of [[23, 2], [43, 42], [4, 43]]) p.rect(x, y, 2, 2, '#8fd0ff');
    },
    walk: little({ g: '#6fcf5a', d: '#2f8a44', l: '#d8f8a8', p: '#d8785a', q: '#944434', w: '#f4a888' }, [
      '....l.g.l.....',
      '.....ggg......',
      '.gg.ggggg.gg..',
      'g..gggkgkg..g.',
      'g.dgggkgkgd.g.',
      '.d.gggggggd.g.',
      'd.d.dggggd.d..',
      'd.wwwwwwwww.d.',
      '...pppppqq....',
      '...pwpwpqq....',
    ], [
      '..dppppqq.d...',
      '.d..d..d...d..',
    ], [
      '.d.ppppqqd....',
      'd...d.d...d...',
    ]),
  },

  'math-ten-09': { // NINELIVES: a cat with nine hearts
    draw(p, happy) {
      const c = ['#7a68c8', '#463484', '#b0a0f0'], pink = '#ff6f9f', up = happy ? -1 : 0;
      over(p, (q) => { tube(q, [[30, 40], [38, 41], [40, 35], [36, 31]], c[1], 2.4, 1.8); });
      over(p, (q) => { ball(q, MID, 38, 9.5, 7.5, c); q.ellipse(MID, 39, 5, 5, c[2]); });
      over(p, (q) => pair(q, (r) => r.ellipse(19, 44, 4, 2, c[0]), { [c[0]]: c[1] }));
      over(p, (q) => {
        pair(q, (r) => r.poly([[13, 24], [12, 11], [20, 17]], c[0]).poly([[14, 20], [14, 15], [17, 18]], PINK), { [c[0]]: c[1] });
        ball(q, MID, 25, 12, 9.5, c);
        q.ellipse(MID, 29, 5, 3, '#e4dcff');
      });
      for (let i = 0; i < 9; i++) { const a = Math.PI * (1.17 - (i / 8) * 1.34), x = 21 + Math.cos(a) * 18.4, y = 24 - Math.sin(a) * 20 + (happy ? (i % 2) * 2 - 1 : 0) * (i > 0 && i < 8 ? 1 : 0); const q = [Math.round(x), Math.max(2, Math.round(y))]; heart(p, ...q, i % 2 ? '#ff9fc0' : pink); p.set(q[0] + 1, q[1] + 1, WH); }
      outlines(p);
      if (!happy) for (const x of [18, 29]) p.ellipse(x, 24, 2.6, 3.2, '#ffe9a0');
      eyes(p, [18, 29], 24, happy, happy ? '#f0e8ff' : K);
      cheeks(p, [15, 32], 28, '#ff9fd0');
      p.rect(22, 27, 4, 1, pink).rect(23, 28, 2, 1, pink);
      mouth(p, MID, 29, happy);
    },
    walk: little({ c: '#7a68c8', d: '#463484', l: '#b0a0f0', p: '#ff6f9f', y: '#ffe9a0' }, [
      '.p.p.....p.p..',
      '..p.......p...',
      '.....c...c....',
      '.p.p.cc.cc....',
      '..p..cccccc...',
      '.....ccykyk...',
      'c....ccykyk...',
      'cc...cccccp...',
      '.c.cccccc.....',
      '.ccccclcc.....',
      '..dcccclc.....',
    ], [
      '..cd...cd.....',
    ], [
      '...cd.cd......',
    ]),
  },

  'math-ten-10': { // TENDRIL: a dragon made of vines, with ten fire flowers
    draw(p, happy) {
      const g = ['#5fb85a', '#2c7440', '#b0ec8a'], vine = '#3f9850', lift = happy ? -4 : 0;
      const flower = (x, y, k = 3) => over(p, (q) => { for (let i = 0; i < 5; i++) q.ellipse(x + Math.cos(i * 1.257 - 1.57) * k * 0.72, y + Math.sin(i * 1.257 - 1.57) * k * 0.72, k * 0.56, k * 0.56, i > 0 && i < 3 ? '#ff5a2c' : '#ff8a3c'); q.ellipse(x, y, k * 0.42, k * 0.42, '#fff1a0'); }, '#8a2414');
      over(p, (q) => pair(q, (r) => {
        for (const pts of [[[15, 33], [9, 20 + lift], [6, 10 + lift]], [[15, 34], [7, 25 + lift], [3, 20 + lift]], [[15, 35], [8, 32 + lift], [4, 31 + lift]]]) tube(r, pts, vine, 1.6, 1);
        r.poly([[15, 32], [10, 21 + lift], [6, 11 + lift], [6, 18 + lift], [4, 21 + lift], [7, 25 + lift], [5, 31 + lift], [15, 37]], g[0]);
        for (const pts of [[[15, 33], [9, 21 + lift], [6, 11 + lift]], [[15, 34], [9, 26 + lift], [4, 21 + lift]], [[15, 35], [9, 32 + lift], [5, 31 + lift]]]) tube(r, pts, g[1], 0.7);
      }, { [g[0]]: '#4a9c50' }));
      over(p, (q) => { tube(q, [[30, 41], [38, 43], [43, 39]], g[1], 3, 1.4); });
      over(p, (q) => { ball(q, MID, 37, 10.5, 9, g); q.ellipse(MID, 39, 6, 6, '#ffd890'); for (const y of [36, 39, 42]) q.rect(18, y, 12, 1, '#e8a04c'); });
      over(p, (q) => pair(q, (r) => r.ellipse(17, 44, 4.6, 2.2, g[0]), { [g[0]]: g[1] }));
      over(p, (q) => pair(q, (r) => tube(r, [[18, 12], [15, 7], [16, 4]], '#a8703c', 1.6, 1)));
      over(p, (q) => { ball(q, MID, 19, 13, 10.5, g); q.ellipse(MID, 24.5, 8, 4.6, g[2]); });
      leaf(p, 13, 21, 7, 24, 2.4, [g[0], g[1]]); leaf(p, 34, 21, 40, 24, 2.4, ['#4a9c50', g[1]]);
      const spots = [[6, 9 + lift], [41, 9 + lift], [4.5, 20 + lift], [42.5, 20 + lift], [5, 32 + lift], [42, 32 + lift], [15.5, 5], [31.5, 5], [42, 40], [23.5, 9]];
      for (const [x, y] of spots) flower(x, Math.max(5, y), 2.9);
      outlines(p);
      eyes(p, [17, 30], 18, happy);
      cheeks(p, [13, 34], 22, '#ff8a6a');
      p.rect(20, 22, 2, 1, g[1]).rect(26, 22, 2, 1, g[1]);
      mouth(p, MID, 25, happy);
      if (happy) flame(p, 23.5, 36, 7, 7, ['#ff5a2c', '#ffb02c', '#fff1a0']);
    },
    walk: little({ g: '#5fb85a', d: '#2c7440', l: '#b0ec8a', r: '#ff8a3c', y: '#fff1a0', b: '#ffd890', w: '#a8703c' }, [
      '......r...r...',
      '.r....yr.ry...',
      'ryr...ggggg...',
      '.rg..ggkgkg...',
      'r.gg.ggkgkgl..',
      'yrggggggggll..',
      'r.dgggggglll..',
      '..dgggbbg.....',
      'r..ggbbbg.....',
      'ydddggbbg.....',
      'r.ddgbbbg.....',
    ], [
      '...gd..gd.....',
      '...gg..gg.....',
    ], [
      '....gdgd......',
      '....gggg......',
    ]),
  },
};
