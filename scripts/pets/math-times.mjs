// The pets of the Tower of Times. They come in groups and rows, and the sums in their
// lines are true: CANDELZEBRA has two candlesticks of three, SCHOOLFISH is three rows of
// four, and HUNDRAGON's belly is ten rows of ten. How to draw a pet is in pets/README.md.
import { ball, cheeks, eyes, flame, K, leaf, little, MID, mouth, outlines, over, pair, PINK, spark, star, TONGUE, tube, WH } from './draw.mjs';

export default {
  'math-times-01': { // CRISSCROSS: a times sign made of light
    draw(p, happy) {
      const c = ['#ffd84a', '#e09a2c', '#fff6b8'], t = happy ? Math.PI / 4 - 0.12 : 0;
      over(p, (q) => {
        for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + (i * Math.PI) / 2 + t, r = happy ? 17 : 19.5; tube(q, [[MID, 24], [MID + Math.cos(a) * r, 24 + Math.sin(a) * r]], c[0], 7, 5); }
        q.shade(c[0], c[1], (x, y) => x + y > 62 || (x + y > 57 && (x + y) % 2 === 0));
        for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + (i * Math.PI) / 2 + t, r = happy ? 18 : 20.5; q.ellipse(MID + Math.cos(a) * r, 24 + Math.sin(a) * r, 2, 2, c[2]); }
        ball(q, MID, 24, 11.5, 10.5, c);
      }, '#8a4a14');
      outlines(p);
      eyes(p, [18, 29], 23, happy);
      cheeks(p, [15, 32], 27);
      mouth(p, MID, 27, happy);
      for (const [x, y] of happy ? [[6, 6], [41, 6], [6, 41], [41, 41]] : [[23, 4], [4, 24], [43, 24]]) spark(p, x, y, '#fff6b8', happy ? 2 : 1);
    },
    walk: little({ c: '#ffd84a', d: '#e09a2c', l: '#fff6b8' }, [
      '.lc.....cl.',
      'lccc...cccl',
      '.cccccccccc',
      '..cccccccc.',
      '..cclkcckc.',
      '..ccckcckc.',
      '..cccccccc.',
      '.cccccccdd.',
      'cccc...cddd',
    ], [
      'lcc.....ddl',
      '.lc.....dl.',
    ], [
      '.lcc...ddl.',
      '..lc...dl..',
    ]),
  },

  'math-times-02': { // PODNERS: three peas in one pod, in cowboy hats
    draw(p, happy) {
      const g = ['#8fdc5a', '#4c9c3c', '#d4f8a0'], pod = ['#4fae4c', '#267040', '#8ce07a'], hats = [['#b0703c', '#6c3c20'], ['#e0b080', '#a4703c'], ['#8a5638', '#50301c']];
      over(p, (q) => q.poly([[2, 22], [9, 28], [39, 28], [45, 20], [44, 32], [36, 41], [12, 41], [4, 33]], pod[1]));
      for (const [i, x, y, r] of [[0, 11, 25, 7.5], [2, 36, 25, 7.5], [1, 23.5, 24, 8.5]]) {
        const v = y - (happy ? [3, 5, 3][i] : 0), h = hats[i];
        over(p, (q) => ball(q, x, v, r, r, g));
        over(p, (q) => { const t = v - r + 1 - (happy ? [2, 1, 2][i] : 0); q.rect(x - 4, t - 5, 9, 6, h[0]).rect(x - 3, t - 6, 2, 1, h[0]).rect(x + 2, t - 6, 2, 1, h[0]).rect(x - 4, t - 1, 9, 2, h[1]).ellipse(x, t + 1.6, r, 1.6, h[0]); });
      }
      over(p, (q) => { q.poly([[2, 26], [12, 32], [35, 32], [45, 25], [43, 35], [35, 44], [13, 44], [5, 36]], pod[0]).shade(pod[0], pod[1], (x, y) => y > 41 || (x + y > 74) || (y > 39 && (x + y) % 2 === 0)); q.path([[5, 30], [13, 34], [34, 34], [42, 30]], pod[2]); });
      leaf(p, 4, 27, 3, 18, 2.2, pod);
      p.rect(14, 45, 6, 1, pod[1]).rect(28, 45, 6, 1, pod[1]);
      outlines(p);
      const lift = happy ? [3, 5, 3] : [0, 0, 0];
      eyes(p, [8, 14], 25 - lift[0], happy); eyes(p, [20, 27], 24 - lift[1], happy); eyes(p, [33, 39], 25 - lift[2], happy);
      mouth(p, MID, 28 - lift[1], happy);
      p.rect(10, 28 - lift[0], 3, 1, K).rect(35, 28 - lift[2], 3, 1, K);
      cheeks(p, [17, 30], 27 - lift[1]);
    },
    walk: little({ g: '#8fdc5a', p: '#4fae4c', d: '#267040', h: '#b0703c', i: '#e0b080', j: '#8a5638', l: '#8ce07a' }, [
      '.....ii.......',
      '.jj..ii..hh...',
      '.jj.iiii.hh...',
      'jjjjggggkhhhh.',
      '.ggkgkgkkgkk..',
      '.gkkgkgkggkkg.',
      'pgggggggggggpp',
      'lpppgggggppppp',
      '.pllllllllppd.',
      '..pppppppddd..',
    ], [
      '...dddddd.....',
      '...dd..dd.....',
    ], [
      '...dddddd.....',
      '.....dddd.....',
    ]),
  },

  'math-times-03': { // SQUARECROW: a crow who is a square
    draw(p, happy) {
      const c = ['#7a7c98', '#474864', '#b4b8d0'], up = happy ? -2 : 0;
      p.rect(15, 41, 3, 4, '#e0a03c').rect(29, 41, 3, 4, '#e0a03c').rect(12, 45, 8, 1, '#e0a03c').rect(27, 45, 8, 1, '#e0a03c');
      for (const [a, b] of [[17, 5], [22, 3], [27, 5]]) p.rect(a, b + up + 2, 3, 6, c[1]);
      if (happy) over(p, (q) => { q.rect(2, 13, 8, 8, c[1]).rect(37, 13, 8, 8, c[1]).rect(2, 13, 3, 3, c[0]).rect(42, 13, 3, 3, c[0]); });
      over(p, (q) => {
        q.rect(8, 10 + up, 31, 31, c[0]).shade(c[0], c[1], (x, y) => x > 34 || y > 36 + up || (x + y) % 2 === 0 && (x > 32 || y > 34 + up)).rect(9, 11 + up, 26, 1, c[2]).rect(9, 11 + up, 1, 24, c[2]);
        q.rect(16, 30 + up, 15, 10, c[2]);
        for (const y of [32, 35, 38]) for (const x of [17, 20, 23, 26, 29]) q.rect(x, y + up, 1, 1, c[0]);
      });
      if (!happy) over(p, (q) => { q.rect(4, 23, 8, 12, c[1]).rect(35, 23, 8, 12, c[1]).rect(4, 23, 2, 9, c[0]).rect(35, 23, 2, 9, c[0]); });
      outlines(p);
      p.rect(13, 16 + up, 7, 7, WH).rect(27, 16 + up, 7, 7, WH);
      eyes(p, [16, 30], 19 + up, happy);
      cheeks(p, [12, 34], 25 + up, '#ff8fa8');
      over(p, (q) => { q.rect(20, 22 + up, 7, 3, '#ffc83c').rect(20, 25 + up + (happy ? 1 : 0), 7, 2, '#d8842c'); if (happy) q.rect(21, 25 + up, 5, 1, TONGUE); });
      if (happy) for (const [x, y] of [[4, 6], [41, 6]]) p.rect(x, y, 2, 2, '#ffe14a');
    },
    walk: little({ c: '#7a7c98', d: '#474864', l: '#b4b8d0', o: '#ffc83c', w: WH }, [
      '...d.d.d...',
      '.lllllllll.',
      '.lccccwwwc.',
      '.lccccwkwc.',
      'dlccccwkwcooo',
      'dddccccccccoo',
      '.dddcccccc.',
      '.lddccllll.',
      '.lcccclclc.',
      '.dddddddld.',
    ], [
      '...o...o...',
      '...oo..oo..',
    ], [
      '....oo.....',
      '....oooo...',
    ]),
  },

  'math-times-04': { // CANDELZEBRA: two antlers of three candles each
    draw(p, happy) {
      const w = ['#fff4e4', '#d8c0b0', WH], s = '#4a3448', f = ['#ff5a2c', '#ffb02c', '#fff1a0'], br = ['#ffc83c', '#b8741c'], hot = happy ? 7 : 6;
      over(p, (q) => { q.rect(23, 32, 6, 1, s); ball(q, MID, 38, 10, 7, w); pair(q, (t) => t.poly([[12, 35], [20, 37], [13, 38]], s).poly([[12, 40], [20, 41], [13, 43]], s)); });
      over(p, (q) => pair(q, (r) => r.rect(15, 40, 6, 5, w[0]).rect(15, 43, 6, 2, s)));
      over(p, (q) => pair(q, (r) => { r.path([[18, 18], [12, 15], [12, 11]], br[0], 2).path([[5, 11], [5, 13], [8, 15], [15, 15], [19, 13], [19, 11]], br[0], 2); }, { [br[0]]: br[1] }));
      pair(p, (q) => { for (const x of [5, 12, 19]) q.rect(x - 1, 9, 3, 3, w[0]); });
      for (const x of [5, 12, 19, 28, 35, 42]) flame(p, x + 0.5, 9, 4, hot, f, 0);
      over(p, (q) => pair(q, (r) => r.ellipse(12, 23, 4, 2.6, w[0]).ellipse(12, 23, 2.4, 1.2, PINK)));
      over(p, (q) => {
        ball(q, MID, 27, 10.5, 9.5, w);
        q.ellipse(MID, 33, 7.5, 4.6, s).ellipse(MID, 32, 6, 2.4, '#6c5068');
        pair(q, (t) => t.poly([[16, 17], [21, 23], [19, 17]], s).poly([[12, 21], [17, 22], [13, 24]], s).poly([[12, 28], [16, 28], [13, 31]], s));
        q.poly([[22, 16], [26, 16], [24, 24]], s);
      });
      outlines(p);
      eyes(p, [18, 29], 25, happy);
      cheeks(p, [15, 32], 29);
      p.rect(20, 32, 2, 1, K).rect(26, 32, 2, 1, K);
      if (happy) p.rect(21, 34, 6, 2, TONGUE).rect(21, 33, 6, 1, K); else p.path([[21, 34], [23, 35], [26, 34]], '#e8c8d8');
    },
    walk: little({ w: '#fff4e4', s: '#4a3448', o: '#ff8a2c', y: '#ffe14a', b: '#ffc83c' }, [
      '..y.y.y.y.y...',
      '..o.o.o.o.o.o.',
      '..bbbbb.bbbbb.',
      '....b.....b...',
      '......wswww...',
      '......wwkwk...',
      's.....swkwkss.',
      '.wswswwwwwsss.',
      '.wswswswwsss..',
      '.wswswsww.....',
    ], [
      '..ww...ww.....',
      '..ss...ss.....',
    ], [
      '...ww.ww......',
      '...ss.ss......',
    ]),
  },

  'math-times-05': { // CERBERUFF: a puppy with three heads
    draw(p, happy) {
      const c = ['#8a7ad0', '#4c3c8c', '#c4b8f8'], y = ['#ffe14a', '#d89c2c'];
      over(p, (q) => tube(q, happy ? [[33, 38], [40, 36], [41, 30]] : [[33, 40], [40, 41], [42, 36]], c[1], 2.2, 1.4));
      over(p, (q) => { ball(q, MID, 35, 11.5, 10.5, c); q.ellipse(MID, 40, 6, 5, c[2]); });
      over(p, (q) => pair(q, (r) => r.ellipse(18, 44, 4, 2.2, c[0]), { [c[0]]: c[1] }));
      const head = (x, v, r) => {
        over(p, (q) => { ball(q, x, v, r, r - 0.8, c); q.ellipse(x, v + r * 0.45, r * 0.55, r * 0.38, c[2]); });
        over(p, (q) => { q.ellipse(x - r + 0.6, v - 1, 2, 4.2, c[1]); q.ellipse(x + r - 0.6, v - 1, 2, 4.2, c[1]); });
      };
      const hop = happy ? [-1, -1, -1] : [0, 0, 0];
      head(10.5, 24 + hop[0], 7.4); head(36.5, 24 + hop[2], 7.4); head(23.5, 17 + hop[1], 9.4);
      over(p, (q) => { q.rect(15, 28, 18, 3, y[1]).rect(15, 28, 18, 1, y[0]); q.ellipse(23.5, 32, 2.2, 2.2, y[0]); });
      bolt(p, 23.5);
      outlines(p);
      eyes(p, [19, 28], 16 + hop[1], happy); for (const x of [7, 13, 33, 39]) { if (happy) p.path([[x - 1, 22], [x, 21], [x + 1, 22]], K); else p.rect(x, 22, 1, 3, K); }
      p.rect(22, 19 + hop[1], 4, 2, K).rect(9, 26 + hop[0], 3, 1, K).rect(35, 26 + hop[2], 3, 1, K);
      cheeks(p, [16, 31], 20 + hop[1]);
      if (happy) { p.rect(22, 22, 4, 3, TONGUE).rect(9, 25, 3, 2, TONGUE).rect(35, 25, 3, 2, TONGUE).rect(9, 24, 3, 1, K).rect(35, 24, 3, 1, K).rect(22, 21, 4, 1, K); for (const x of [3, 43]) p.path([[x, 6], [x + 1, 9], [x - 1, 10], [x, 13]], y[0]); }
      else p.path([[21, 22], [22, 23], [25, 23], [26, 22]], K);
      function bolt(q, x) { q.poly([[x + 1, 5 + (happy ? -1 : 0)], [x - 2, 9 + (happy ? -1 : 0)], [x, 9 + (happy ? -1 : 0)], [x - 1, 13 + (happy ? -1 : 0)], [x + 3, 8 + (happy ? -1 : 0)], [x + 1, 8 + (happy ? -1 : 0)]], y[0]); }
    },
    walk: little({ c: '#8a7ad0', d: '#4c3c8c', l: '#c4b8f8', y: '#ffe14a' }, [
      '....dccccd....',
      '....dkckcd....',
      '.dcccclkkdccd.',
      '.dkckdclcdkkd.',
      '.dcckdcccdlkd.',
      'd.cclcccccclc.',
      'dd.cyyyyyyyc..',
      '.dcccccccc....',
      '..ccccllcc....',
      '..dcccllcc....',
    ], [
      '..cd...cd.....',
      '..cc...cc.....',
    ], [
      '...cd.cd......',
      '...cc.cc......',
    ]),
  },

  'math-times-06': { // MOOTIPLY: a night cow with times signs for spots
    draw(p, happy) {
      const c = ['#6c78b8', '#3a4280', '#a8b4e8'], m = ['#ffe9a0', '#d8b04c'], up = happy ? -3 : 0;
      const times = (q, x, y, n, k) => q.line(x, y, x + n, y + n, k, 2).line(x + n, y, x, y + n, k, 2);
      p.ellipse(35, 12, 9, 9, m[0]).ellipse(39, 9, 8, 8, null);
      over(p, (q) => { tube(q, [[13, 36 + up], [6, 35 + up], [5, 29 + up]], c[1], 1.4, 1); q.ellipse(5, 28 + up, 2, 2.4, m[0]); });
      for (const x of [13, 18, 27, 32]) over(p, (q) => q.rect(x, 38 + up, 4, happy ? 5 : 7, x % 2 ? c[0] : c[1]).rect(x, 42 + up + (happy ? -1 : 1), 4, 2, '#2c2a50'));
      over(p, (q) => { ball(q, 23.5, 34 + up, 13, 8.5, c); times(q, 13, 32 + up, 4, m[0]); times(q, 29, 34 + up, 4, m[0]); });
      over(p, (q) => q.ellipse(23.5, 41 + up, 3.5, 2, '#ff9fb8'));
      over(p, (q) => pair(q, (r) => r.poly([[16, 14 + up], [12, 11 + up], [13, 6 + up], [18, 12 + up]], '#f0e4d0')));
      over(p, (q) => pair(q, (r) => r.ellipse(10.5, 18 + up, 4, 2.4, c[1]).ellipse(10.5, 18 + up, 2, 1, PINK)));
      over(p, (q) => { ball(q, MID, 21 + up, 11, 10, c); times(q, 27, 13 + up, 4, m[0]); q.ellipse(MID, 27 + up, 8, 4.8, '#ffc0d0'); });
      outlines(p);
      eyes(p, [18, 29], 20 + up, happy);
      cheeks(p, [14, 33], 23 + up, '#ff8fb8');
      p.rect(20, 26 + up, 2, 2, '#b0506c').rect(26, 26 + up, 2, 2, '#b0506c');
      mouth(p, MID, 28 + up, happy);
      if (happy) for (const [x, y] of [[7, 44], [38, 45]]) p.rect(x, y, 5, 1, m[0]);
      for (const [x, y] of happy ? [[4, 6], [43, 24], [5, 17]] : [[5, 8], [43, 25]]) spark(p, x, y, m[0], 1);
    },
    walk: little({ c: '#6c78b8', d: '#3a4280', l: '#a8b4e8', y: '#ffe9a0', p: '#ffc0d0', h: '#f0e4d0' }, [
      '.......h..h...',
      '.......cccc...',
      'y.....dccccd..',
      'd.....cckckc..',
      '.d....cckckp..',
      '.cccccccpppp..',
      '.cycycccpkpk..',
      '.ccyccccpppp..',
      '.cycycccc.....',
      '.dccccccc.....',
    ], [
      '..cpp..cd.....',
      '..dd...dd.....',
    ], [
      '...ppccd......',
      '...dddd.......',
    ]),
  },

  'math-times-07': { // SCHOOLFISH: three rows of four, twelve fish in all
    draw(p, happy) {
      const rows = [['#4fa8f0', '#2464b0'], ['#ffd84a', '#d8942c'], ['#5fe0c0', '#2c9484']];
      const xs = [7, 18, 29, 40], ys = [11, 24, 37];
      ys.forEach((y, r) => xs.forEach((x, i) => {
        const v = y + (happy ? [-2, 2, 2, -2][(i + r) % 4] / 2 : [0, 1, 0, -1][(i + r) % 4]), c = rows[r];
        over(p, (q) => {
          q.poly([[x - 1, v], [x - 5, v - 4], [x - 4, v], [x - 5, v + 4]], c[1]);
          q.poly([[x - 1, v - 2], [x, v - 5], [x + 3, v - 2]], c[1]);
          q.ellipse(x + 1.5, v, 3.4, 3.4, c[0]).shade(c[0], c[1], (a, b) => b > v + 1.6);
        });
        p.set(x, Math.round(v) - 1, WH);
      }));
      outlines(p, K, '#fff');
      ys.forEach((y, r) => xs.forEach((x, i) => {
        const v = Math.round(y + (happy ? [-2, 2, 2, -2][(i + r) % 4] / 2 : [0, 1, 0, -1][(i + r) % 4]));
        if (happy) p.path([[x + 1, v], [x + 2, v - 1], [x + 3, v]], K).rect(x + 2, v + 1, 2, 1, '#ff5a72'); else p.rect(x + 2, v - 1, 1, 2, K).set(x + 4, v + 1, K);
      }));
      if (happy) for (const x of [11, 34]) p.path([[x, 3], [x - 1, 5], [x + 1, 5], [x, 7]], '#ffe14a');
    },
    walk: little({ b: '#4fa8f0', y: '#ffd84a', g: '#5fe0c0' }, [], [
      'b.bb.b.bb.b.bb',
      'bbbkbbbbkbbbbk',
      'b.bb.b.bb.b.bb',
      '..............',
      '.y.yy.y.yy....',
      '.yyykyyyyky...',
      '.y.yy.y.yy....',
      '..............',
      'g.gg.g.gg.g.gg',
      'gggkggggkggggk',
      'g.gg.g.gg.g.gg',
    ], [
      '..............',
      '.b.bb.b.bb....',
      '.bbbkbbbbkb...',
      '.b.bb.b.bb....',
      'y.yy.y.yy.y.yy',
      'yyykyyyykyyyyk',
      'y.yy.y.yy.y.yy',
      '..............',
      '.g.gg.g.gg....',
      '.gggkggggkg...',
      '.g.gg.g.gg....',
    ]),
  },

  'math-times-08': { // MULTIMAMMOTH: a mammoth on a mammoth on a mammoth
    draw(p, happy) {
      const sets = [['#8fb8e8', '#4c70b0', '#d0e8ff'], ['#b0d4f8', '#6c98d0', '#e8f6ff'], ['#d8f0ff', '#94bce4', WH]];
      const mam = (x, y, r, c) => {
        over(p, (q) => pair2(q, x, (u, s) => q.ellipse(u + s * r * 0.95, y - r * 0.05, r * 0.42, r * 0.55, c[1])));
        over(p, (q) => {
          ball(q, x, y, r, r * 0.86, c);
          q.ellipse(x, y - r * 0.78, r * 0.52, r * 0.34, c[1]);
          q.poly([[x - r * 0.62, y - r * 0.72], [x + r * 0.62, y - r * 0.72], [x + r * 0.5, y - r * 0.24], [x + r * 0.24, y - r * 0.46], [x, y - r * 0.14], [x - r * 0.24, y - r * 0.46], [x - r * 0.5, y - r * 0.24]], c[1]);
        });
        over(p, (q) => tube(q, happy ? [[x, y + r * 0.2], [x + r * 0.1, y + r * 0.8], [x + r * 0.6, y + r * 0.75]] : [[x, y + r * 0.2], [x, y + r * 0.7], [x - r * 0.24, y + r * 0.8]], c[0], r * 0.24, r * 0.16));
        over(p, (q) => pair2(q, x, (u, s) => tube(q, [[u + s * r * 0.38, y + r * 0.42], [u + s * r * 0.62, y + r * 0.86], [u + s * r * 1.02, y + r * 0.72], [u + s * r * 1.08, y + r * 0.34]], '#fff1c0', Math.max(0.9, r * 0.13), 0.6)));
      };
      const pair2 = (q, x, f) => { f(x, -1); f(x, 1); }, hop = happy ? 1 : 0;
      over(p, (q) => { q.rect(9, 38, 8, 7, sets[0][1]).rect(30, 38, 8, 7, sets[0][1]); for (const x of [10, 13, 31, 34]) q.rect(x, 43, 2, 2, sets[0][2]); });
      mam(MID, 33, 12.8, sets[0]);
      mam(MID, 17 - hop, 7.8, sets[1]);
      mam(MID, 8.6 - hop, 4, sets[2]);
      outlines(p);
      eyes(p, [17, 30], 31, happy);
      cheeks(p, [13, 34], 35);
      if (happy) { eyes(p, [20, 27], 15, true); p.rect(21, 8, 2, 1, K).rect(25, 8, 2, 1, K); }
      else { p.rect(19, 16, 1, 2, K).rect(28, 16, 1, 2, K).rect(21, 8, 1, 2, K).rect(26, 8, 1, 2, K); }
      for (const [x, y] of happy ? [[5, 9], [42, 9], [8, 19], [39, 19]] : [[7, 13], [40, 13]]) spark(p, x, y, '#fff1a0', happy ? 2 : 1);
    },
    walk: little({ a: '#8fb8e8', b: '#4c70b0', c: '#b0d4f8', d: '#6c98d0', w: '#d8f0ff', t: '#fff1c0' }, [
      '....www.......',
      '....wwkw......',
      '...dccccw.....',
      '...cccckcc....',
      '....cc.ctc....',
      '..bbbbbb..c...',
      '.babbbkaa.....',
      'baaabaakaa....',
      'baaabbaaaaa...',
      '.aaaabattaa...',
      '.aaaaaa.ta....',
    ], [
      '.aab.aab......',
      '.aab.aab......',
    ], [
      '..aabab.......',
      '..aabab.......',
    ]),
  },

  'math-times-09': { // FRACTALON: an eagle whose feathers are made of feathers
    draw(p, happy) {
      const c = ['#ffc83c', '#b8741c', '#fff1a0'], b = ['#8a5a34', '#543018', '#c08c54'], lift = happy ? -5 : 0;
      const plume = (q, x, y, a, n, k) => { const u = x + Math.cos(a) * n, v = y + Math.sin(a) * n; q.line(x, y, u, v, k[0], n > 9 ? 2 : 1); if (n < 3) return; for (const t of [0.4, 0.62, 0.84]) for (const s of [-1, 1]) plume(q, x + (u - x) * t, y + (v - y) * t, a + s * 0.75, n * 0.36, [k[1], k[1]]); };
      over(p, (q) => pair(q, (r) => {
        r.poly([[17, 28], [9, 13 + lift], [5, 11 + lift], [4, 19 + lift], [5, 26 + lift], [8, 32 + lift], [16, 37]], b[0]);
        for (const [a, n] of [[-2.1, 17.5], [-2.55, 14.5], [-3.02, 11.5], [-3.5, 9.5]]) plume(r, 16, 31 + lift * 0.4, a, n, c);
      }), '#543018');
      over(p, (q) => { q.poly([[18, 38], [14, 45], [20, 43], [23.5, 46], [27, 43], [33, 45], [29, 38]], c[1]); });
      over(p, (q) => { ball(q, MID, 33, 9, 9.5, b); for (const [x, y] of [[19, 33], [23.5, 33], [28, 33], [21, 37], [26, 37]]) q.poly([[x - 2, y], [x + 2, y], [x, y + 3]], c[0]); });
      p.rect(18, 43, 4, 2, '#ffa83c').rect(26, 43, 4, 2, '#ffa83c');
      over(p, (q) => { q.poly([[17, 13], [15, 5], [21, 8], [23.5, 3], [26, 8], [32, 5], [30, 13]], c[0]); ball(q, MID, 18, 10, 9, ['#fff8e4', '#e0c898', WH]); });
      outlines(p);
      eyes(p, [18, 29], 17, happy);
      if (!happy) p.line(15, 13, 19, 14, c[1]).line(32, 13, 28, 14, c[1]);
      cheeks(p, [15, 32], 21);
      p.poly([[20, 19], [27, 19], [26, 23], [23, happy ? 27 : 25], [22, 23]], '#ffa83c').rect(21, 21, 5, 1, '#b8641c');
      if (happy) for (const x of [4, 43]) p.path([[x, 34], [x + 1, 37], [x - 1, 38], [x, 41]], c[0]);
    },
    walk: little({ c: '#ffc83c', d: '#b8741c', b: '#8a5a34', e: '#543018', w: '#fff8e4', o: '#ffa83c' }, [
      '.......c.c....',
      '.......cwww...',
      'c.c....wwkwk..',
      '.ccc...wwkwko.',
      'c.ccc..wwwwoo.',
      '.cccccbbww.o..',
      '..cdccdbbb....',
      '.dbcdccdbc....',
      'd.dbbcdcbb....',
      'dd.dbbbcb.....',
    ], [
      '.....o..o.....',
      '.....oo.oo....',
    ], [
      '......oo......',
      '......ooo.....',
    ]),
  },

  'math-times-10': { // HUNDRAGON: a dragon with one hundred belly scales, ten by ten
    draw(p, happy) {
      const g = ['#4fc8a0', '#1f7a6c', '#b0f8d8'], y = ['#ffe9a0', '#e0a848'], lift = happy ? -4 : 0;
      over(p, (q) => pair(q, (r) => {
        r.poly([[13, 31], [9, 16 + lift], [3, 12 + lift], [2, 24 + lift], [5, 23 + lift], [5, 30 + lift], [8, 28 + lift], [10, 36]], g[1]);
        for (const [x, v] of [[4, 13], [3, 22], [6, 28]]) r.line(12, 32, x, v + lift, g[0]);
      }));
      over(p, (q) => tube(q, [[33, 41], [41, 43], [44, 37], [41, 33 + lift / 2]], g[0], 3, 1.2));
      over(p, (q) => pair(q, (r) => r.ellipse(9.5, 43.5, 4, 2.2, g[0]).rect(6, 44, 2, 1, WH).rect(9, 44, 2, 1, WH), { [g[0]]: g[1] }));
      over(p, (q) => { ball(q, MID, 34, 16, 13, g); q.rect(11, 38, 26, 7, g[0]).rect(34, 36, 4, 9, g[1]); });
      for (let r = 0; r < 10; r++) for (let i = 0; i < 10; i++) p.rect(14 + i * 2, 25 + r * 2, 2, 2, (r + i) % 2 ? y[1] : y[0]);
      p.rect(13, 25, 1, 20, '#17605a').rect(34, 25, 1, 20, '#17605a').rect(14, 45, 20, 1, '#17605a');
      over(p, (q) => pair(q, (r) => tube(r, [[17, 7], [14, 4], [15, 2.6]], y[0], 1.6, 0.8)));
      over(p, (q) => { q.poly([[20, 6], [23.5, 2], [27, 6]], y[1]); ball(q, MID, 14, 12.5, 9.5, g); q.ellipse(MID, 19, 7.5, 3.8, g[2]); });
      outlines(p);
      eyes(p, [17, 30], 13, happy);
      cheeks(p, [13, 34], 17);
      p.rect(20, 17, 2, 1, g[1]).rect(26, 17, 2, 1, g[1]);
      mouth(p, MID, 19, happy);
      if (happy) for (const [x, v] of [[5, 40], [42, 26]]) star(p, x, v, 3, '#ffe14a');
    },
    walk: little({ g: '#4fc8a0', d: '#1f7a6c', l: '#b0f8d8', y: '#ffe9a0', o: '#e0a848' }, [
      '.......y..y...',
      '.d.....gggg...',
      'ddd...ggkgkg..',
      'dgdd..ggkgkg..',
      'dgddd.ggggll..',
      '.dgddgggglll..',
      '..dgggyoyo....',
      'g..gggoyoy....',
      'gg.gggyoyo....',
      '.gggggoyoy....',
      '..ggggyoyo....',
    ], [
      '...gd..gd.....',
      '...gg..gg.....',
    ], [
      '....gdgd......',
      '....gggg......',
    ]),
  },
};
