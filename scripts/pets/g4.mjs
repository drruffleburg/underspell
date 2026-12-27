// The pets of the Tower of Roots. Their names are made of real Greek and Latin roots,
// and their lines say what the roots mean. How to draw a pet is in pets/README.md.
import { ball, cheeks, eyes, flame, K, leaf, little, MID, mouth, outlines, over, pair, PINK, spark, TONGUE, tube, WH } from './draw.mjs';

export default {
  'g4-01': { // RADIX: a root with roots
    draw(p, happy) {
      const o = ['#ff9a4a', '#c85a1c', '#ffc890'], g = ['#6fcf5a', '#2f8a44'], up = happy ? -2 : 0;
      for (const [x, y, k] of [[8, 8, 3], [39, 8, 3], [15, 3, 3.4], [32, 3, 3.4], [23.5, 2, 3.6]]) leaf(p, 23.5, 17, x + (happy ? Math.sign(x - 23.5) : 0), y, k, g);
      for (const pts of [[[16, 33], [10, 38], [11, 44], [6, 45]], [[21, 38], [18, 42], [18, 45]]]) over(p, (q) => pair(q, (r) => tube(r, pts, o[0], 2.4, 0.9), { [o[0]]: o[1] }));
      over(p, (q) => pair(q, (r) => tube(r, happy ? [[10, 24], [5, 20], [5, 14]] : [[10, 26], [5, 29], [6, 34]], o[0], 1.7, 0.8), { [o[0]]: o[1] }));
      over(p, (q) => {
        q.poly([[8, 24], [39, 24], [31, 36], [26, 42], [21, 42], [16, 36]], o[0]);
        ball(q, MID, 23 + up * 0.5, 15.5, 9.5, o);
        q.shade(o[0], o[1], (x, y) => y > 24 && (x > 35 - (y - 24) * 0.55 || (x > 32 - (y - 24) * 0.55 && (x + y) % 2 === 0)));
        for (const [x, y, w] of [[11, 18, 4], [30, 16, 5], [18, 36, 4], [27, 34, 4], [12, 29, 3]]) q.rect(x, y, w, 1, o[1]);
      });
      outlines(p);
      eyes(p, [17, 30], 23, happy);
      cheeks(p, [13, 34], 27, '#ff5a5a');
      mouth(p, MID, 27, happy);
      if (happy) for (const [x, y] of [[3, 24], [43, 24]]) spark(p, x, y, '#d0f8a8', 1);
    },
    walk: little({ o: '#ff9a4a', d: '#c85a1c', l: '#ffc890', g: '#6fcf5a', e: '#2f8a44' }, [
      '..g..g..g...',
      '..eg.g.ge...',
      '...eggge....',
      '..loooood...',
      '.loooooood..',
      '.ooookokod..',
      '.oddokokod..',
      '..ooooood...',
      '..oooddod...',
      '...ooood....',
    ], [
      '..od..od....',
      '.o....o.....',
    ], [
      '...oood.....',
      '...o...o....',
    ]),
  },

  'g4-02': { // TERRAPUP: a puppy made of ground
    draw(p, happy) {
      const s = ['#b98a5c', '#7a5438', '#e0bc8c'], grass = ['#6fc85a', '#3a8a3c'], up = happy ? -5 : 0;
      over(p, (q) => q.poly([[33, 38], [40, 36], [42, 28 + up], [45, 30 + up], [44, 40], [34, 43]], s[1]));
      over(p, (q) => ball(q, 44, 28 + up, 1, 1, grass));
      p.poly([[12, 30], [34, 30], [37, 44], [10, 44]], s[0]).shade(s[0], s[1], (x, y) => y > 29 && (x > 32 || (x > 29 && (x + y) % 2 === 0)));
      for (const x of [15, 31]) over(p, (q) => q.rect(x - 5, 40, 10, 5, x > 20 ? s[1] : s[0]).rect(x - 5, 40, 9, 1, s[2]).rect(x - 2, 43, 1, 2, '#5a3a28').rect(x + 1, 43, 1, 2, '#5a3a28'));
      over(p, (q) => {
        q.poly([[10, 10], [36, 9], [40, 17], [39, 29], [33, 34], [14, 34], [8, 29], [7, 17]], s[0]);
        q.shade(s[0], s[1], (x, y) => x > 36 || y > 32 || (x > 33 && (x + y) % 2 === 0)).shade(s[0], s[2], (x, y) => x < 14 && y < 19 && (x + y) % 2 === 0);
        q.path([[30, 11], [28, 14], [31, 17], [30, 19]], '#5a3a28').path([[9, 27], [12, 29], [11, 32]], '#5a3a28');
      });
      over(p, (q) => pair(q, (r) => r.poly(happy ? [[10, 11], [3, 7], [2, 13], [6, 19], [11, 18]] : [[10, 11], [4, 12], [3, 24], [7, 29], [11, 22]], s[1]), { [s[1]]: '#5e3e2a' }));
      over(p, (q) => { q.ellipse(MID, 9, 13, 4, grass[0]).shade(grass[0], grass[1], (x, y) => y > 10 || x > 32); for (const x of [13, 17, 21, 27, 32]) q.poly([[x - 1, 7], [x + 1, 2], [x + 2, 7]], grass[0]); });
      p.ellipse(24.5, 3.6, 2.4, 2.4, '#ff8fc0').ellipse(24.5, 3.6, 0.9, 0.9, '#ffe14a');
      p.ellipse(MID, 27, 7, 4.6, s[2]);
      outlines(p);
      eyes(p, [16, 31], 21, happy);
      cheeks(p, [12, 35], 25);
      p.rect(21, 23, 6, 2, K).rect(22, 25, 4, 1, K).set(22, 23, '#8a7a7c');
      mouth(p, MID, 27, happy);
      if (happy) p.rect(22, 29, 4, 3, TONGUE);
    },
    walk: little({ s: '#b98a5c', d: '#7a5438', l: '#e0bc8c', g: '#6fc85a', e: '#3a8a3c', p: '#ff8fc0' }, [
      '......g.p.g..',
      '.....ggggggg.',
      '.....eggegge.',
      '....ddsssss..',
      '....ddsksks..',
      'g...ddsksks..',
      's...ddsslkk..',
      'ss..dssslll..',
      '.sssssssss...',
      '.dssdsssd....',
      '.ddsssdss....',
    ], [
      '.sd....sd....',
      '.ss....ss....',
    ], [
      '..sd..sd.....',
      '..ss..ss.....',
    ]),
  },

  'g4-03': { // PYROOSTER: a rooster with a fire where his comb should be
    draw(p, happy) {
      const w = ['#fff0d8', '#e0b080', WH], f = ['#ff5a2c', '#ffb02c', '#fff1a0'], big = happy ? 3 : 0;
      for (const [x, y, h, l] of [[39, 40, 24 + big, 1], [35, 38, 28 + big, 3], [32, 36, 22 + big, 5]]) flame(p, x, y, 9, h, f, l * 0.6);
      p.rect(17, 41, 3, 4, '#ffa83c').rect(26, 41, 3, 4, '#ffa83c').rect(13, 45, 8, 1, '#ffa83c').rect(24, 45, 8, 1, '#ffa83c');
      over(p, (q) => { ball(q, 22, 33, 14, 9.5, w); });
      over(p, (q) => { q.poly([[25, 28], [36, 27 - big], [38, 33 - big], [33, 38], [26, 37]], f[0]).poly([[28, 30], [34, 29 - big], [35, 33 - big], [31, 36], [28, 35]], f[1]); });
      flame(p, 18, 13, 15 + big * 0.6, 11, f, 1);
      over(p, (q) => { ball(q, 17, 20, 11.5, 10.5, w); for (const [x, y] of [[8, 29], [13, 31], [18, 32], [23, 31]]) q.poly([[x - 2, y - 4], [x + 5, y - 4], [x + 1, y + 2]], w[0]); });
      outlines(p);
      eyes(p, [11, 24], 18, happy);
      cheeks(p, [8, 27], 23);
      p.poly([[13, 20], [22, 20], [17.5, happy ? 28 : 26]], '#ffa83c').rect(15, 22, 6, 1, '#c8641c');
      p.ellipse(16, 28, 1.6, 2.6, '#e8485a').ellipse(20, 28, 1.6, 2.6, '#c83048');
      if (happy) { p.rect(16, 23, 3, 2, TONGUE); for (const [x, y] of [[4, 8], [30, 6], [4, 34]]) p.rect(x, y, 2, 2, f[1]); }
    },
    walk: little({ w: '#fff0d8', d: '#e0b080', r: '#ff5a2c', y: '#ffb02c', l: '#fff1a0', o: '#ffa83c', e: '#e8485a' }, [
      '.......r.r...',
      '......ryrr...',
      'r.....rylyr..',
      'ry.r..wwwww..',
      'ryrr..wwkwk..',
      'rlyr..wwkwkoo',
      '.rlyr.wwwwoo.',
      '.rrywwwwwee..',
      '..rwwrrwwe...',
      '..dwwryrww...',
      '...dwwwww....',
    ], [
      '....o..o.....',
      '....oo.oo....',
    ], [
      '.....oo......',
      '.....oooo....',
    ]),
  },

  'g4-04': { // AEROWEENIE: a dachshund who is also a blimp
    draw(p, happy) {
      const b = ['#a8b8e8', '#6474ac', '#d8e2ff'], ear = '#4c5890', red = '#ff6a5a', up = happy ? -2 : 0;
      over(p, (q) => q.poly([[36, 20], [45, 9 + up], [45, 20], [41, 24]], red).poly([[36, 28], [45, 38 + up], [45, 28], [41, 24]], '#c03c48').poly([[36, 23], [46, 22], [46, 26], [36, 26]], '#ffb04a'));
      over(p, (q) => { ball(q, 26, 24 + up, 19, 11.5, b); q.each((x, y, c) => { if (c && [20, 28, 36].includes(x - Math.round(((y - 24 - up) / 11) ** 2 * -2))) q.set(x, y, b[1]); }); q.shade(b[0], b[2], (x, y) => y === 17 + up && x > 18 && x < 36); });
      over(p, (q) => q.rect(21, 37 + up, 14, 6, '#8a5a3c').rect(21, 42 + up, 14, 1, '#5c3828').rect(23, 38 + up, 3, 3, '#ffe9a0').rect(28, 38 + up, 3, 3, '#ffe9a0').rect(20, 36 + up, 16, 1, '#e0b878'));
      for (const x of [14, 38]) over(p, (q) => q.ellipse(x, 36 + up, 2.6, 3.4, b[1]));
      over(p, (q) => { ball(q, 14, 21 + up, 11, 10, b); q.ellipse(10, 26 + up, 8, 4.6, b[2]); });
      over(p, (q) => { q.poly(happy ? [[20, 13 + up], [29, 5 + up], [31, 11 + up], [23, 20 + up]] : [[20, 13], [27, 13], [28, 25], [24, 28], [20, 22]], ear); });
      over(p, (q) => q.poly([[5, 14 + up], [8, 9 + up], [14, 8 + up], [20, 10 + up], [23, 14 + up]], '#8a5a3c').rect(5, 13 + up, 18, 2, '#5c3828'));
      for (const x of [9, 17]) p.ellipse(x, 11 + up, 2.6, 2.2, '#ffd84a').ellipse(x, 11 + up, 1.4, 1.2, '#a6e4ff');
      outlines(p);
      eyes(p, [8, 18], 19 + up, happy);
      cheeks(p, [6, 20], 24 + up);
      p.ellipse(4.5, 23 + up, 2.6, 2, K).set(4, 22 + up, '#8a8ab0');
      mouth(p, 10, 27 + up, happy);
      for (const [x, y, w] of happy ? [[3, 42, 7], [38, 43, 6], [30, 4, 8]] : [[4, 42, 6], [39, 42, 5]]) p.rect(x, y, w, 1, '#cfe0ff').rect(x + 1, y + 2, w, 1, '#cfe0ff');
    },
    walk: little({ b: '#a8b8e8', d: '#6474ac', l: '#d8e2ff', e: '#4c5890', r: '#ff6a5a', h: '#8a5a3c', y: '#ffe9a0' }, [], [
      '.........hhh..',
      'rr......hhhhh.',
      '.rrlllllebbbb.',
      '.dbbbdbbebkbkk',
      '.rbbbdbbebkbk.',
      'rrdbbdbbebbbb.',
      'rr.ddddddlll..',
      '....hyhyh.....',
      '....hhhhh.....',
      '..............',
      '..............',
    ], [
      '..............',
      '.........hhh..',
      'rr......hhhhh.',
      '.rrllllbbbbbb.',
      '.dbbbdeebkbkkk',
      '.rbbbeebbkbk..',
      'rrdbbdbbbbbbb.',
      'rr.ddddddlll..',
      '....hyhyh.....',
      '....hhhhh.....',
      '..............',
    ]),
  },

  'g4-05': { // SUBMARLIN: a marlin, a submarine, and a very long nose
    draw(p, happy) {
      const n = ['#5a64c0', '#30387c', '#8f9cf0'], brass = ['#ffc84a', '#b87a24'], lamp = happy ? '#fff6a0' : '#8fe4ff', up = happy ? -1 : 0;
      over(p, (q) => q.poly([[36, 25], [45, 10], [44, 22], [42, 26], [45, 42], [36, 31]], n[1]));
      over(p, (q) => q.ellipse(42, 27, 1.8, 6, brass[0]).ellipse(42, 27, 1.6, 1.6, brass[1]));
      over(p, (q) => q.poly([[14, 16], [17, 6], [22, 9], [27, 7], [30, 11], [35, 12], [36, 19]], n[2]).line(18, 8, 18, 16, n[1]).line(24, 9, 24, 16, n[1]).line(30, 12, 30, 16, n[1]));
      over(p, (q) => q.poly([[17, 28], [2, 19], [2, 21], [10, 32]], brass[0]).line(3, 21, 12, 31, brass[1]));
      over(p, (q) => { ball(q, 24, 27, 16, 12.5, n); q.each((x, y, c) => { if (c && y > 32) q.set(x, y, x > 32 || y > 37 ? '#a8b4e0' : '#e0e8ff'); }); q.rect(35, 18, 1, 18, brass[0]); });
      for (const x of [14, 19, 24, 29, 33]) p.set(x, 34, brass[1]);
      over(p, (q) => q.ellipse(31, 25, 3.8, 3.8, brass[0]).ellipse(31, 25, 2.4, 2.4, lamp).set(30, 24, WH));
      over(p, (q) => q.poly([[21, 36], [31, 35], [33, 43], [28, 45], [22, 41]], n[1]));
      over(p, (q) => q.rect(27, 4 + up, 3, 11 - up, brass[0]).rect(23, 3 + up, 7, 4, brass[0]).rect(22, 3 + up, 2, 4, lamp).rect(29, 6, 1, 8, brass[1]));
      outlines(p);
      if (!happy) for (const x of [15, 25]) p.ellipse(x - 1, 24, 2.8, 3.4, WH);
      eyes(p, [14, 24], 24, happy, happy ? '#fff6a0' : K);
      cheeks(p, [12, 27], 29, '#c98bff');
      mouth(p, 18, 28, happy, happy ? K : '#e0e8ff');
      for (const [x, y, r] of happy ? [[5, 8, 2.6], [10, 4, 1.8], [5, 39, 2.4], [11, 43, 1.8], [38, 5, 2]] : [[6, 9, 2], [6, 40, 1.6]]) p.ring(x, y, r, r, '#a6e4ff', 1);
    },
    walk: little({ n: '#5a64c0', d: '#30387c', l: '#8f9cf0', y: '#ffc84a', w: '#e0e8ff', c: '#8fe4ff', b: '#b87a24' }, [], [
      '......yyc.....',
      '......y.......',
      '...llly.......',
      'd..nnnnnn.....',
      'dd.nnnnknk....',
      '.ydncnnknkyyy.',
      '.ydnnnnnnyyy..',
      '.ydwwwwww.....',
      'dd.wwwww......',
      'd...dd........',
      '..............',
    ], [
      '..............',
      '......yyc.....',
      '......y.......',
      '...llly.......',
      '.d.nnnnnn.....',
      '.d.nnnnknk....',
      'yddncnnknkyyy.',
      '..dnnnnnnyyy..',
      'yd.wwwwww.....',
      '.d.wwwww......',
      '.....dd.......',
    ]),
  },

  'g4-06': { // HYDROPOTAMUS: a hippo made of water
    draw(p, happy) {
      const w = ['#5fb4f8', '#2f74c8', '#c0e8ff'], deep = '#1f4c94', up = happy ? -1 : 0;
      p.ellipse(MID, 43, 21, 2.8, '#8fd0ff').ellipse(MID, 43, 14, 1.4, '#d8f2ff');
      ball(p, 29, 34, 14, 8.5, w);
      for (const x of [21, 37]) p.rect(x - 3, 36, 7, 8, x > 30 ? w[1] : w[0]);
      over(p, (q) => {
        pair(q, (r) => r.ellipse(11, 9, 3.6, 4, w[0]).ellipse(11, 9.5, 1.8, 2, w[2]), { [w[0]]: w[1] });
        ball(q, 22, 17 + up, 13.5, 11, w);
        if (happy) q.ellipse(21, 34, 13, 5, w[1]).ellipse(21, 32, 11, 4, deep).ellipse(21, 34, 7, 2.4, TONGUE);
        ball(q, 21, 27 + up, 15.5, happy ? 6 : 8.5, w);
      }, deep);
      for (const x of happy ? [13, 27] : []) p.rect(x, 31, 3, 3, WH);
      for (const [x, y, r] of [[34, 33, 1.8], [38, 30, 1.2], [31, 38, 1.4], [30, 14, 1.4]]) p.ring(x, y, r + 0.6, r + 0.6, w[2], 1);
      p.rect(11, 11, 4, 2, WH).rect(10, 13, 2, 2, WH);
      outlines(p);
      eyes(p, [15, 28], 16 + up, happy);
      cheeks(p, [10, 32], 22 + up);
      p.ellipse(16, 24 + up, 1.6, 1.4, deep).ellipse(26, 24 + up, 1.6, 1.4, deep);
      if (!happy) p.path([[11, 29], [14, 31], [28, 31], [31, 29]], deep).rect(15, 32, 2, 2, WH).rect(26, 32, 2, 2, WH);
      if (happy) for (const [x, y] of [[4, 8], [38, 5], [42, 13], [3, 19], [34, 10]]) p.rect(x, y, 2, 3, '#a6dcff').set(x, y - 1, '#a6dcff');
    },
    walk: little({ w: '#5fb4f8', d: '#2f74c8', l: '#c0e8ff', n: '#1f4c94' }, [
      '......w..w....',
      '.....wwwww....',
      '.....lwwwww...',
      '.wwwwwwkwkw...',
      'wwwwwwwkwkww..',
      'wwlwwwwwwwwww.',
      'wwwwwwwwwwnwn.',
      'dwwwwlwwwwwww.',
      'dwwwwwwnnnnnn.',
      'ddwwwwwwwwww..',
    ], [
      '.wwd..wwd.....',
      '.lll..lll.....',
    ], [
      '..wwd.wwd.....',
      '.llllllllll...',
    ]),
  },

  'g4-07': { // CRYOPTERYX: the first bird, and the coldest
    draw(p, happy) {
      const b = ['#7a6ad0', '#43367e', '#a89cf0'], ice = ['#c4f4ff', '#6fc0e4', WH], up = happy ? -8 : 0;
      over(p, (q) => { for (const [i, pts] of [[[30, 36], [44, 44], [36, 45]], [[31, 34], [46, 37], [40, 42]], [[31, 31], [45, 30], [41, 36]]].entries()) q.poly(pts, i % 2 ? ice[1] : ice[0]); });
      p.rect(17, 41, 3, 4, '#5a4a9c').rect(27, 41, 3, 4, '#5a4a9c').rect(14, 45, 7, 1, '#8fe4ff').rect(25, 45, 7, 1, '#8fe4ff');
      over(p, (q) => pair(q, (r) => {
        for (const [i, pts] of [[[14, 24], [3, 17 + up], [7, 27 + up * 0.6]], [[13, 26], [2, 25 + up], [7, 33 + up * 0.6]], [[14, 28], [4, 33 + up], [10, 38 + up * 0.5]]].entries()) r.poly([pts[0], pts[1], pts[2], [17, 33]], i % 2 ? ice[1] : ice[0]).line(...pts[0], ...pts[1], WH);
        r.poly([[13, 22], [9, 25 + up * 0.6], [12, 33], [17, 34]], b[0]);
      }, { [ice[0]]: '#9cdcf4', [ice[1]]: '#4c9cc8', [b[0]]: b[1] }));
      ball(p, 23, 32, 10.5, 10.5, b); p.ellipse(22, 34, 6.5, 7.5, ice[0]);
      for (const [x, y] of [[19, 31], [24, 33], [20, 36], [24, 38]]) p.rect(x, y, 2, 1, ice[1]);
      over(p, (q) => {
        for (const pts of [[[21, 9], [24, 1], [27, 9]], [[25, 9], [32, 2], [31, 11]], [[28, 11], [38, 7], [33, 15]]]) q.poly(pts, ice[0]).line(...pts[0], ...pts[1], WH);
        ball(q, 22, 16, 12.5, 10, b);
        q.poly([[14, 17], [6, 20], [5, 25], [14, 26], [22, 23]], b[2]);
      });
      outlines(p);
      if (!happy) for (const x of [16, 29]) p.ellipse(x, 14, 3, 3.6, '#c4f4ff');
      eyes(p, [16, 29], 14, happy, happy ? '#c4f4ff' : K);
      cheeks(p, [31], 19, '#ff8fd0');
      p.rect(8, 20, 1, 1, b[1]);
      if (happy) p.poly([[6, 23], [18, 23], [14, 28], [8, 28]], K).rect(9, 26, 5, 2, TONGUE);
      else p.path([[6, 23], [10, 24], [18, 22]], K);
      for (const x of [8, 11, 14]) p.set(x, happy ? 23 : 25, WH);
      if (happy) for (const [x, y] of [[4, 5], [42, 6], [12, 4]]) spark(p, x, y, '#dff8ff', 2);
    },
    walk: little({ b: '#7a6ad0', d: '#4c3f90', l: '#a89cf0', i: '#c4f4ff', j: '#6fc0e4', w: WH }, [
      '.....i.i......',
      '....iibbb.....',
      '...i.bbbbb....',
      '.....bbkbk....',
      '.....bbkbklll.',
      '.i...bbbbblll.',
      'iij..bbbbwkw..',
      '.iijibbiib....',
      'j.iijibiib....',
      'jjjiijbiib....',
      'i.jjjbbii.....',
    ], [
      '....d..d......',
      '....jj.jj.....',
    ], [
      '.....dd.......',
      '.....jjjj.....',
    ]),
  },

  'g4-08': { // PHOTOSPHINX: a sphinx who runs on sunlight
    draw(p, happy) {
      const s = ['#ffdc8a', '#cc9440', '#fff4cc'], g = ['#6fcf5a', '#2f8a44'], gold = ['#ffc83c', '#c8801c'], glow = happy ? '#fff1a0' : '#ffe27a';
      const rays = happy ? 21 : 19;
      for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; if (Math.sin(a) < 0.5) p.line(MID + Math.cos(a) * 12, 18 + Math.sin(a) * 12, MID + Math.cos(a) * rays, 19 + Math.sin(a) * Math.min(rays, 16), gold[0], 2); }
      p.ellipse(MID, 18, 16, 15.5, glow).ring(MID, 18, 16, 15.5, gold[0], 1.4);
      over(p, (q) => pair(q, (r) => { leaf(r, 14, 34, 3, 20 - (happy ? 3 : 0), 4, g); leaf(r, 14, 36, 2, 30 - (happy ? 3 : 0), 3.6, g); }));
      over(p, (q) => { ball(q, MID, 38, 13, 7.5, s); });
      over(p, (q) => pair(q, (r) => r.rect(11, 38, 9, 7, s[0]).ellipse(15, 43.5, 6, 2.6, s[0]).rect(13, 43, 1, 3, s[1]).rect(16, 43, 1, 3, s[1]), { [s[0]]: s[1], [s[1]]: '#a87430' }));
      over(p, (q) => {
        q.poly([[12, 12], [17, 6], [30, 6], [35, 12], [39, 32], [31, 34], [30, 24], [17, 24], [16, 34], [8, 32]], gold[0]);
        q.each((x, y, c) => { if (c && y > 8 && (y + Math.floor(Math.abs(x - 23.5) / 3)) % 4 < 2) q.set(x, y, '#2f9c6c'); });
        q.rect(13, 11, 22, 2, gold[0]);
      });
      over(p, (q) => ball(q, MID, 20, 10, 9, s));
      p.poly([[20, 30], [27, 30], [26, 35], [21, 35]], '#2f9c6c').rect(20, 32, 7, 1, gold[0]);
      leaf(p, 23.5, 11, 20, 3, 2.2, g); leaf(p, 24, 11, 28, 3, 2.2, g);
      outlines(p);
      eyes(p, [18, 29], 19, happy);
      if (!happy) p.rect(14, 19, 2, 1, '#2f6a48').rect(32, 19, 2, 1, '#2f6a48');
      cheeks(p, [16, 31], 23, '#ff9a5a');
      p.rect(22, 21, 4, 2, '#a8642c');
      mouth(p, MID, 24, happy);
      if (happy) for (const [x, y] of [[4, 5], [43, 5]]) spark(p, x, y, '#fff6c8', 2);
    },
    walk: little({ s: '#ffdc8a', d: '#cc9440', y: '#ffc83c', t: '#2f9c6c', g: '#6fcf5a', e: '#2f8a44' }, [
      '.......g.g....',
      '......yyyyy...',
      '.....ytttttt..',
      '..g..tysssss..',
      '.gg..ytsksks..',
      '.geg.tysksks..',
      'd.eggytsssss..',
      'd..egtyssss...',
      'dssssytss.....',
      '.ssssssss.....',
      '.dsssssss.....',
    ], [
      '.sd....sss....',
    ], [
      '..sd..sss.....',
    ]),
  },

  'g4-09': { // ARBOROS: a wooden snake with his own tail in his mouth
    draw(p, happy) {
      const bark = ['#9a6a48', '#5c3c30', '#c89468'], g = ['#6fcf5a', '#2f8a44'], v = '#a86ae0', turn = happy ? 0.25 : 0;
      const at = (a, r) => [MID + Math.cos(a) * r, 26 + Math.sin(a) * r * 0.98];
      over(p, (q) => {
        const pts = Array.from({ length: 15 }, (_, i) => at(-Math.PI * 0.62 - (i / 14) * Math.PI * 1.66, 15.6));
        tube(q, pts, bark[0], 5, 2);
        q.each((x, y, c) => { if (!c) return; const d = Math.hypot(x - 23.5, y - 26), a = Math.atan2(y - 26, x - 23.5); q.set(x, y, d > 17.6 || (d > 16 && (x + y) % 2 === 0) ? bark[1] : Math.sin(a * 9 + d * 0.8) > 0.88 ? bark[1] : d < 13 && (x + y) % 2 ? bark[2] : bark[0]); });
      });
      for (const [a, r, k] of [[2.7, 21, 1], [2.1, 21.4, 1], [1.4, 21, 1], [0.75, 21, 1], [0.1, 20, 1], [2.4, 9.4, -1], [1.1, 9.6, -1], [0.2, 10, -1]]) { const b = a + turn, [x0, y0] = at(b, 15.6 + 3 * k), [x1, y1] = at(b + 0.12, r); leaf(p, x0, y0, Math.min(44, Math.max(3, x1)), Math.min(44, y1), 2, g); }
      over(p, (q) => {
        pair(q, (r) => { tube(r, [[16, 7], [11, 5], [9, 2]], bark[2], 1.4, 0.8); });
        ball(q, MID, 13, 13, 10, bark);
        for (const [x, y] of [[14, 8], [31, 9], [23, 5]]) q.rect(x, y, 4, 1, bark[1]);
      });
      leaf(p, 11, 5, 5, 6, 1.8, g); leaf(p, 36, 5, 42, 6, 1.8, g);
      p.ellipse(23.5, 4, 2, 2, v);
      over(p, (q) => { tube(q, [[38, 21], [33, 21.5], [27, 20.5], [16, 19.5]], bark[1], 2.6, 1); leaf(q, 16, 19.5, 8, 16, 2.4, g); });
      outlines(p);
      if (!happy) for (const x of [17, 30]) p.ellipse(x, 12, 2.8, 3.4, '#e8d0ff');
      eyes(p, [17, 30], 12, happy, happy ? '#f0dcff' : K);
      cheeks(p, [13, 34], 16);
      p.rect(20, 17, 8, 1, K).rect(21, 18, 2, 2, WH).rect(25, 18, 2, 2, WH);
      if (happy) for (const [x, y] of [[23, 25], [18, 29], [28, 30]]) spark(p, x, y, v, 1);
    },
    walk: little({ b: '#9a6a48', d: '#6a4838', l: '#c89468', g: '#6fcf5a', e: '#2f8a44', v: '#e8d0ff' }, [], [
      '...g.bb.g...',
      '....bbbbb...',
      '...bbbkbkb..',
      'g.dbbbkbkb..',
      '.dd.bbbbbbdg',
      '.bb.....dbb.',
      '.bb......bbg',
      '.db......bb.',
      'gddb....bbd.',
      '..ddbbbbbd..',
      '...ddbbdd.g.',
      '....g.......',
    ], [
      '....gbb.g...',
      '..g.bbbbb...',
      '...bbbkbkb..',
      '..dbbbkbkb..',
      'gdd.bbbbbbd.',
      '.bb.....dbbg',
      '.bd......bb.',
      'gdb......bb.',
      '.dbb....bbd.',
      '..ddbbbbbdg.',
      '...dbbddd...',
      '.......g....',
    ]),
  },

  'g4-10': { // OMNIGRYPH: a griffin with a feather of every type
    draw(p, happy) {
      const gold = ['#ffd45a', '#c88a28', '#fff2b0'], w = ['#fbf6ec', '#ccc0d4', WH], lift = happy ? 2 : 0;
      const types = [['#ff8a3c', '#4f9dff', '#6fcf5a', '#ffe14a'], ['#a6f0ff', '#c8a888', '#a878e8', '#ffffff']];
      for (const side of [0, 1]) for (let i = 3; i >= 0; i--) over(p, (q) => {
        const m = (x) => (side ? 47 - x : x), [x, y] = [[9 - lift / 2, 5 - lift], [5, 12 - lift], [4, 20 - lift], [5, 28 - lift]][i];
        tube(q, [[m(17), 34], [m((17 + x) / 2 - 1), (34 + y) / 2], [m(x), y]], types[side][i], 2.6, 2.9);
        q.line(m(15), 32, m(x), y, side && i === 3 ? '#d8d0e8' : WH);
      });
      over(p, (q) => { tube(q, [[32, 41], [40, 43], [43, 38]], gold[1], 1.6, 1.2); q.ellipse(43, 37, 2.4, 3, '#ff7ad8'); });
      over(p, (q) => { ball(q, MID, 37, 11.5, 8.5, gold); q.poly([[15, 30], [32, 30], [29, 36], [27, 35], [24, 40], [20, 35], [18, 36]], w[0]); });
      over(p, (q) => pair(q, (r) => { r.ellipse(16, 43, 5, 3, gold[0]).rect(12, 44, 2, 2, w[0]).rect(15, 44, 2, 2, w[0]).rect(18, 44, 2, 2, w[0]); }, { [gold[0]]: gold[1] }));
      over(p, (q) => {
        pair(q, (r) => r.poly([[15, 16], [14, 6], [21, 10]], w[0]).poly([[16, 13], [15, 8], [18, 11]], gold[0]), { [w[0]]: w[1] });
        ball(q, MID, 20, 10.5, 9.5, w);
        q.poly([[13, 21], [11, 27], [15, 26], [15, 31], [20, 28]], w[0]).poly([[34, 21], [36, 27], [32, 26], [32, 31], [27, 28]], w[1]);
        q.poly([[18, 11], [23.5, 4], [29, 11], [23.5, 14]], gold[0]).poly([[24, 4], [29, 11], [24, 14]], gold[1]);
      });
      p.ellipse(MID, 9.5, 2, 2.4, '#8ffce0').set(23, 8, WH);
      outlines(p);
      eyes(p, [18, 29], 19, happy);
      cheeks(p, [16, 31], 24);
      p.poly([[19, 20], [28, 20], [28, 23], [24, happy ? 29 : 28], [19, 23]], gold[0]).poly([[24, 20], [28, 20], [28, 23], [24, 28]], gold[1]).rect(21, 21, 1, 1, '#8a5814');
      if (happy) { p.rect(22, 26, 4, 2, TONGUE).rect(22, 28, 4, 1, K); for (const [x, y] of [[23, 2], [4, 42], [43, 28]]) spark(p, x, y, '#fff6c8', x === 23 ? 1 : 2); }
    },
    walk: little({ y: '#ffd45a', d: '#c88a28', w: '#fbf6ec', e: '#ccc0d4', r: '#ff8a3c', b: '#4f9dff', g: '#6fcf5a', v: '#a878e8', c: '#a6f0ff', p: '#ff7ad8', s: '#ffe14a' }, [], [
      'rr......w.w...',
      'brr.....wyw...',
      'gbrr...wwwww..',
      '.gbrr..wwkwk..',
      '..gbbr.wwkwkyy',
      'p..ggbrwwwwyyd',
      'd...sgbwwww.d.',
      '.d.yysgyww....',
      '.dyyyyyyww....',
      '..dyyyyyy.....',
      '..yd...yd.....',
      '..yy...yy.....',
      '..............',
    ], [
      '........w.w...',
      '........wyw...',
      '.......wwwww..',
      '.......wwkwk..',
      'p......wwkwkyy',
      'd...rrrwwwwyyd',
      'd.rrrbbwwww.d.',
      '.dbbbggyww....',
      'gbbgggssww....',
      '.ggsssyyy.....',
      '...yd.yd......',
      '...yy.yy......',
      '..............',
    ]),
  },
};
