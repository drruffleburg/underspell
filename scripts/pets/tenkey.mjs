// The pets of the Tower of Ten Keys: number pads, calculators, telephones and tills.
// How to draw a pet is in pets/README.md.
import { ball, bolt, cheeks, eyes, flame, K, little, MID, mouth, outlines, over, pair, PINK, spark, TONGUE, tube, WH } from './draw.mjs';

/** Little numbers, 3 wide and 5 tall. */
const DIGITS = ['###,#.#,#.#,#.#,###', '.#.,##.,.#.,.#.,###', '##.,..#,.#.,#..,###', '##.,..#,.#.,..#,##.', '#.#,#.#,###,..#,..#'];
const digit = (p, n, x, y, color) => p.rows(x, y, DIGITS[n].split(','), { '#': color });

export default {
  'tenkey-01': { // NUMBRR: an ice cube at exactly zero degrees
    draw(p, happy) {
      const i = ['#a6e8ff', '#5ab4dc', '#e4faff'], scarf = ['#ff8a3c', '#c2501c'], up = happy ? -2 : 0;
      pair(p, (q) => q.ellipse(16, 43, 4.6, 2.6, '#3f7cb0').rect(13, 38, 5, 4, i[1]));
      over(p, (q) => {
        q.poly([[7, 13 + up], [14, 4 + up], [44, 4 + up], [38, 13 + up]], i[2]).poly([[38, 13 + up], [44, 4 + up], [44, 33 + up], [38, 41 + up]], i[1]);
        q.rect(7, 12 + up, 31, 29, i[0]).rect(7, 12 + up, 31, 1, WH).rect(7, 12 + up, 1, 29, WH).rect(8, 39 + up, 30, 2, '#7cccf0');
        q.line(11, 16 + up, 11, 20 + up, WH, 2).rect(14, 15 + up, 2, 2, WH).line(33, 36 + up, 35, 33 + up, WH).line(41, 13 + up, 41, 20 + up, '#8fd4f0');
      });
      over(p, (q) => q.rect(5, 32 + up, 40, 4, scarf[0]).rect(38, 31 + up, 7, 4, scarf[1]).rect(27, 34 + up, 6, 10, scarf[0]).rect(27, 38 + up, 6, 1, '#ffe14a').rect(27, 42 + up, 6, 1, '#ffe14a'));
      over(p, (q) => pair(q, (r) => tube(r, happy ? [[7, 27], [4, 22], [3, 17]] : [[7, 27], [4, 30], [4, 34]], '#5ab4dc', 1.6)));
      outlines(p);
      eyes(p, [15, 30], 22 + up, happy);
      cheeks(p, [12, 33], 26 + up);
      mouth(p, 22.5, 26 + up, happy);
      over(p, (q) => q.rect(23, 5 + up, 7, 7, '#3f7cb0')); digit(p, 0, 25, 6 + up, WH);
      if (happy) for (const [x, y] of [[4, 8], [3, 42], [44, 42]]) spark(p, x, y, '#e4faff', 2).set(x, y, i[1]);
    },
    walk: little({ i: '#a6e8ff', d: '#5ab4dc', l: '#e4faff', o: '#ff8a3c', e: '#c2501c', b: '#3f7cb0' }, [
      '..lllllllll.',
      '.lllbbbllldd',
      'iiiiiiiiiidd',
      'iliiiiiiiidd',
      'iiiiikiikidd',
      'iiiiikiikidd',
      'iiiiiiiiiidd',
      'ooooooooooee',
      'iioooiiiiidd',
      'iioeoiiiiid.',
      'dddddddddd..',
    ], [
      '.bb....bb...',
    ], [
      '...bb.bb....',
    ]),
  },

  'tenkey-02': { // BEEPLING: a small round machine that beeps
    draw(p, happy) {
      const y = ['#ffd84a', '#d8902c', '#fff4b4'], m = ['#c4cce0', '#7c86a8'], up = happy ? -2 : 0;
      p.rect(23, 6 + up, 2, 6, m[1]);
      over(p, (q) => q.ellipse(MID, 5 + up, 3, 3, happy ? '#ff5a72' : '#b83a54').set(22, 4 + up, WH));
      over(p, (q) => pair(q, (r) => r.ellipse(15, 42, 6, 3.2, m[0]).rect(9, 43, 12, 2, m[1]), { [m[0]]: m[1] }));
      over(p, (q) => pair(q, (r) => { r.ellipse(6, 22 + up, 3, 5, m[0]); if (happy) tube(r, [[8, 28], [4, 24], [3, 18]], m[1], 1.4); }, { [m[0]]: m[1] }));
      ball(p, MID, 25 + up, 17, 16, y);
      for (const [x, v] of [[11, 14], [36, 14], [9, 34], [38, 34]]) p.rect(x, v + up, 2, 2, y[1]);
      over(p, (q) => q.rect(11, 15 + up, 25, 13, '#2c3454').rect(10, 17 + up, 27, 9, '#2c3454').rect(12, 16 + up, 8, 1, '#4c5888'), y[1]);
      over(p, (q) => q.ellipse(MID, 34 + up, 4.6, 4, '#e8485a').ellipse(23, 33 + up, 3, 2.2, '#ff8a90'), '#8a2438');
      for (const x of [13, 31]) for (const v of [32, 34, 36]) p.rect(x, v + up, 4, 1, y[1]);
      outlines(p);
      const lit = '#8ff0c0';
      if (happy) eyes(p, [17, 30], 21 + up, true, lit); else for (const x of [17, 30]) p.rect(x - 1, 18, 3, 6, lit).rect(x - 1, 18, 1, 2, WH);
      if (happy) p.rect(21, 24 + up, 5, 1, lit).rect(22, 25 + up, 3, 1, lit); else p.set(21, 24, lit).set(26, 24, lit).rect(22, 25, 4, 1, lit);
      if (happy) for (const [a, b, c, d] of [[14, 4, 12, 2], [33, 4, 35, 2], [12, 8, 9, 8], [35, 8, 38, 8]]) p.line(a, b, c, d, '#ff9fb0');
    },
    walk: little({ y: '#ffd84a', d: '#d8902c', m: '#c4cce0', n: '#7c86a8', s: '#3c466c', g: '#8ff0c0', r: '#ff5a72' }, [
      '.....r.....',
      '.....n.....',
      '...yyyyy...',
      '..yyyyyyy..',
      '.yyysssssy.',
      '.yyysgsgsy.',
      'nyyysgsgsyn',
      '.yyysssssy.',
      '.dyyyyrryy.',
      '.ddyyyrryy.',
      '..dddyyyy..',
    ], [
      '..mmm.mm...',
      '..nnn......',
    ], [
      '...mm.mmm..',
      '......nnn..',
    ]),
  },

  'tenkey-03': { // COUNTERPILLAR: a caterpillar who numbers her segments
    draw(p, happy) {
      const g = [['#8fdc5a', '#4a9c3c', '#d0f8a0'], ['#5fc88a', '#2f8a5c', '#a8f0c4']], shoe = ['#ff5a72', '#5fb4ff', '#ffb02c', '#c98bff'], up = happy ? -3 : 0;
      const seg = [[38, 32 + up, 7], [30, 32, 7.4], [22, 32 + up * 0.5, 7.6]];
      for (const [i, [x, y, r]] of seg.entries()) {
        for (const dx of [-3, 3]) over(p, (q) => q.rect(x + dx - 1, y + 5, 2, 44 - y - 6, g[i % 2][1]).ellipse(x + dx - 0.5, 43.5, 2.6, 2, shoe[(i * 2 + (dx > 0)) % 4]).rect(x + dx - 3, 45, 5, 1, WH));
        over(p, (q) => ball(q, x, y, r, r, g[i % 2]));
        over(p, (q) => q.ellipse(x + 3, y - 0.5, 2.8, 3.8, WH), g[i % 2][1]); digit(p, 3 - i, Math.round(x) + 2, Math.round(y) - 3, '#2f5a3c');
      }
      for (const x of [9, 17]) over(p, (q) => q.rect(x, 36, 2, 6, g[0][1]).ellipse(x + 0.5, 43.5, 2.8, 2, '#d8d4e8').rect(x - 2, 45, 5, 1, WH));
      tube(p, [[9, 15], [7, 8], [4, 6]], g[0][1], 1); tube(p, [[17, 14], [19, 7], [23, 6]], g[0][1], 1);
      p.ellipse(4, 6, 2, 2, '#ffe14a').ellipse(23, 6, 2, 2, '#ffe14a');
      over(p, (q) => ball(q, 12.5, 25 + (happy ? -1 : 0), 11, 12, g[0]));
      outlines(p);
      eyes(p, [8, 19], 24 + (happy ? -1 : 0), happy);
      cheeks(p, [5, 21], 29 + (happy ? -1 : 0));
      mouth(p, 13, 28, happy);
      if (happy) for (const [x, y] of [[33, 14], [42, 11], [29, 6]]) spark(p, x, y, '#d0f8a0', 2);
    },
    walk: little({ g: '#8fdc5a', d: '#4a9c3c', t: '#5fc88a', w: WH, y: '#ffe14a', r: '#ff5a72', b: '#5fb4ff', o: '#ffb02c', v: '#c98bff' }, [], [
      '........y..y..',
      '........d..d..',
      '........gggg..',
      '...tt..gggggg.',
      '.gtttt.gggkgk.',
      'ggtwwttgggkgk.',
      'gwgwwtgggggggg',
      'gwgttttwgggggg',
      'gggtttgwwgggg.',
      '.gg.ttgggggg..',
      '.d.d.d..d.d...',
      '.rrbb.oo.vv...',
    ], [
      '........y..y..',
      '........d..d..',
      '........gggg..',
      '.......gggggg.',
      'gg.....gggkgk.',
      'ggttttggggkgk.',
      'gwtwwttggggggg',
      'gwtwwttwgggggg',
      'ggtttttwwgggg.',
      '.ggttt.ggggg..',
      '.d..d.d.d..d..',
      'rr..bboo...vv.',
    ]),
  },

  'tenkey-04': { // PADLOX: an ox who is also a lock
    draw(p, happy) {
      const m = ['#d8a850', '#96682c', '#f4d890'], iron = ['#a8b0c8', '#5f6888', '#e0e6f4'], hoof = '#4c3c44', open = happy ? 1 : 0;
      ball(p, MID, 38, 13, 7.5, ['#a8785c', '#6c4838']);
      for (const x of [14, 28]) p.rect(x, 40, 6, 4, x > 20 ? '#6c4838' : '#a8785c').rect(x, 43, 6, 3, hoof);
      over(p, (q) => {
        const arc = [[12, 19], [8, 12], [11, 4], [18, 3]];
        tube(q, open ? arc.map(([x, y]) => [x - 3 + (y < 5 ? -3 : 0), y]) : arc, iron[0], 3, open ? 1 : 1.4);
        tube(q, (open ? arc.map(([x, y]) => [x - 3 + (y < 5 ? -3 : 0), y]) : arc).map(([x, y]) => [47 - x, y]), iron[1], 3, open ? 1 : 1.4);
        q.shade(iron[0], iron[2], (x, y) => x < 9 && y > 5 && y < 14);
      });
      over(p, (q) => pair(q, (r) => r.poly([[11, 20], [2, 19], [4, 26], [12, 26]], '#a8785c').poly([[10, 21], [4, 21], [6, 24], [11, 24]], PINK), { '#a8785c': '#6c4838' }));
      over(p, (q) => {
        q.rect(10, 15, 28, 22, m[0]).rect(9, 17, 30, 18, m[0]).rect(10, 15, 27, 1, m[2]).rect(9, 17, 1, 16, m[2]);
        q.shade(m[0], m[1], (x, y) => x > 35 || y > 34 || (x > 33 && (x + y) % 2 === 0));
        for (const [x, y] of [[12, 18], [35, 18]]) q.rect(x, y, 2, 2, m[1]);
        q.ellipse(MID, 31, 9, 5, m[2]);
      });
      over(p, (q) => { for (const [i, x] of [16, 22, 28].entries()) { q.rect(x - 1, 38, 5, 7, WH); digit(q, [1, 2, 3][i], x, 39, '#4c3c44'); } });
      outlines(p);
      eyes(p, [16, 31], 22, happy);
      cheeks(p, [13, 34], 27, '#ff8a5a');
      p.ellipse(MID, 18, 1.8, 1.8, K).rect(23, 19, 2, 4, K);
      p.rect(19, 29, 2, 2, '#96682c').rect(27, 29, 2, 2, '#96682c');
      mouth(p, MID, 31, happy);
      if (happy) for (const [x, y] of [[23, 6], [14, 9], [33, 9]]) spark(p, x, y, '#fff4b4', y === 6 ? 2 : 1);
    },
    walk: little({ m: '#d8a850', d: '#96682c', l: '#f4d890', i: '#a8b0c8', j: '#5f6888', b: '#a8785c', c: '#6c4838', h: '#4c3c44', w: WH }, [
      '.....ii..jj...',
      '....i......j..',
      '....ii....jj..',
      '....immmmmmj..',
      '....mmmmmmmd..',
      '....mmmkmmkd..',
      '.bbbmmmkmmkd..',
      'bbbbmmmmmmmm..',
      'bbbbmmmlllll..',
      'bbbbmmmlllll..',
      'cbbbbdddddd...',
      'cbbbbbwwb.....',
    ], [
      '.bc..bc.......',
    ], [
      '..bcbc........',
    ]),
  },

  'tenkey-05': { // PELICASH: a pelican who runs a tidy till
    draw(p, happy) {
      const w = ['#eef4ff', '#a8bcdc', WH], bill = ['#ffb84a', '#d87c28', '#ffe0a0'], coin = '#ffe14a', up = happy ? -7 : 0;
      p.rect(26, 41, 3, 4, '#e0803c').rect(34, 41, 3, 4, '#e0803c').rect(22, 44, 7, 2, '#e0803c').rect(31, 44, 7, 2, '#e0803c');
      p.poly([[38, 30], [45, 27], [45, 36], [38, 38]], w[1]);
      ball(p, 31, 33, 11.5, 9.5, w);
      over(p, (q) => q.poly([[28, 28], [40, 26 + up], [44, 31 + up * 1.5], [40, 36 + up], [31, 37]], '#6f9cdc').shade('#6f9cdc', '#3c5c9c', (x, y) => y > 33 + up));
      over(p, (q) => { tube(q, [[28, 32], [27, 24], [27, 16]], w[0], 5); ball(q, 27, 13, 10.5, 9.5, w); });
      over(p, (q) => { q.poly([[23, 4], [26, 2], [27, 5], [31, 2], [30, 7], [24, 7]], '#6f9cdc'); });
      over(p, (q) => {
        q.poly([[24, 17], [3, 18], [3, 23], [7, 32], [14, 36], [21, 33], [25, 24]], bill[1]);
        q.shade(bill[1], '#b05c1c', (x, y) => x > 20 || y > 33);
      });
      const coins = happy ? [[6, 14], [11, 11], [16, 14], [9, 22], [14, 21], [18, 24], [12, 27]] : [[8, 23], [13, 22], [18, 23], [10, 27], [16, 27], [13, 31]];
      for (const [x, y] of coins) over(p, (q) => q.ellipse(x, y, 2.6, 2.6, coin).rect(x, y - 1, 1, 3, '#c8882c'), '#8a4c14');
      over(p, (q) => q.poly(happy ? [[25, 11], [3, 4], [2, 8], [4, 10], [24, 17]] : [[25, 12], [6, 15], [2, 17], [3, 21], [25, 19]], bill[0]).shade(bill[0], bill[2], (x, y) => y < 14 && (x + y) % 3 === 0));
      outlines(p);
      if (happy) for (const [x, y] of [[6, 14], [11, 11], [16, 14]]) { p.ellipse(x, y, 3, 3, K).ellipse(x, y, 2.2, 2.2, coin).rect(x, y - 1, 1, 3, '#c8882c'); }
      eyes(p, [27, 35], 11, happy);
      cheeks(p, [35], 16);
      if (happy) for (const [x, y] of [[42, 6], [4, 41], [15, 42]]) spark(p, x, y, coin, 2);
    },
    walk: little({ w: '#eef4ff', d: '#a8bcdc', b: '#6f9cdc', e: '#3c5c9c', o: '#ffb84a', p: '#d87c28', y: '#ffe14a', f: '#e0803c' }, [
      '....bb.b......',
      '....wwww......',
      '...wwwwww.....',
      '...wwwkwk.....',
      '...wwwkwkoooo.',
      '...wwwwoooooo.',
      '....wwwpyypyp.',
      '....wwwpypyyp.',
      '.ddwwww.pypp..',
      'dbbbwwwwpp....',
      '.ebbbwww......',
      '..eedww.......',
    ], [
      '...f.f........',
    ], [
      '....ff........',
    ]),
  },

  'tenkey-06': { // CALCULYNX: a lynx with a calculator for a tummy
    draw(p, happy) {
      const f = ['#94a4cc', '#56658f', '#ccd8f2'], ink = '#2c3454', cream = '#f0f4ff';
      over(p, (q) => { tube(q, [[33, 40], [39, 39], [41, 34 - (happy ? 3 : 0)]], f[1], 2.6, 2.8); q.ellipse(41, 32 - (happy ? 3 : 0), 2.8, 2, ink); });
      pair(p, (q) => q.ellipse(14, 43, 5, 2.8, f[0]), { [f[0]]: f[1] });
      over(p, (q) => q.rect(12, 25, 23, 20, ink).rect(13, 24, 21, 21, ink));
      over(p, (q) => {
        pair(q, (r) => { r.poly([[8, 16], [6, 2], [17, 9]], f[0]).poly([[10, 12], [9, 6], [14, 10]], PINK); r.line(6, 1, 7, 5, ink, 2); }, { [f[0]]: f[1] });
        pair(q, (r) => r.poly([[8, 18], [3, 23], [7, 23], [4, 28], [14, 27]], cream), { [cream]: '#c4d0ea' });
        ball(q, MID, 17, 15, 11, f);
        q.ellipse(17.5, 22, 6, 4, cream).ellipse(29.5, 22, 6, 4, cream);
        for (const [x, y] of [[22, 8], [25, 8], [19, 10], [28, 10], [12, 12], [35, 12]]) q.rect(x, y, 1, 3, ink);
      });
      p.rect(14, 30, 19, 5, '#b8f0c8').rect(14, 30, 19, 1, '#6fb088');
      if (happy) { digit(p, 4, 24, 30, '#1c4c34'); digit(p, 2, 28, 30, '#1c4c34'); } else digit(p, 0, 28, 30, '#1c4c34');
      for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) p.rect(14 + c * 5, 37 + r * 4, 4, 3, c === 3 ? '#ffb02c' : WH).rect(14 + c * 5, 39 + r * 4, 4, 1, c === 3 ? '#c8741c' : '#a8b4d0');
      if (happy) over(p, (q) => pair(q, (r) => tube(r, [[11, 32], [6, 30], [4, 35]], f[0], 2.2, 2.6), { [f[0]]: f[1] }));
      else over(p, (q) => pair(q, (r) => tube(r, [[11, 30], [8, 35], [12, 38]], f[0], 2.2), { [f[0]]: f[1] }));
      outlines(p);
      if (!happy) for (const x of [16, 31]) p.ellipse(x, 16, 2.6, 3.2, '#ffe14a');
      eyes(p, [16, 31], 16, happy);
      cheeks(p, [12, 35], 21);
      p.rect(22, 19, 4, 2, '#ff7a9c');
      mouth(p, MID, 21, happy);
      if (happy) { bolt(p, 40, 8, 6, 10, '#ffe14a'); bolt(p, 2, 8, 5, 10, '#ffe14a'); }
    },
    walk: little({ f: '#94a4cc', d: '#56658f', n: '#3c466c', w: '#f0f4ff', g: '#b8f0c8', y: '#ffb02c', p: '#ff7a9c', c: WH }, [
      '.....n...n....',
      '.....ff.ff....',
      '.....fffff....',
      '....fffffff...',
      '....fffkfkf...',
      '....fffkfkf...',
      '...wwffwwwp...',
      'n...wffwww....',
      'ff.nnnnnnf....',
      '.ffngggngf....',
      '..fncncyff....',
      '..dncncyff....',
    ], [
      '..fd...fd.....',
    ], [
      '...fd.fd......',
    ]),
  },

  'tenkey-07': { // TELEPHOENIX: a fire bird who always picks up
    draw(p, happy) {
      const r = ['#f0483c', '#a82438', '#ff9070'], fire = ['#ff5a2c', '#ffb02c', '#fff1a0'], ink = ['#4c3a6c', '#2c2048', '#8a74b4'], up = happy ? -6 : 0;
      for (const [x, h, l] of [[12, 13, -3], [23.5, 9, 0], [35, 13, 3]]) flame(p, x, 45, 10, h, fire, l);
      over(p, (q) => pair(q, (s) => { for (const [i, c] of fire.entries()) s.poly([[15, 26 + i], [9 + i, 15 + up + i * 3], [4 + i * 2, 9 + up + i * 4], [6 + i * 1.6, 17 + up + i * 2], [3 + i * 2.4, 19 + up + i * 2], [5 + i * 2, 24 + up + i], [4 + i * 2.6, 28 + up], [9 + i, 31 + up * 0.5], [15, 36]], c); }, { '#ff5a2c': '#d83c28', '#ffb02c': '#f08c24', '#fff1a0': '#ffd86a' }));
      ball(p, MID, 32, 11, 10.5, r);
      over(p, (q) => { ball(q, MID, 18, 12, 10.5, r); q.poly([[14, 24], [33, 24], [28, 29], [19, 29]], r[0]); }, r[1]);
      over(p, (q) => { q.ellipse(MID, 34, 7.4, 7.2, '#ffe9a0'); for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + (happy ? 0.3 : 0); q.rect(Math.round(23 + Math.cos(a) * 5.2), Math.round(33.4 + Math.sin(a) * 5), 2, 2, i % 5 ? '#a82438' : '#ff8a3c'); } q.ellipse(MID, 34, 2.4, 2.4, r[0]); });
      const lift = happy ? -1 : 1;
      over(p, (q) => { tube(q, [[10, 9 + lift], [16, 5 + lift], [31, 5 + lift], [37, 9 + lift]], ink[0], 2.4); q.ellipse(9, 11 + lift, 4, 3.4, ink[0]).ellipse(38, 11 + lift, 4, 3.4, ink[1]).rect(15, 3 + lift, 14, 1, ink[2]).rect(7, 12 + lift, 4, 1, ink[2]); });
      p.path([[41, 14], [44, 17], [41, 20], [44, 23], [41, 26], [43, 29]], ink[2]);
      outlines(p);
      eyes(p, [17, 30], 17, happy);
      cheeks(p, [14, 33], 22, '#ffd84a');
      p.poly([[20, 19], [28, 19], [24, happy ? 27 : 25]], '#ffd84a').rect(21, 21, 6, 1, '#c8741c');
      if (happy) for (const [a, b, c, d] of [[12, 2, 11, 2], [35, 2, 36, 2]]) p.line(a, b, c, d, '#fff1a0', 2);
    },
    walk: little({ r: '#f0483c', d: '#a82438', o: '#ff5a2c', y: '#ffb02c', w: '#fff1a0', n: '#6c5494', c: '#ffd84a', l: '#ffe9a0' }, [
      '....nnnnnnn...',
      '...nn.rrr.nn..',
      '...n.rrrrr.n..',
      '.....rrkrk....',
      '..o..rrkrkcc..',
      '.oo..rrrrrc...',
      'ooyo.rrrrr....',
      'oyywdrlldr....',
      '.oywdrldlr....',
      '..oyrrlllr....',
      'o..orrrrr.....',
      'yoo..rrr......',
    ], [
      'wyo..c..c.....',
    ], [
      'yow...cc......',
    ]),
  },

  'tenkey-08': { // DECIMALAMUTE: a sled dog whose nose is a decimal point
    draw(p, happy) {
      const g = ['#6f88b8', '#3f5484', '#a8bcdf'], w = ['#f4faff', '#b4cce4', WH], up = happy ? -4 : 0;
      over(p, (q) => { tube(q, [[33, 40], [42, 36], [42, 27 + up], [35, 24 + up]], g[0], 4, 3); tube(q, [[42, 30 + up], [37, 25 + up]], w[0], 1.6); });
      ball(p, 22, 37, 12, 8.5, g); p.ellipse(21, 38, 8, 7, w[0]);
      for (const x of [14, 28]) over(p, (q) => q.ellipse(x, 43, 4.6, 2.8, x > 20 ? w[1] : w[0]), '#7c94b8');
      over(p, (q) => {
        pair(q, (r) => r.poly([[9, 17], [8, 3], [18, 9]], g[0]).poly([[11, 13], [10, 7], [15, 10]], PINK), { [g[0]]: g[1] });
        pair(q, (r) => r.poly([[9, 18], [4, 25], [8, 25], [7, 30], [15, 29]], w[0]), { [w[0]]: w[1] });
        ball(q, MID, 19, 15, 11.5, g);
        q.ellipse(16.5, 21, 7, 7, w[0]).ellipse(30.5, 21, 7, 7, w[0]).ellipse(MID, 26, 9, 5, w[0]).poly([[22, 8], [26, 8], [25, 17], [23, 17]], g[1]);
        for (const x of [16, 31]) q.ellipse(x, 13.5, 2, 1.4, w[0]);
      });
      over(p, (q) => q.rect(13, 30, 21, 3, '#e8485a').rect(28, 30, 6, 3, '#a42c48'));
      over(p, (q) => { q.rect(16, 32, 14, 9, '#ffe14a').rect(16, 40, 14, 1, '#c8882c'); digit(q, 0, 18, 34, '#4c3414'); q.rect(22, 38, 1, 1, '#4c3414').rect(24, 34, 3, 1, '#4c3414').rect(24, 35, 1, 1, '#4c3414').rect(24, 36, 3, 1, '#4c3414').rect(26, 37, 1, 1, '#4c3414').rect(24, 38, 3, 1, '#4c3414'); });
      outlines(p);
      if (!happy) for (const x of [16, 31]) p.ellipse(x, 20, 2.6, 3.2, '#8fdcff');
      eyes(p, [16, 31], 20, happy);
      cheeks(p, [12, 35], 25);
      p.ellipse(MID, 23.5, 3, 2.8, K).set(22, 22, WH).set(23, 22, WH);
      mouth(p, MID, 27, happy);
      if (happy) for (const [x, y] of [[4, 8], [43, 9], [4, 40], [24, 3]]) spark(p, x, y, '#cfefff', x === 24 ? 1 : 2);
    },
    walk: little({ g: '#6f88b8', d: '#3f5484', w: '#f4faff', l: '#b4cce4', r: '#e8485a', y: '#ffe14a', b: '#8fdcff' }, [
      '......g..g....',
      '......gg.gg...',
      '.....ggggdg...',
      '.gg..ggwgwg...',
      'gwg..gwkwkw...',
      'gw...gwkwkwkk.',
      'gg...lwwwwwkk.',
      'dgg..rrrrww...',
      '.dggggyywr....',
      '..ggggyyw.....',
      '..dgggwww.....',
    ], [
      '..gd...gd.....',
      '..ww...ww.....',
    ], [
      '...gd.gd......',
      '...ww.ww......',
    ]),
  },

  'tenkey-09': { // HALFOX: a fox divided by two
    draw(p, happy) {
      const hot = ['#ff7a3c', '#c8401c', '#ffb884'], cold = ['#8fdcff', '#3f8cc8', '#dff8ff'], wide = happy ? 1 : 0;
      const half = (q, draw) => { draw(q); q.each((x, y, c) => { if (!c || x < 24) return; const i = hot.indexOf(c); if (i >= 0) q.set(x, y, cold[i]); if (c === '#fff0d8') q.set(x, y, '#f0fbff'); if (c === '#5a2430') q.set(x, y, '#24487c'); }); };
      over(p, (q) => { tube(q, [[18, 40], [8, 40], [5, 32]], hot[1], 3, 3.4); });
      flame(p, 7, 37, 13, 22 + wide * 4, ['#ff5a2c', '#ffb02c', '#fff1a0'], -1);
      over(p, (q) => { tube(q, [[29, 40], [39, 40], [42, 32]], cold[1], 3, 3.4); q.poly([[35, 36], [34, 24 - wide], [37, 27], [38, 13 - wide * 3], [42, 24], [45, 17 - wide * 2], [45, 34], [42, 39]], cold[0]).poly([[41, 24], [45, 17 - wide * 2], [45, 34], [42, 38]], cold[1]).line(38, 18, 38, 30, WH); });
      over(p, (q) => half(q, (r) => { ball(r, MID, 37, 10, 8.5, [hot[0], hot[1]]); r.ellipse(MID, 38, 5.5, 7, '#fff0d8').rect(16, 43, 6, 3, '#5a2430').rect(26, 43, 6, 3, '#5a2430'); }));
      over(p, (q) => half(q, (r) => {
        r.poly([[10, 18], [9, 1], [20, 10]], hot[0]).poly([[37, 18], [38, 1], [27, 10]], hot[0]).poly([[12, 12], [11, 6], [16, 10]], '#5a2430').poly([[35, 12], [36, 6], [31, 10]], '#5a2430');
        ball(r, MID, 20, 15, 11, [hot[0], hot[1], hot[2]]);
        r.shade(hot[1], hot[0], (x, y) => x < 24 && y < 28).ellipse(15, 25, 6.4, 4.8, '#fff0d8').ellipse(32, 25, 6.4, 4.8, '#fff0d8').ellipse(MID, 27, 6, 4, '#fff0d8');
      }));
      for (let y = 10; y < 45; y++) if (p.get(23, y) && p.get(24, y) && (y < 23 || y > 31)) p.set(y % 4 < 2 ? 23 : 24, y, WH);
      outlines(p);
      eyes(p, [16, 31], 19, happy);
      cheeks(p, [12], 24, '#ff5a5a'); cheeks(p, [35], 24, '#8f9cff');
      p.rect(22, 23, 4, 2, K);
      mouth(p, MID, 26, happy);
      if (happy) { for (const [x, y] of [[19, 4], [3, 7]]) p.rect(x, y, 2, 2, '#ffb02c'); for (const [x, y] of [[28, 4], [44, 6]]) spark(p, x, y, '#dff8ff'); }
    },
    walk: little({ r: '#ff7a3c', d: '#c8401c', y: '#ffb02c', b: '#8fdcff', e: '#3f8cc8', w: '#fff0d8', i: '#dff8ff', n: '#5a2430' }, [
      '......r...b...',
      '......rr.bb...',
      '.y....rrrbb...',
      'yr...rrrrbbb..',
      'yry..rrkrbkb..',
      '.rr..rrkrbkb..',
      '.bb..rwwwiiik.',
      'bib...wwwiii..',
      'be.rrrrrbb....',
      '.eerrrrwib....',
      '..brrrrwib....',
      '..eddrrwib....',
    ], [
      '..nn...nn.....',
    ], [
      '...nn.nn......',
    ]),
  },

  'tenkey-10': { // CALCULOSSUS: a golden giant with ten glowing buttons
    draw(p, happy) {
      const g = ['#ffcf4a', '#c0801c', '#fff0a8'], iron = ['#8a7a9c', '#54466c', '#c0b4d4'], lit = '#8ffce0', up = happy ? -1 : 0;
      for (const x of [13, 27]) over(p, (q) => q.rect(x, 38, 8, 5, iron[x > 20 ? 1 : 0]).rect(x - 2, 41, 11, 5, x > 20 ? g[1] : g[0]).rect(x - 2, 41, 11, 1, g[2]));
      over(p, (q) => pair(q, (r) => {
        if (happy) { tube(r, [[9, 21], [5, 15], [5, 10]], iron[0], 2.4); r.rect(2, 3, 8, 8, g[0]).rect(2, 3, 8, 1, g[2]).rect(4, 5, 1, 4, g[1]).rect(7, 5, 1, 4, g[1]); }
        else { tube(r, [[7, 21], [5, 27], [5, 33]], iron[0], 2.4); r.rect(2, 32, 8, 9, g[0]).rect(2, 32, 8, 1, g[2]).rect(4, 36, 1, 4, g[1]).rect(7, 36, 1, 4, g[1]); }
      }, { [g[0]]: g[1], [g[2]]: g[0], [g[1]]: '#8a5814', [iron[0]]: iron[1] }));
      over(p, (q) => { q.rect(10, 18, 28, 21, g[0]).rect(9, 19, 30, 18, g[0]).rect(10, 18, 27, 1, g[2]).shade(g[0], g[1], (x, y) => x > 35 || y > 36 || (x > 33 && (x + y) % 2 === 0)); });
      over(p, (q) => pair(q, (r) => ball(r, 8, 19, 5.6, 5, g)));
      p.rect(14, 20, 20, 17, '#3c2c54');
      for (let i = 0; i < 10; i++) { const x = i === 9 ? 21 : 15 + (i % 3) * 6, y = i === 9 ? 33 : 21 + Math.floor(i / 3) * 4; p.rect(x, y, 6 - 1, 3, happy ? ['#ff8fa0', '#ffe14a', '#8ffce0'][i % 3] : lit).rect(x, y + 2, 5, 1, happy ? ['#d8506c', '#d8902c', '#3fb89c'][i % 3] : '#3fb89c').set(x, y, WH); }
      over(p, (q) => {
        q.poly([[14, 6 + up], [17, 1 + up], [21, 5 + up], [23.5, 1 + up], [27, 5 + up], [31, 1 + up], [34, 6 + up]], g[0]).shade(g[0], g[1], (x) => x > 29);
        q.rect(12, 5 + up, 24, 13, g[0]).rect(12, 5 + up, 24, 1, g[2]).rect(33, 6 + up, 3, 12, g[1]).rect(14, 7 + up, 20, 9, '#1c3c44').rect(15, 8 + up, 7, 1, '#3c6c74');
      });
      outlines(p);
      if (happy) eyes(p, [19, 29], 11 + up, true, lit); else for (const x of [19, 29]) p.rect(x - 1, 9, 3, 4, lit).set(x - 1, 9, WH);
      if (happy) p.rect(22, 13 + up, 5, 1, lit).rect(23, 14 + up, 3, 1, lit); else p.rect(22, 14, 5, 1, lit).set(21, 13, lit).set(27, 13, lit);
      for (const [x, y, r] of happy ? [[15, 2, 1], [39, 14, 2], [43, 24, 1], [4, 26, 2]] : [[40, 6, 2], [6, 8, 1]]) spark(p, x, y, '#fff6c8', r);
    },
    walk: little({ g: '#ffcf4a', d: '#c0801c', l: '#fff0a8', s: '#1c3c44', c: '#8ffce0', i: '#8a7a9c', n: '#4c3a64' }, [
      '....g.g.g....',
      '...lllllll...',
      '...gsssssg...',
      '...gscscsg...',
      '...gscscsg...',
      '.ggggggggggg.',
      '.gdgnnnnngdg.',
      '.i.gncncng.i.',
      '.i.gnnnnng.i.',
      'gg.gncncng.gg',
      'gg.ddddddd.gg',
    ], [
      '...ii...gg...',
      '...ggg.......',
    ], [
      '...gg...ii...',
      '........ggg..',
    ]),
  },
};
