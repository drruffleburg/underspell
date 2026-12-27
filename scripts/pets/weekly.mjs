// The pets of the week. Each one comes from a word on its week's list, but neither its
// name nor its line has one of those words in it, so a pet never gives a spelling away.
// How to draw a pet is in pets/README.md.
import { ball, bolt, cheeks, eyes, flame, heart, K, leaf, little, MID, mouth, outlines, over, pair, PINK, spark, star, TONGUE, tube, WH } from './draw.mjs';

/** Eyes that are fast asleep. */
const asleep = (p, xs, y, color = K) => { for (const x of xs) p.path([[x - 2, y], [x - 1, y + 1], [x + 1, y + 1], [x + 2, y]], color); };

export default {
  'week-01': { // SATURNIP: a turnip with rings, like Saturn
    draw(p, happy) {
      const w = ['#fff4ec', '#d8bccc', WH], pu = ['#c86ad8', '#8a3ca4', '#e8a4f0'], g = ['#6fcf5a', '#2f8a44'], ring = ['#ffd84a', '#d8902c'], tilt = happy ? 0.34 : 0.16;
      for (const [x, y, k] of [[13, 5, 3.4], [34, 5, 3.4], [23.5, 2, 3.8]]) leaf(p, 23.5, 15, x, y, k, g);
      const orbit = (q, front) => { for (let a = 0; a < Math.PI * 2; a += 0.012) { if (Math.sin(a) > 0 !== front) continue; for (const [r, c] of [[21.5, ring[1]], [20.5, ring[0]], [19.5, ring[0]], [18.5, '#fff1a0']]) { const x = Math.cos(a) * r, y = Math.sin(a) * r * 0.28; q.set(23.5 + x * Math.cos(tilt) + y * Math.sin(tilt), 29 - x * Math.sin(tilt) + y * Math.cos(tilt), c); } } };
      over(p, (q) => orbit(q, false));
      over(p, (q) => {
        tube(q, [[23.5, 40], [25, 43], [23, 45]], w[1], 1.6, 0.5);
        ball(q, MID, 26, 14.5, 14, w);
        q.each((x, y, c) => { const edge = 20 + Math.sin(x * 0.8) * 1.4; if (c && y < edge) q.set(x, y, c === w[1] ? pu[1] : c === w[2] ? pu[2] : pu[0]); });
      });
      over(p, (q) => orbit(q, true));
      outlines(p);
      eyes(p, [18, 29], 26, happy);
      cheeks(p, [15, 32], 30);
      mouth(p, MID, 29, happy);
      for (const [x, y] of happy ? [[4, 8], [42, 42], [8, 41], [43, 6]] : [[5, 10], [41, 41]]) spark(p, x, y, '#fff6c8', happy ? 2 : 1);
    },
    walk: little({ w: '#fff4ec', d: '#d8bccc', p: '#c86ad8', q: '#8a3ca4', g: '#6fcf5a', e: '#2f8a44', y: '#ffd84a', o: '#d8902c' }, [], [
      '....g.g.g....',
      '....gegeg....',
      '.....ggg.....',
      '...pppppq....',
      '..pppppppq.yy',
      '..wwwwkwkw.oy',
      '..wwwwkwkwyo.',
      'yyywwwwwyyo..',
      'oooyyyyyyo...',
      '...wwwwwd....',
      '.....wd......',
      '.............',
    ], [
      '.............',
      '....g.g.g....',
      '....gegeg....',
      '.....ggg.....',
      '...pppppq....',
      '..pppppppq...',
      'yywwwwkwkw...',
      'yowwwwkwkw.yy',
      '.oyywwwwwwyyo',
      '..ooyyyyyyoo.',
      '...wwwwwd....',
      '.....wd......',
    ]),
  },

  'week-02': { // KITMITT: a kitten who moved into a lost glove
    draw(p, happy) {
      const c = ['#ffcf9c', '#d8905c', '#fff0d8'], red = ['#e8485a', '#a42c48', '#ff8a90'], w = '#fff6f0', up = happy ? -2 : 0;
      over(p, (q) => {
        pair(q, (r) => r.poly([[11, 14 + up], [10, 2 + up], [20, 8 + up]], c[0]).poly([[13, 10 + up], [12, 6 + up], [16, 8 + up]], PINK), { [c[0]]: c[1] });
        ball(q, MID, 16 + up, 13.5, 11, c);
        for (const x of [19, 23, 27]) q.rect(x, 6 + up, 2, 4, c[1]);
        q.ellipse(MID, 21 + up, 6, 4, c[2]);
      });
      over(p, (q) => {
        tube(q, [[30, 41], [38, 37], [41, 30]], red[1], 4, 3.6);
        q.shade(red[1], red[0], (x, y) => x - y < 5 && x > 33);
      });
      over(p, (q) => {
        q.rect(9, 29, 25, 9, red[0]).ellipse(21.5, 37, 12.4, 8.4, red[0]);
        q.shade(red[0], red[1], (x, y) => x > 31 || y > 42 || (x > 29 && (x + y) % 2 === 0));
        q.rect(21, 33, 1, 11, w).line(17, 36, 25, 41, w).line(17, 41, 25, 36, w).rect(20, 34, 3, 1, w).rect(20, 42, 3, 1, w);
        for (const [x, y] of [[12, 34], [29, 34], [12, 41], [30, 41]]) q.set(x, y, w);
      });
      over(p, (q) => { q.rect(7, 25, 29, 6, w); for (let x = 7; x < 36; x++) if (x % 3 === 0) q.rect(x, 26, 1, 4, '#d8c8c8'); });
      over(p, (q) => pair(q, (r) => (happy ? tube(r, [[12, 25], [7, 20], [6, 15]], c[0], 2.2, 2.6) : r.ellipse(14, 25, 3.4, 3, c[0]).rect(13, 26, 1, 2, c[1])), { [c[0]]: c[1] }));
      outlines(p);
      eyes(p, [17, 30], 15 + up, happy);
      cheeks(p, [13, 34], 19 + up);
      p.rect(22, 18 + up, 4, 1, '#ff7a9c').rect(23, 19 + up, 2, 1, '#ff7a9c');
      mouth(p, MID, 20 + up, happy);
      if (happy) for (const [x, y] of [[4, 6], [43, 7], [43, 19]]) { spark(p, x, y, '#dff6ff', 2).set(x, y, WH); }
    },
    walk: little({ c: '#ffcf9c', d: '#d8905c', l: '#fff0d8', r: '#e8485a', e: '#a42c48', w: '#fff6f0', p: '#ff7a9c' }, [
      '..c....c....',
      '..cc..cc....',
      '..cdcdcc....',
      '..ccckcck...',
      '..ccckcck...',
      '..cccllpl...',
      '.wwwwwwwww..',
      '.wwwwwwwww..',
      '..rrrrrrr.rr',
      '..erwrwrrrrr',
      '..errwrrrrr.',
    ], [
      '..erwrwrr...',
      '...eerrr....',
    ], [
      '.erwrwrrr...',
      '..eerrr.....',
    ]),
  },

  'week-03': { // UNWRAPTOR: a little raptor who opens every gift
    draw(p, happy) {
      const y = ['#ffd45a', '#c8842c', '#fff0b0'], box = ['#8f6ae8', '#583a9c', '#b89cff'], rib = '#ff6f9f', ribD = '#c23f70', up = happy ? -2 : 0;
      ball(p, MID, 27, 9, 8, y); p.ellipse(MID, 28, 5, 6, '#fff6d8');
      over(p, (q) => {
        ball(q, 24, 17 + up, 11.5, 9.5, y);
        ball(q, 16, 21 + up, 10, 6, y);
        q.shade(y[0], '#e8782c', (x, v) => x > 27 && (v - x * 0.6) % 6 < 2);
      });
      const lid = happy ? 1 : 4;
      over(p, (q) => {
        q.rect(13, lid + 5, 22, 5, box[0]).rect(29, lid + 5, 6, 5, box[1]).rect(13, lid + 5, 22, 1, box[2]).rect(22, lid + 5, 4, 5, rib);
        if (!happy) q.ellipse(19.5, lid + 1.6, 3.6, 2.6, rib).ellipse(28.5, lid + 1.6, 3.6, 2.6, ribD).rect(23, lid + 1, 2, 3, WH);
        else q.ellipse(19.5, lid + 3, 3.6, 2, rib).ellipse(28.5, lid + 3, 3.6, 2, ribD);
      });
      over(p, (q) => { q.rect(5, 31, 37, 14, box[0]).rect(35, 31, 7, 14, box[1]).rect(5, 31, 37, 2, box[2]).rect(20, 31, 7, 14, rib).rect(25, 31, 2, 14, ribD); for (const [x, v] of [[9, 36], [15, 41], [31, 36], [37, 41], [10, 42], [30, 42]]) q.rect(x, v, 2, 2, '#ffe14a'); });
      over(p, (q) => pair(q, (r) => { tube(r, happy ? [[14, 28], [8, 25], [6, 20]] : [[15, 28], [12, 28], [11, 31]], y[0], 1.6); }, { [y[0]]: y[1] }));
      for (const x of happy ? [] : [9, 11, 13, 34, 36, 38]) p.rect(x, 32, 1, 2, WH);
      outlines(p);
      if (happy) { p.poly([[7, 23 + up], [25, 23 + up], [20, 29 + up], [10, 29 + up]], K).poly([[10, 27 + up], [20, 27 + up], [19, 29 + up], [11, 29 + up]], TONGUE); for (const x of [8, 12, 16, 20]) p.rect(x, 23 + up, 2, 1, WH).set(x, 24 + up, WH); }
      else { p.path([[7, 24], [10, 25], [21, 25], [25, 23]], '#8a4c14'); for (const x of [11, 15, 19]) p.rect(x, 26, 1, 1, WH); }
      eyes(p, [15, 28], 17 + up, happy);
      cheeks(p, [12, 31], 21 + up, '#ff9a6a');
      p.rect(8, 19 + up, 1, 1, y[1]).rect(11, 19 + up, 1, 1, y[1]);
      if (happy) for (const [x, v, c] of [[4, 8, rib], [42, 9, '#5fe0e0'], [40, 21, '#ffe14a'], [3, 16, '#5fe0e0'], [44, 26, rib]]) p.rect(x, v, 2, 2, c);
    },
    walk: little({ y: '#ffd45a', d: '#c8842c', b: '#8f6ae8', e: '#583a9c', r: '#ff6f9f', w: '#fff6d8', o: '#e8782c' }, [
      '....bbrrbb....',
      '....bbrrbb....',
      '...oyyyyyy....',
      '...yoyykyk....',
      '...yyyykykyyy.',
      '...oyyyyyyyyy.',
      'd...yyyywkwk..',
      'dd..oyyy......',
      '.dyyyyyyyy....',
      '..yyoyyw.y....',
      '...dyyyw......',
    ], [
      '...dd..yy.....',
      '..d....yyy....',
    ], [
      '....yydd......',
      '....yyyd......',
    ]),
  },

  'week-04': { // PETALOPE: an antelope whose antlers bloom
    draw(p, happy) {
      const f = ['#e0b07c', '#a87448', '#f8dcb4'], cream = '#fff4e0', pk = ['#ff9fc0', '#d8608c', '#ffd4e2'], wood = '#8a5a3c', g = ['#6fcf5a', '#2f8a44'];
      ball(p, MID, 38, 10, 7.5, f);
      pair(p, (q) => q.rect(16, 40, 5, 6, f[0]).rect(16, 44, 5, 2, '#5c3828'), { [f[0]]: f[1] });
      p.poly([[17, 31], [30, 31], [24, 42]], cream);
      over(p, (q) => pair(q, (r) => { tube(r, [[19, 18], [15, 11], [10, 8]], wood, 1.4, 1); tube(r, [[15, 11], [16, 6], [19, 4]], wood, 1.2, 0.8); }));
      const bloom = (q, x, y, k) => { for (let i = 0; i < 5; i++) q.ellipse(x + Math.cos(i * 1.257 - 1.57) * k * 0.62, y + Math.sin(i * 1.257 - 1.57) * k * 0.62, k * 0.55, k * 0.55, i > 2 ? pk[2] : pk[0]); q.ellipse(x, y, k * 0.3, k * 0.3, '#ffe14a'); };
      const k = happy ? 5.4 : 4.6;
      over(p, (q) => { for (const [x, y] of [[9, 9], [38, 9], [18.5, 7], [28.5, 7]]) bloom(q, x, y, k); }, pk[1]);
      leaf(p, 13, 11, 8, 15, 1.8, g); leaf(p, 34, 11, 39, 15, 1.8, g);
      over(p, (q) => {
        pair(q, (r) => r.poly([[13, 21], [3, 18], [5, 25], [13, 27]], f[0]).poly([[12, 22], [6, 20], [7, 24], [12, 25]], PINK), { [f[0]]: f[1] });
        ball(q, MID, 24, 12, 10, f);
        q.ellipse(MID, 29, 7.5, 5, cream).rect(22, 15, 4, 7, cream);
      });
      for (const [x, y] of [[15, 37], [32, 37], [31, 41]]) p.rect(x, y, 2, 1, cream);
      outlines(p);
      eyes(p, [17, 30], 23, happy);
      cheeks(p, [14, 33], 27);
      p.rect(22, 26, 4, 2, happy ? '#ff5a72' : '#5c3828');
      mouth(p, MID, 29, happy);
      if (happy) for (const [x, y] of [[4, 32], [42, 31], [6, 39], [40, 38], [2, 14]]) p.rect(x, y, 2, 1, pk[0]).set(x + 1, y + 1, pk[2]);
    },
    walk: little({ f: '#e0b07c', d: '#a87448', c: '#fff4e0', p: '#ff9fc0', q: '#d8608c', w: '#8a5a3c', g: '#6fcf5a', y: '#ffe14a', h: '#5c3828' }, [
      '...pp..pp.p...',
      '...pyppyppyp..',
      '....ppgpp.p...',
      '.....w..w.....',
      '....fffff.....',
      '...ffffkfk....',
      '.....ffkfkc...',
      '.....ffffch...',
      'c....cccc.....',
      'ffffffcc......',
      'dffcffff......',
      '.fffffff......',
    ], [
      '.fd...fd......',
    ], [
      '..fd.fd.......',
    ]),
  },

  'week-05': { // GOURDILLA: a gorilla grown in a patch
    draw(p, happy) {
      const o = ['#ff9a3c', '#c8541c', '#ffc47c'], dk = ['#4c7a44', '#2a4c34', '#7cac5c'], face = '#ffd8a0', stem = ['#8fb04a', '#4c6c2c'];
      p.rect(14, 38, 8, 7, dk[1]).rect(26, 38, 8, 7, dk[1]);
      over(p, (q) => { for (const [x, rx, c] of [[12, 8, 1], [35, 8, 1], [17, 8, 0], [30, 8, 0], [23.5, 7, 0]]) ball(q, x, 31, rx, 11.5, c ? [o[1], '#9c3c14'] : o); q.line(20, 22, 18, 41, o[1]).line(27, 22, 29, 41, o[1]); });
      over(p, (q) => pair(q, (r) => { tube(r, happy ? [[9, 24], [5, 17], [8, 10]] : [[9, 24], [5, 32], [7, 41]], dk[0], 3.4, 3.8); if (!happy) r.rect(4, 43, 7, 2, dk[2]); }, { [dk[0]]: dk[1], [dk[2]]: dk[0] }));
      tube(p, [[24, 7], [25, 4], [29, 3]], stem[0], 2, 1.4); p.rect(26, 2, 4, 1, stem[1]);
      over(p, (q) => { ball(q, MID, 17, 12.5, 11, dk); q.ellipse(18.5, 16, 5.6, 5, face).ellipse(28.5, 16, 5.6, 5, face).ellipse(MID, 22, 9, 5.4, face); });
      leaf(p, 22, 7, 13, 5, 2.6, ['#6fcf5a', '#2f8a44']);
      outlines(p);
      eyes(p, [18, 29], 16, happy);
      cheeks(p, [15, 32], 20, '#ff8a6a');
      p.rect(21, 20, 2, 1, '#8a4c24').rect(25, 20, 2, 1, '#8a4c24');
      mouth(p, MID, 22, happy);
      p.poly([[17, 32], [20, 29], [22, 33]], '#5c2410').poly([[26, 33], [28, 29], [31, 32]], '#5c2410').poly([[16, 35], [32, 35], [28, 39], [20, 39]], '#5c2410').rect(20, 35, 2, 2, o[0]).rect(26, 35, 2, 2, o[0]);
      if (happy) { p.shade('#5c2410', '#ffe14a', () => true); for (const [x, y] of [[14, 3], [36, 3], [43, 24], [3, 25]]) p.rect(x, y, 2, 2, '#ffb02c'); }
    },
    walk: little({ o: '#ff9a3c', d: '#c8541c', g: '#4c7a44', e: '#2a4c34', f: '#ffd8a0', s: '#8fb04a', l: '#6fcf5a' }, [
      '......ls....',
      '....ggggg...',
      '...ggggggg..',
      '...ggfkfkf..',
      '...ggfkfkf..',
      '..gggfffff..',
      '.odgggffg...',
      'oododoodoo..',
      'oododoodgg..',
      'dododoodgg..',
      'dododooegg..',
    ], [
      '.dododo.gg..',
      '.ee.ee..ggg.',
    ], [
      '.dododogg...',
      '..eee..ggg..',
    ]),
  },

  'week-06': { // REDODO: a dodo who came back for another go
    draw(p, happy) {
      const g = ['#a89cb0', '#6a5e78', '#d8d0dc'], face = '#f4e0cc', beak = ['#ffc05a', '#c87c2c', '#ffe6a8'], up = happy ? -7 : 0;
      p.rect(17, 41, 3, 4, '#e0902c').rect(28, 41, 3, 4, '#e0902c').rect(14, 45, 7, 1, '#e0902c').rect(27, 45, 7, 1, '#e0902c');
      over(p, (q) => { for (const [x, y] of [[41, 22], [44, 27], [40, 18]]) ball(q, x - 1, y + 2, 3.4, 3.4, ['#f4ecf4', '#c8bccc']); });
      ball(p, 25, 32, 15, 11, g); p.ellipse(22, 36, 9, 6.5, g[2]);
      over(p, (q) => { tube(q, [[28, 31], [32, 31 + up * 0.6], [35, 34 + up * 1.6]], g[1], 3.4, 1.6); q.ellipse(35, 35 + up * 1.7, 1.4, 1.8, WH); });
      over(p, (q) => { ball(q, 19, 16, 12.5, 11.5, g); q.ellipse(16, 18, 9.6, 8.4, face); });
      tube(p, [[20, 6], [22, 3], [26, 3]], g[1], 1); tube(p, [[18, 6], [17, 3], [14, 2]], g[0], 1);
      over(p, (q) => {
        q.poly([[9, 21], [18, 21], [16, happy ? 28 : 25], [10, happy ? 28 : 25]], beak[1]);
        if (happy) q.rect(11, 23, 5, 3, TONGUE);
        q.poly([[17, 16], [19, 20], [17, 22], [11, 21], [9, 24], [9, 29], [6, 32], [5, 28], [2, 26], [2, 20], [5, 16], [10, 15]], beak[0]).shade(beak[0], '#8a5a34', (x, y) => y > 25 && x < 10).rect(5, 17, 6, 1, beak[2]).rect(4, 19, 1, 4, beak[2]);
      });
      outlines(p);
      eyes(p, [11, 24], 13, happy);
      cheeks(p, [25], 18);
      p.rect(9, 18, 2, 1, '#8a5420');
      if (happy) { for (const [x, y] of [[36, 6], [42, 10], [4, 7]]) spark(p, x, y, '#ffe14a', 2); }
    },
    walk: little({ g: '#a89cb0', d: '#6a5e78', l: '#d8d0dc', f: '#f4e0cc', b: '#ffc05a', o: '#c87c2c', w: '#f4ecf4', r: '#e0902c' }, [
      '......dd......',
      '.....ggggg....',
      '.....gffff....',
      '.....gfkfk....',
      '.....gfkfkbbb.',
      '.....gfffbbbbb',
      'ww...ggffoo.bb',
      'wwgggggggg..o.',
      '.ggdddgglg....',
      '.ggddggllg....',
      '..ggggglg.....',
    ], [
      '...r...r......',
      '...rr..rr.....',
    ], [
      '....rr........',
      '....rrrr......',
    ]),
  },

  'week-07': { // NEVERMORSEL: a bird with a poem to say, once he has finished eating
    draw(p, happy) {
      const k = ['#4a4278', '#282248', '#7a6eb8'], gold = '#ffd84a', up = happy ? 1 : 0;
      p.rect(18, 42, 3, 3, '#8a86a8').rect(27, 42, 3, 3, '#8a86a8').rect(15, 45, 7, 1, '#8a86a8').rect(26, 45, 7, 1, '#8a86a8');
      p.poly([[30, 36], [44, 42], [42, 45], [37, 44], [29, 42]], k[1]);
      over(p, (q) => pair(q, (r) => r.poly(up ? [[13, 25], [5, 13], [2, 15], [4, 20], [2, 22], [5, 26], [4, 29], [9, 32], [14, 35]] : [[12, 22], [6, 29], [6, 39], [9, 37], [11, 41], [14, 37], [16, 30]], k[0]), { [k[0]]: k[1] }), '#161030');
      ball(p, MID, 31, 11.5, 12, k);
      ball(p, MID, 16, 14, 11.5, k);
      p.poly([[17, 7], [15, 1], [22, 4], [25, 1], [28, 6]], k[0]);
      over(p, (q) => q.poly([[14, 26], [33, 26], [29, 39], [24, 41], [18, 39]], WH).shade(WH, '#d0cce0', (x, y) => x > 27 || y > 38).rect(17, 29, 13, 1, '#e8485a').rect(18, 32, 11, 1, '#e8485a'));
      outlines(p);
      for (const x of [16, 31]) if (!happy) p.ellipse(x, 14, 3.4, 4, '#ffe9a0');
      eyes(p, [16, 31], 14, happy, happy ? '#ffe9a0' : K);
      cheeks(p, [12, 35], 19, '#c98bff');
      if (happy) p.poly([[20, 21], [28, 21], [26, 27], [22, 27]], K).rect(22, 24, 4, 2, TONGUE);
      p.poly([[19, 15], [28, 15], [29, 19], [24, 24], [18, 19]], gold).poly([[24, 15], [28, 15], [29, 19], [24, 24]], '#d8902c');
      if (!happy) over(p, (q) => { for (let i = 0; i < 15; i++) q.rect(17 + i, 21 + Math.round(Math.sin(i * 0.9)), 1, 4, '#e8605a').rect(17 + i, 22 + Math.round(Math.sin(i * 0.9)), 1, 1, '#ffd0b8'); });
      else for (const [x, y] of [[4, 5], [41, 4], [44, 12]]) p.rect(x, y, 2, 2, '#e8605a').set(x + 1, y, '#ffd0b8');
    },
    walk: little({ k: '#5a5190', d: '#3a3268', l: '#7a6eb8', y: '#ffd84a', e: '#ffe9a0', x: K, w: WH, r: '#e8485a', b: '#e8605a', g: '#8a86a8' }, [
      '.....k.k....',
      '....kkkkk...',
      '...kklkkkk..',
      '...kkkkexk..',
      '...kkkkexyy.',
      '...kkkkkkyyy',
      '...kkkkkbbb.',
      '..kkkkwwwk..',
      '.dkkkkrrrk..',
      '.ddkkkwwwk..',
      'dddkkkkrk...',
      'dd..kkkk....',
    ], [
      'd...g..gg...',
    ], [
      'd....gggg...',
    ]),
  },

  'week-08': { // BARKANEER: a dog who went to sea
    draw(p, happy) {
      const f = ['#d8a870', '#94683c', '#f8d8a8'], navy = ['#3c6cc0', '#24407c', '#7fa8ec'], red = ['#e8485a', '#a42c48'], gold = '#ffd84a', up = happy ? -5 : 0;
      tube(p, [[33, 40], [41, 38], [43, 31 + up]], f[1], 2, 1.4);
      ball(p, MID, 38, 11.5, 8, navy);
      p.poly([[20, 31], [28, 31], [26, 45], [22, 45]], WH).rect(20, 38, 8, 2, '#5c3828').rect(22, 37, 4, 4, gold).rect(23, 38, 2, 2, '#5c3828');
      pair(p, (q) => q.ellipse(17, 44, 5, 2.2, f[0]), { [f[0]]: f[1] });
      over(p, (q) => {
        pair(q, (r) => r.poly([[12, 13], [6, 15 + up], [3, 23 + up], [6, 29 + up], [11, 27 + up * 0.5], [13, 22]], f[1]));
        ball(q, MID, 20, 13, 11, f);
        q.ellipse(MID, 26, 7.5, 5, f[2]);
      });
      over(p, (q) => { q.poly([[9, 15], [12, 6], [20, 3], [29, 3], [36, 6], [39, 15], [24, 13]], red[0]).shade(red[0], red[1], (x, y) => x > 32 || y > 13); for (const [x, y] of [[16, 8], [23, 6], [30, 8], [20, 11], [27, 11], [34, 11], [13, 12]]) q.rect(x, y, 2, 2, WH); q.poly([[38, 12], [44, 9], [43, 13], [45, 17], [39, 15]], red[1]); });
      over(p, (q) => q.ellipse(6, 28 + up, 2, 2, gold));
      outlines(p);
      eyes(p, [17], 20, happy);
      p.line(24, 14, 35, 24, K).ellipse(30, 20, 4, 3.8, K).set(28, 18, '#5a5a7c').set(29, 18, '#5a5a7c');
      cheeks(p, [13, 34], 25);
      p.rect(21, 23, 6, 2, K).rect(22, 25, 4, 1, K).set(22, 23, '#8a7a9c');
      mouth(p, MID, 27, happy);
      if (happy) { p.rect(3, 6, 6, 2, '#fff4dc').ellipse(3, 5.5, 1.4, 1.4, '#fff4dc').ellipse(3, 8, 1.4, 1.4, '#fff4dc').ellipse(9, 5.5, 1.4, 1.4, '#fff4dc').ellipse(9, 8, 1.4, 1.4, '#fff4dc'); spark(p, 42, 4, gold, 2); }
    },
    walk: little({ f: '#d8a870', d: '#94683c', l: '#f8d8a8', b: '#3c6cc0', e: '#24407c', r: '#e8485a', w: WH, y: '#ffd84a' }, [
      '....rrwrr.....',
      '.r.rrwrrwrr...',
      '..rrrrrrrrrr..',
      '...ddffffff...',
      '...ddffkfkkk..',
      '...ddffkfkk...',
      '...ddffflllk..',
      'd...ffffllll..',
      'dd..bbwwbb....',
      '.dbbbbbbwb....',
      '..bbbbyybb....',
      '..ebbbbbbb....',
    ], [
      '..ff....ff....',
    ], [
      '...ff..ff.....',
    ]),
  },

  'week-09': { // CRABRIGHT: a hermit crab who lives in a lighthouse
    draw(p, happy) {
      const c = ['#ff7a5a', '#c23c38', '#ffb08c'], gold = '#ffe14a', beam = happy ? '#fff6b8' : null, up = happy ? -6 : 0;
      if (beam) p.poly([[18, 7], [2, 2], [2, 15]], beam).poly([[31, 7], [45, 2], [45, 15]], beam);
      over(p, (q) => {
        q.poly([[17, 12], [31, 12], [36, 36], [12, 36]], '#f8f4ff').shade('#f8f4ff', '#c4bcd8', (x, y) => x > 27 + (y - 12) * 0.2);
        for (const y of [15, 24]) q.each((x, v, col) => { if (col && v >= y && v < y + 5) q.set(x, v, col === '#c4bcd8' ? '#a82c48' : '#e8485a'); });
        q.rect(22, 21, 4, 3, '#3a3a5c');
      });
      over(p, (q) => q.rect(15, 11, 18, 2, '#3a4a7c').rect(18, 5, 12, 6, happy ? gold : '#ffe9a0').rect(23, 5, 2, 6, '#fff6d8').poly([[16, 5], [24, 1], [32, 5]], '#e8485a').rect(16, 4, 16, 1, '#a82c48'));
      over(p, (q) => pair(q, (r) => { for (const [x0, x1, y1] of [[13, 5, 41], [15, 9, 44], [18, 14, 45]]) tube(r, [[x0, 37], [x1 + 2, 38], [x1, y1]], c[1], 1.4, 0.8); }));
      over(p, (q) => pair(q, (r) => { tube(r, [[13, 35], [7, 33 + up * 0.5], [6, 28 + up]], c[0], 1.8); r.ellipse(6.5, 25 + up, 4.4, 4.8, c[0]).poly([[5, 20 + up], [9, 20 + up], [7, 25 + up]], null); }, { [c[0]]: c[1] }));
      over(p, (q) => ball(q, MID, 36, 12.5, 7.5, c));
      outlines(p);
      eyes(p, [18, 29], 35, happy);
      cheeks(p, [15, 32], 39, '#ffd0c0');
      mouth(p, MID, 38, happy);
    },
    walk: little({ c: '#ff7a5a', d: '#c23c38', w: '#f8f4ff', r: '#e8485a', y: '#ffe14a', n: '#3a4a7c' }, [
      '....rr......',
      '...rrrr.....',
      '...yyyy.....',
      '...nnnn.....',
      '...rrrr..c.c',
      '...wwww..ccc',
      '..rrrrrr..c.',
      '..wwwwww..c.',
      '..rrcccccc..',
      '.wwccckckc..',
      '...ccckckc..',
      '...dcccccc..',
    ], [
      '..d.d..d.d..',
    ], [
      '...d.dd.d...',
    ]),
  },

  'week-10': { // RACCROOK: a raccoon who only wants your socks
    draw(p, happy) {
      const g = ['#9c98b4', '#5e5a7c', '#c8c4dc'], mask = '#332c50', sack = ['#c8a070', '#8a6540', '#e8cc9c'], w = '#f4f0ff';
      over(p, (q) => { tube(q, [[14, 41], [7, 41], [5, 34], [6, 29]], g[0], 3, 3.4); q.shade(g[0], mask, (x, y) => y < 40 && Math.floor((y + 1) / 3) % 2 === 0); });
      ball(p, 21, 37, 10.5, 8.5, g); p.ellipse(20, 39, 6, 6, w);
      for (const x of [14, 27]) p.ellipse(x, 44, 4, 2, mask);
      const up = happy ? -3 : 0;
      over(p, (q) => { ball(q, 37, 31 + up, 8.5, 10, sack); q.poly([[33, 22 + up], [41, 22 + up], [43, 17 + up], [37, 19 + up], [31, 17 + up]], sack[0]).rect(33, 21 + up, 9, 2, '#8a3c3c'); q.rect(35, 28 + up, 5, 5, sack[1]).rect(36, 29 + up, 5, 5, '#e8785a').rect(35, 34 + up, 7, 3, sack[1]); });
      over(p, (q) => { q.rect(36, 13 + up, 4, 6, '#5fe0e0').rect(36, 14 + up, 4, 1, WH).rect(36, 16 + up, 4, 1, WH); });
      over(p, (q) => {
        q.ellipse(9, 10, 4.6, 4.8, g[0]).ellipse(9.5, 10.5, 2.4, 2.6, PINK).ellipse(31, 10, 4.6, 4.8, g[1]).ellipse(30.5, 10.5, 2.4, 2.6, PINK);
        ball(q, 20, 19, 14, 10.5, g);
        q.poly([[6, 20], [11, 14], [18, 17], [22, 17], [29, 14], [34, 20], [28, 25], [22, 22], [18, 22], [12, 25]], mask).ellipse(20, 25, 6.5, 4, w).poly([[18, 9], [22, 9], [21, 18], [19, 18]], w);
      });
      over(p, (q) => tube(q, [[28, 34], [33, 34 + up], [35, 27 + up]], g[1], 2, 2.2));
      over(p, (q) => tube(q, happy ? [[13, 33], [7, 27], [5, 21]] : [[14, 34], [12, 37], [16, 38]], g[0], 2));
      outlines(p);
      for (const x of [13, 27]) if (!happy) p.ellipse(x, 19, 2.8, 3.2, WH);
      eyes(p, [13, 27], 19, happy, happy ? '#f4f0ff' : K);
      cheeks(p, [9, 31], 25);
      p.rect(18, 22, 4, 2, K);
      mouth(p, 19.5, 25, happy);
      if (happy) for (const [x, y] of [[4, 6], [43, 8], [44, 40]]) spark(p, x, y, '#dff6ff', 1);
    },
    walk: little({ g: '#9c98b4', d: '#5e5a7c', m: '#332c50', w: '#f4f0ff', s: '#c8a070', t: '#8a6540', c: '#5fe0e0' }, [
      '..c...........',
      '.sss..g...g...',
      'sssss.ggggg...',
      'ssstsgggwgg...',
      'ssstsgmmwmmm..',
      'tsssgmmwkmwk..',
      '.tttggmwkmwkw.',
      '....ggggwwwkk.',
      'g...dgggggww..',
      'mg.ggggggg....',
      '.gmgggwwgg....',
      '..mggwwwg.....',
    ], [
      '...mm...mm....',
    ], [
      '....mm.mm.....',
    ]),
  },

  'week-11': { // AVIATOAD: a toad who learned to fly, sort of
    draw(p, happy) {
      const g = ['#7fb84a', '#466c2c', '#bce87c'], cap = ['#a86a3c', '#6c3e24', '#cc9460'], glass = '#a6e4ff', blue = ['#8fa8e0', '#4c60a0'], up = happy ? 0 : 1;
      over(p, (q) => pair(q, (r) => { r.rect(2, 27 + up, 13, 6, blue[0]).rect(2, 32 + up, 13, 1, blue[1]).rect(1, 28 + up, 1, 4, blue[0]).ellipse(6, 29.5 + up, 1.8, 1.8, WH).ellipse(6, 29.5 + up, 1, 1, '#e8485a'); }, { [blue[0]]: blue[1] }));
      ball(p, MID, 36 + up, 13, 8, g); p.ellipse(MID, 38 + up, 9, 6, '#f0f4c0');
      pair(p, (q) => q.ellipse(13, 42 + up, 5, 3, g[0]).rect(7, 44, 11, 2, g[1]), { [g[0]]: g[1] });
      over(p, (q) => q.poly([[12, 30 + up], [35, 30 + up], [34, 35 + up], [13, 35 + up]], '#fff1dc').rect(33, 31 + up, 10, 4, '#fff1dc').rect(40, 32 + up, 5, 4, '#e8d0b0').rect(12, 34 + up, 23, 1, '#d8bc98'));
      over(p, (q) => {
        pair(q, (r) => ball(r, 13, 13 + up, 6.6, 6.6, g));
        ball(q, MID, 22 + up, 16, 9.5, g);
        q.ellipse(MID, 27 + up, 13, 4, '#d4ec94');
      });
      over(p, (q) => { q.each((x, y) => { if (((x - 23.5) / 14.5) ** 2 + ((y - 15 - up) / 8) ** 2 <= 1 && y < 15 + up) q.set(x, y, x > 31 ? cap[1] : cap[0]); }); q.rect(8, 14 + up, 32, 2, cap[1]).rect(16, 9 + up, 4, 1, cap[2]); });
      over(p, (q) => pair(q, (r) => r.ellipse(16, 11 + up, 5.4, 4.6, '#d8a83c').ellipse(16, 11 + up, 3.8, 3.2, glass).rect(14, 9 + up, 2, 1, WH)));
      p.rect(23, 3 + up, 2, 4, '#5c5c78');
      over(p, (q) => (happy ? q.ellipse(MID, 4, 16, 1.6, '#dfe6f4') : q.ellipse(16, 5, 7, 1.8, '#e8c89c').ellipse(31, 5, 7, 1.8, '#c89c68')));
      p.ellipse(MID, 4 + up, 2, 2, '#e8485a');
      outlines(p);
      eyes(p, [14, 33], 20 + up, happy);
      cheeks(p, [10, 37], 24 + up);
      p.set(22, 22 + up, g[1]).set(25, 22 + up, g[1]);
      p.path([[13, 26 + up], [18, 28 + up], [29, 28 + up], [34, 26 + up]], K);
      if (happy) { p.poly([[17, 27], [31, 27], [27, 31], [20, 31]], TONGUE).path([[17, 28], [20, 31], [27, 31], [31, 28]], K); for (const x of [2, 41]) p.rect(x, 22, 4, 1, '#cfe0ff').rect(x + 1, 38, 4, 1, '#cfe0ff'); }
    },
    walk: little({ g: '#7fb84a', d: '#466c2c', l: '#d4ec94', c: '#a86a3c', e: '#6c3e24', b: '#a6e4ff', y: '#d8a83c', w: '#fff1dc', v: '#8fa8e0', p: '#e8c89c', r: '#e8485a' }, [], [
      '....pppprppp..',
      '.......e......',
      '....cccccc....',
      '...ccyyyyy....',
      '...ccybybye...',
      '...eeeeeeee...',
      '...ggggkgkg...',
      '...ggggkgkgg..',
      'w..ggglllll...',
      'wwwwwwwwww....',
      'vvvvvgggll....',
      '.ddgggggl.....',
      'ddd..dd.......',
    ], [
      '.....pprpp....',
      '.......e......',
      '....cccccc....',
      '...ccyyyyy....',
      '...ccybybye...',
      '...eeeeeeee...',
      '...ggggkgkg...',
      'w..ggggkgkgg..',
      '.wwggglllll...',
      '..wwwwwwww....',
      '.vvvvvggll....',
      '..dgggggl.....',
      '.dddd.dd......',
    ]),
  },

  'week-12': { // DOUGHMOUSE: a mouse with a snack around his middle
    draw(p, happy) {
      const f = ['#c8b0a4', '#8a6c64', '#eadad0'], dough = ['#e8a858', '#b06c28', '#ffd090'], ice = ['#ff9fd0', '#d8609c', '#ffd0e8'];
      tube(p, [[33, 41], [41, 43], [44, 38], [42, 34]], PINK, 1.2, 0.8);
      ball(p, MID, 36, 9, 8.5, f);
      pair(p, (q) => q.ellipse(17, 44, 5, 2, PINK));
      over(p, (q) => { ball(q, MID, 33, 20, 8.5, dough); q.each((x, y, c) => { if (c && y < 34 + Math.sin(x * 0.9) * 1.8) q.set(x, y, x > 37 || (x > 34 && (x + y) % 2 === 0) ? ice[1] : ice[0]); }); }, '#7a3c1c');
      for (const [x, y, c, v] of [[8, 31, '#5fe0e0', 1], [13, 28, '#ffe14a', 0], [35, 28, '#5fe0e0', 0], [39, 32, '#ffe14a', 1], [17, 33, WH, 0], [29, 33, '#8a5fd0', 1], [11, 34, '#8a5fd0', 0], [34, 33, WH, 1]]) p.rect(x, y, v ? 1 : 2, v ? 2 : 1, c);
      over(p, (q) => {
        pair(q, (r) => r.ellipse(10, 9, 7, 7, f[0]).ellipse(10.5, 9.5, 4.5, 4.5, PINK), { [f[0]]: f[1] });
        ball(q, MID, 18, 13, 10.5, f);
        q.ellipse(MID, 23, 6.5, 4, f[2]);
      });
      over(p, (q) => pair(q, (r) => tube(r, happy ? [[12, 29], [7, 24], [5, 19]] : [[15, 30], [15, 27]], f[0], 2, 2.2), { [f[0]]: f[1] }));
      outlines(p);
      eyes(p, [17, 30], 16, happy);
      cheeks(p, [14, 33], 20);
      p.rect(22, 20, 4, 2, '#ff6f9f');
      mouth(p, MID, 22, happy);
      if (!happy) p.rect(23, 24, 2, 2, WH);
      if (happy) for (const [x, y, c] of [[3, 12, '#ffe14a'], [43, 13, '#5fe0e0'], [22, 3, '#ff9fd0'], [27, 4, '#ffe14a'], [42, 22, '#ff9fd0']]) p.rect(x, y, 2, 2, c);
    },
    walk: little({ f: '#c8b0a4', d: '#8a6c64', p: PINK, i: '#ff9fd0', j: '#d8609c', y: '#ffe14a', c: '#5fe0e0', o: '#e8a858', l: '#eadad0' }, [
      '...ff..ff....',
      '..fppfffpf...',
      '..fppffppf...',
      '...ffffffff..',
      '...fffkffk...',
      '...fffkffkf..',
      '...ffffflllp.',
      '....fffflll..',
      '.iyiiiiiiyii.',
      'iiiciiyiiiiij',
      'ooiiioioiiooj',
      'p.oooooooooo.',
    ], [
      '.p.pp...pp...',
    ], [
      '.p..pp.pp....',
    ]),
  },

  'week-13': { // BLOOMINGO: a flamingo who is mostly flower
    draw(p, happy) {
      const pk = ['#ff8fb4', '#d8507f', '#ffc8dc'], g = ['#5fb85a', '#2f7a44'], up = happy ? -2 : 0;
      p.ellipse(27, 43, 16, 2.6, '#6fb8f0').ellipse(27, 43, 10, 1.2, '#c4e8ff');
      p.rect(28, 28, 3, 16, g[0]).rect(30, 28, 1, 16, g[1]);
      p.path([[25, 30], [21, 35], [28, 37]], g[1], 2);
      leaf(p, 30, 41, 40, 33, 3, g); leaf(p, 28, 41, 19, 36, 2.4, g);
      over(p, (q) => {
        q.poly([[16, 21], [22, 12 + up], [28, 20]], pk[1]).poly([[31, 20], [43, 9 + up], [43, 21]], pk[1]);
        ball(q, 30, 23, 13, 8.5, pk);
        q.poly([[23, 22], [31, 8 + up], [38, 22]], pk[0]).poly([[31, 9 + up], [38, 22], [32, 22]], pk[2]);
        q.ellipse(30, 28, 8.5, 3.2, pk[1]);
      }, '#8a2c50');
      over(p, (q) => { tube(q, [[21, 27], [12, 29], [9, 22], [14, 15]], pk[0], 2.3); q.shade(pk[0], pk[1], (x, y) => y > 28 && x > 8); });
      over(p, (q) => { ball(q, 15, 11 + up * 0.5, 9.5, 8, pk); });
      over(p, (q) => { q.poly([[6, 11 + up * 0.5], [13, 11 + up * 0.5], [12, 17], [7, 21], [4, 19], [4, 15]], '#ffe8d0').poly([[4, 17], [10, 18], [7, 21], [4, 20]], K); if (happy) q.poly([[8, 21], [13, 17], [13, 21]], '#ffd0b0'); });
      leaf(p, 18, 5 + up * 0.5, 25, 2, 2, g);
      outlines(p);
      eyes(p, [11, 21], 9 + Math.round(up * 0.5), happy);
      cheeks(p, [22], 13, '#ff5a8a');
      if (happy) { heart(p, 38, 3, '#ff5a8a'); heart(p, 28, 3, '#ffc8dc'); }
    },
    walk: little({ p: '#ff8fb4', d: '#d8507f', l: '#ffc8dc', c: '#ffe8d0', g: '#5fb85a' }, [
      '.........ppp..',
      '........ppkpc.',
      '........ppkpcc',
      '........ppp.ck',
      '.d..p..pp...k.',
      'dd.plp.pp.....',
      '.dppllppp.....',
      '.ddpppppp.....',
      '..ddpppp......',
      '....gg........',
    ], [
      '....g.........',
      '....g.........',
      '....gg........',
    ], [
      '....g.gg......',
      '....ggg.......',
      '....gg........',
    ]),
  },

  'week-14': { // CLOCKATOO: a cockatoo with a clock on his belly
    draw(p, happy) {
      const w = ['#fdf6e4', '#d0c09c', WH], y = ['#ffd84a', '#d8902c'], open = happy ? 1 : 0;
      const crest = [[-1.2, 10], [-0.7, 11], [-0.2, 11.6], [0.35, 11], [0.9, 10]];
      for (const [i, [a, r]] of crest.entries()) { const s = a * (open ? 0.85 : 0.35) + (open ? 0 : 0.5); over(p, (q) => tube(q, [[23.5, 13], [23.5 + Math.sin(s) * r * 0.6, 12 - Math.cos(s) * r * 0.55], [23.5 + Math.sin(s + 0.25) * r, 14 - Math.cos(s + 0.1) * r]], i % 2 ? y[1] : y[0], 2, 1.2)); }
      p.rect(18, 42, 4, 3, '#7a7a94').rect(26, 42, 4, 3, '#7a7a94').rect(16, 45, 6, 1, '#7a7a94').rect(26, 45, 6, 1, '#7a7a94');
      ball(p, MID, 32, 13.5, 12, w);
      over(p, (q) => pair(q, (r) => r.poly(happy ? [[13, 26], [2, 14], [3, 24], [6, 31], [14, 35]] : [[12, 24], [6, 31], [7, 41], [14, 38]], w[0]), { [w[0]]: w[1] }), '#8a7a5c');
      ball(p, MID, 18, 12, 9.5, w);
      over(p, (q) => q.ellipse(MID, 34, 8.6, 8.6, y[0]).ellipse(MID, 34, 7, 7, WH), '#8a5a1c');
      for (let i = 0; i < 12; i++) if (i % 3 === 0) p.rect(Math.round(23 + Math.sin((i * Math.PI) / 6) * 5.4), Math.round(33.5 - Math.cos((i * Math.PI) / 6) * 5.4), 2, 1, '#5a4a6c');
      if (happy) p.line(23, 34, 20, 31, K, 2).line(23, 34, 27, 31, '#e8485a');
      else p.line(23, 34, 23, 30, K, 2).line(23, 34, 26, 35, '#e8485a');
      outlines(p);
      eyes(p, [16, 31], 16, happy);
      cheeks(p, [14, 33], 20, '#ffb04a');
      p.poly([[20, 17], [28, 17], [28, 21], [24, happy ? 26 : 25], [20, 21]], '#5c5c78').rect(21, 18, 2, 2, '#9a9ab8');
      if (happy) { p.rect(22, 25, 4, 1, TONGUE); for (const [a, b, c, d] of [[4, 8, 2, 6], [43, 8, 45, 6], [7, 4, 6, 2], [40, 4, 41, 2]]) p.line(a, b, c, d, '#ffe14a'); }
    },
    walk: little({ w: '#fdf6e4', d: '#d0c09c', y: '#ffd84a', o: '#d8902c', b: '#5c5c78', r: '#e8485a', l: WH }, [
      '..yy.y......',
      '...yyy.yy...',
      '....wwwyy...',
      '...wwwwww...',
      '...wwwkww...',
      '...wwwkwbbb.',
      '...wwwwwbb..',
      '..ddwyyyyw..',
      '..ddyllkly..',
      '.dddylkkry..',
      '.dd.dyyyyd..',
    ], [
      '.d...b..b...',
      '.....bb.bb..',
    ], [
      '.d....bb....',
      '......bbbb..',
    ]),
  },

  'week-15': { // TRICYCLOPS: one eye, three wheels
    draw(p, happy) {
      const r = ['#e8925c', '#a8502c', '#ffc498'], m = '#9aa4bc', md = '#5c6480', tire = '#2f2c40', gold = '#ffd84a';
      const wheel = (x, y, s) => over(p, (q) => q.ellipse(x, y, s, s, tire).ellipse(x, y, s - 1.8, s - 1.8, '#dfe6f4').ellipse(x, y, 1.4, 1.4, gold).line(x, y - s + 2, x, y + s - 2, m).line(x - s + 2, y, x + s - 2, y, m));
      p.line(8, 38, 17, 30, md, 2).line(39, 38, 30, 30, md, 2);
      wheel(7.5, 39.5, 5); wheel(39.5, 39.5, 5);
      const up = happy ? -4 : 0;
      pair(p, (q) => {
        tube(q, [[14, 18], [8, 17], [6, 12 + up]], m, 1.4);
        tube(q, [[7, 13 + up], [4, 12 + up]], '#3a7ce0', 1.8);
        for (const [i, c] of ['#ff9fd0', gold, '#5fe0e0'].entries()) q.line(3, 13 + up, 2 + i * 2, 18 + up - i + (happy ? -1 : 2), c);
      }, { [m]: md });
      ball(p, MID, 24, 16, 9.5, r);
      ball(p, MID, 18, 13, 12, r);
      over(p, (q) => { q.poly([[10, 13], [12, 6], [18, 2], [29, 2], [35, 6], [37, 13]], '#3a7ce0').shade('#3a7ce0', '#2456a8', (x, y) => x > 31 || y > 11).rect(21, 2, 5, 11, WH).rect(9, 12, 30, 2, '#2456a8'); });
      p.rect(20, 32, 2, 8, m).rect(26, 32, 2, 8, md);
      wheel(MID, 38, 7.4);
      p.rect(20, 31, 2, 7, m).rect(26, 31, 2, 7, md);
      outlines(p);
      p.ellipse(MID, 18, 6.2, 5.6, K).ellipse(MID, 18, 5.2, 4.6, WH).ellipse(MID, 18, 3.6, 3.8, '#2fa86c').ellipse(MID, 18, 2, 2.4, K).rect(22, 15, 2, 2, WH);
      if (happy) p.rect(21, 15, 3, 3, WH).rect(26, 20, 1, 1, WH); // one eye can't smile like two, so it shines
      cheeks(p, [14, 33], 23);
      if (happy) p.path([[18, 24], [20, 27], [27, 27], [29, 24]], K).rect(19, 24, 10, 1, K).rect(20, 25, 8, 1, '#7a2434').rect(21, 26, 6, 1, TONGUE);
      else mouth(p, MID, 25, false);
    },
    walk: little({ r: '#e8925c', d: '#a8502c', w: WH, b: '#3a7ce0', m: '#9aa4bc', t: '#5c5a78', y: '#ffd84a' }, [
      '....bbbb......',
      '...bbbbbb..m..',
      '..rrrrwwwr.mb.',
      '..rrrwwbkw.m..',
      '..rrrwwbkwm...',
      '..drrrwwwrm...',
      '..drrrrrrr.m..',
      '...drrkkr..m..',
      '....dddd..tttt',
      '.ttt.mmmmmtwwt',
    ], [
      'twwtmmm...tywt',
      'twytm.....twwt',
      '.tt........tt.',
    ], [
      'twytmmm...twyt',
      'twwtm.....twwt',
      '.tt........tt.',
    ]),
  },

  'week-16': { // LOCOMOLETIVE: a mole who is also a train
    draw(p, happy) {
      const red = ['#c84a4a', '#80283c', '#ec8070'], iron = ['#565a74', '#33364c', '#8488a4'], fur = ['#8a6a5c', '#573e3c', '#b8968a'], gold = '#ffd84a', dirt = '#b98a5c';
      for (const [x, y, r] of happy ? [[20, 6, 4], [29, 4, 3], [36, 6, 2.4]] : [[22, 5, 3], [29, 4, 2.2]]) ball(p, x, y, r, r, ['#d8c4b0', dirt]);
      p.rect(3, 43, 43, 2, dirt).rect(3, 45, 43, 1, '#7a5434');
      over(p, (q) => q.rect(32, 13, 12, 25, red[0]).rect(40, 13, 4, 25, red[1]).rect(30, 10, 16, 4, iron[0]).rect(35, 17, 6, 7, '#ffe9a0'));
      over(p, (q) => q.poly([[14, 9], [25, 9], [22, 14], [22, 20], [17, 20], [17, 14]], iron[0]).rect(14, 8, 11, 2, gold));
      over(p, (q) => q.rect(14, 19, 20, 18, red[0]).rect(14, 19, 20, 2, red[2]).rect(14, 33, 20, 4, red[1]).rect(28, 19, 2, 18, gold));
      for (const x of [20, 30, 40]) over(p, (q) => q.ellipse(x, 40, 4.4, 4.4, iron[1]).ellipse(x, 40, 2.6, 2.6, gold).ellipse(x, 40, 1, 1, iron[1]));
      p.rect(19, happy ? 41 : 39, 22, 1, iron[2]);
      over(p, (q) => { ball(q, 12.5, 26, 11, 11, fur); q.ellipse(10, 31, 6.5, 4, fur[2]); });
      over(p, (q) => q.poly([[3, 37], [15, 37], [15, 44], [2, 44]], PINK).rect(5, 39, 1, 5, '#c0607c').rect(8, 38, 1, 6, '#c0607c').rect(11, 38, 1, 6, '#c0607c'));
      p.rect(4, 17, 17, 2, iron[1]).ellipse(12.5, 15, 3.6, 3, gold).ellipse(12.5, 15, 2, 1.6, happy ? WH : '#fff1a0');
      outlines(p);
      eyes(p, [7, 18], 24, happy);
      cheeks(p, [5, 20], 28);
      p.ellipse(11.5, 28, 2.6, 1.8, '#ff7a9c').set(11, 27, WH);
      mouth(p, 11, 31, happy);
      if (happy) for (const [a, b, c, d] of [[5, 11, 3, 9], [12, 9, 12, 7]]) p.line(a, b, c, d, '#ffe14a');
    },
    walk: little({ r: '#c84a4a', d: '#80283c', n: '#33364c', i: '#565a74', f: '#8a6a5c', l: '#b8968a', y: '#ffd84a', p: '#ff7a9c', s: '#d8c4b0' }, [], [
      '.......s......',
      '.....ss.......',
      'iiii...yyy....',
      '.rrr....i.....',
      '.ryyr...ifff..',
      '.ryyrrrryfffff',
      '.rrrrrrryfkfkf',
      '.rrrrrrryfkfkf',
      '.ddrrrrryflllp',
      '.dddddddddfll.',
      '.nn..nn..nnppp',
      'nyyniyyniyyn..',
      '.nn..nn..nn...',
    ], [
      '.....s........',
      '.......s......',
      'iiii...yyy....',
      '.rrr....i.....',
      '.ryyr...ifff..',
      '.ryyrrrryfffff',
      '.rrrrrrryfkfkf',
      '.rrrrrrryfkfkf',
      '.ddrrrrryflllp',
      '.dddddddddfll.',
      '.nn..nn..nn...',
      'nyynnyynnyyppp',
      '.nniinniinn...',
    ]),
  },

  'week-17': { // FREEZLY BEAR: a big white bear with a small cold snack
    draw(p, happy) {
      const w = ['#f2faff', '#a8cce0', WH], muz = '#dcecf6', scarf = ['#ffc83c', '#d8862c'];
      pair(p, (q) => q.ellipse(10, 8, 4.8, 4.8, w[0]).ellipse(10.5, 8.5, 2.4, 2.4, '#8fc4dc'), { [w[0]]: w[1] });
      ball(p, 21, 36, 15, 9.5, w);
      p.ellipse(20, 38, 8, 6, WH);
      for (const x of [11, 31]) over(p, (q) => q.ellipse(x, 42, 5.4, 3.6, x > 20 ? w[1] : w[0]).ellipse(x, 42.6, 2.4, 1.6, '#8fc4dc'), '#5c8ca8');
      over(p, (q) => ball(q, 22, 17, 15.5, 12, w), '#5c8ca8');
      p.ellipse(22, 22, 7, 4.6, muz);
      over(p, (q) => q.rect(10, 27, 25, 4, scarf[0]).rect(28, 27, 7, 4, scarf[1]).rect(11, 30, 5, 8, scarf[0]).rect(11, 34, 5, 1, WH).rect(11, 37, 5, 1, scarf[1]));
      const y = happy ? -5 : 0;
      over(p, (q) => q.poly([[35, 31 + y], [45, 31 + y], [40, 42 + y]], '#e8b878').line(37, 33 + y, 41, 39 + y, '#b98a50').line(43, 33 + y, 40, 39 + y, '#b98a50'));
      over(p, (q) => { ball(q, 40, 28 + y, 5.4, 5, ['#8fe4ff', '#46a4cc', WH]); q.shade('#8fe4ff', '#ff8fc8', (x) => x > 40).shade('#46a4cc', '#ffd84a', (x, v) => v > 28 + y); });
      over(p, (q) => tube(q, [[32, 34], [36, 38 + y * 0.6], [39, 37 + y]], w[0], 2.6), '#5c8ca8');
      outlines(p);
      eyes(p, [15, 29], 15, happy);
      cheeks(p, [11, 33], 20);
      p.ellipse(22, 20, 2.6, 1.8, K).set(21, 19, '#8a9ab8');
      mouth(p, 22, 23, happy);
      if (happy) for (const [x, v] of [[3, 14], [42, 8], [4, 30]]) spark(p, x, v, '#a6f0ff', 2).set(x, v, WH);
    },
    walk: little({ w: '#f2faff', d: '#a8cce0', m: '#dcecf6', y: '#ffc83c', o: '#d8862c', c: '#8fe4ff', p: '#ff8fc8', t: '#e8b878' }, [
      '.....ww..ww...',
      '.....wwwwww...',
      '....wwwwwwww..',
      '....wwwkwwkw..',
      '....wwwkwwkw..',
      '....wwwwwmkk..',
      '.wwwdwwwwmm...',
      'wwwwwyyyyyo...',
      'wwwwwwwyyw....',
      'dwwwwwwyyw....',
      'dwwwwwwwww....',
      'ddwwwwwwww....',
    ], [
      '.dww...www....',
    ], [
      '..dww.www.....',
    ]),
  },

  'week-18': { // SKUNKADELIC: a skunk with a very loud tail
    draw(p, happy) {
      const s = ['#4c3a78', '#2a1e4c', '#7a62b4'], path = happy ? [[27, 41], [39, 37], [37, 22], [38, 12], [30, 8]] : [[27, 41], [39, 38], [38, 23], [38, 13], [29, 9]];
      over(p, (q) => { for (const [i, c] of [s[1], '#ff5a72', '#ffb02c', '#ffe96a', '#5fe08a', '#4f9dff'].entries()) tube(q, path, c, 5.2 - i * 0.95, 7.4 - i * 1.32); });
      ball(p, 17, 37, 10.5, 8, s);
      p.ellipse(16, 39, 5, 5.5, '#efe4ff');
      for (const x of [11, 23]) p.ellipse(x, 44, 4, 2, x > 20 ? s[1] : s[0]);
      over(p, (q) => {
        q.poly([[5, 18], [5, 9], [13, 13]], s[0]).poly([[27, 18], [28, 9], [20, 13]], s[1]);
        ball(q, 16, 23, 12.5, 10, s);
        q.poly([[13, 12], [20, 12], [18, 24], [15, 24]], '#efe4ff');
        q.ellipse(16, 28, 6, 3.8, '#efe4ff');
      });
      over(p, (q) => { for (let i = 0; i < 5; i++) q.ellipse(6 + Math.cos(i * 1.257 - 1.57) * 2.6, 13 + Math.sin(i * 1.257 - 1.57) * 2.6, 1.8, 1.8, '#ff8fc8'); q.ellipse(6, 13, 1.4, 1.4, '#ffe14a'); }, '#8a2c60');
      outlines(p);
      eyes(p, [9, 23], 22, happy, happy ? '#efe4ff' : K);
      if (!happy) for (const x of [9, 23]) p.rect(x - 2, 20, 1, 5, '#cdb8f4').rect(x + 2, 20, 1, 5, '#cdb8f4').rect(x - 1, 19, 3, 1, '#cdb8f4').rect(x - 1, 25, 3, 1, '#cdb8f4');
      cheeks(p, [6, 26], 27);
      p.rect(14, 25, 4, 2, K);
      mouth(p, 15.5, 28, happy);
      if (happy) for (const [x, y, c] of [[19, 5, '#5fe08a'], [14, 3, '#ffe96a'], [23, 2, '#ff8fc8']]) p.ellipse(x, y, 1.6, 1.6, c);
    },
    walk: little({ s: '#4c3a78', d: '#2a1e4c', w: '#efe4ff', r: '#ff5a72', o: '#ffb02c', y: '#ffe96a', g: '#5fe08a', b: '#4f9dff', p: '#ff8fc8' }, [
      '..rrrrr.......',
      '.roooooo......',
      'royyyyyo......',
      'roygggy.ss..s.',
      'roygbg..swwss.',
      'roygb..ssswsss',
      'roygg..sssksks',
      '.royg..sssksks',
      '.royygsssswwwk',
      '..rooysssswww.',
      '..drrsssssss..',
      '...dsssswww...',
    ], [
      '....ss...ss...',
    ], [
      '.....ss.ss....',
    ]),
  },

  'week-19': { // SPLASHALOT: a whale who is king of the bath
    draw(p, happy) {
      const b = ['#5f9cf0', '#2c56b4', '#a8d0ff'], belly = '#e4f2ff', gold = ['#ffd84a', '#d8902c'], wat = '#a6e4ff', h = happy ? 0 : 3;
      pair(p, (q) => { tube(q, [[23, 11], [21, 5 + h], [15, 4 + h], [12, 9 + h]], wat, 1.6, 1.2); q.rect(23, 5, 1, 8, wat); });
      over(p, (q) => { q.poly([[36, 30], [40, 24], [37, 17], [42, 20], [44, 23], [46, 17], [46, 26], [43, 33], [38, 38]], b[1]); });
      ball(p, 22, 30, 18.5, 14.5, b);
      p.each((x, y, c) => { if (c && y > 34 && y < 45 && ((x - 22) / 17) ** 2 + ((y - 31) / 13) ** 2 < 1 && x < 40) p.set(x, y, x % 4 === 0 ? '#b4cce8' : belly); });
      over(p, (q) => q.poly([[14, 19], [12, 10], [18, 14], [23, 9], [28, 14], [34, 10], [32, 19]], gold[0]).shade(gold[0], gold[1], (x, y) => x > 29 || y > 17).rect(22, 14, 2, 2, '#ff5a72'));
      over(p, (q) => q.ellipse(6, happy ? 33 : 38, 3.4, 5, b[1]).ellipse(35, happy ? 35 : 39, 4, 4.6, b[1]));
      p.outline(K).outline(WH);
      eyes(p, [12, 31], 27, happy);
      cheeks(p, [8, 35], 31);
      mouth(p, 21.5, 30, happy);
      for (const [x, y, r] of happy ? [[4, 20, 2.4], [42, 9, 2.4], [6, 12, 1.6], [38, 5, 1.6]] : [[4, 22, 2], [42, 11, 1.6]]) p.ring(x, y, r, r, WH, 1);
    },
    walk: little({ b: '#5f9cf0', d: '#2c56b4', w: '#e4f2ff', y: '#ffd84a', g: '#d8902c', c: '#a6e4ff' }, [], [
      '......cc.cc...',
      '.....c..c..c..',
      '.....y.yy.y...',
      '.....yyyygy...',
      'dd..bbbbbbbb..',
      '.dd.bbbbbbbbb.',
      '..ddbbbbbkbbk.',
      '.ddbbbbbbkbbk.',
      '..dbbbbbbbbbbb',
      '..dbbddwwwwwww',
      '...ddddwwwwww.',
      '....dddwwwww..',
      '..............',
    ], [
      '..............',
      '.....c.cc.c...',
      '.......cc.....',
      '.....y.yy.y...',
      '.....yyyygy...',
      '....bbbbbbbb..',
      '.d..bbbbbbbbb.',
      'ddddbbbbbkbbk.',
      '.ddbbbbbbkbbk.',
      'dddbbddbbbbbbb',
      '...bdddwwwwwww',
      '....dddwwwwww.',
      '.....ddwwwww..',
    ]),
  },

  'week-20': { // BRAVOCADO: an avocado who loves a good show
    draw(p, happy) {
      const skin = ['#3f7a34', '#24502c', '#6fae4a'], flesh = ['#e4f08a', '#b8d85a', '#f8ffc8'], pit = ['#a8642c', '#6b3c1c', '#d89a5c'];
      pair(p, (q) => { tube(q, [[18, 41], [16, 45]], skin[1], 1.6); q.rect(12, 44, 6, 2, skin[1]); });
      p.poly([[9, 28], [14, 12], [18, 5], [23.5, 3], [29, 5], [33, 12], [38, 28]], skin[0]);
      ball(p, MID, 29, 15.5, 13.5, skin);
      p.shade(skin[0], skin[1], (x, y) => x > 34 || (x > 30 && y < 14));
      p.poly([[12, 28], [16, 14], [19.5, 8], [23.5, 6], [27.5, 8], [31, 14], [35, 28]], flesh[0]);
      ball(p, MID, 29, 12.5, 11, flesh);
      p.shade(flesh[0], flesh[2], (x, y) => y < 12 && x < 24);
      over(p, (q) => ball(q, MID, 32, 6.5, 6.5, pit), '#6b3c1c');
      if (happy) {
        over(p, (q) => pair(q, (r) => { tube(r, [[9, 27], [5, 21], [6, 14]], skin[0], 1.8); r.ellipse(6.5, 12, 2.8, 3, skin[0]); }, { [skin[0]]: skin[1] }));
        for (const [x, y, c] of [[3, 6, '#ff5a72'], [11, 4, '#5fe0e0'], [36, 3, '#ffe14a'], [43, 6, '#ff9fd0'], [13, 9, '#ffe14a'], [40, 27, '#5fe0e0'], [3, 27, '#ff9fd0']]) p.rect(x, y, 2, 2, c);
      } else over(p, (q) => pair(q, (r) => { tube(r, [[8, 28], [6, 35], [15, 33]], skin[0], 1.8); r.ellipse(18, 32, 3, 3.2, skin[2]); }, { [skin[0]]: skin[1], [skin[2]]: skin[0] }));
      outlines(p);
      eyes(p, [18, 29], 17, happy);
      cheeks(p, [16, 31], 21, '#ff9f6a');
      mouth(p, MID, 21, happy);
    },
    walk: little({ s: '#3f7a34', d: '#24502c', f: '#e4f08a', g: '#b8d85a', p: '#a8642c', q: '#6b3c1c' }, [
      '.....ss....',
      '....sffs...',
      '...sffffs..',
      '...sfkfks..',
      '...sfkfks..',
      '..sffffffs.',
      '..sffppffs.',
      '.dsfppppfsd',
      '.dsfpppqfsd',
      '..sgfqqfgs.',
      '...sssssd..',
    ], [
      '...d...d...',
      '..dd..dd...',
    ], [
      '....d.d....',
      '...dd.dd...',
    ]),
  },

  'week-21': { // MANTAPESTRY: a manta ray who is a flying rug
    draw(p, happy) {
      const r = ['#e04a5a', '#9c2444', '#ff8a80'], gold = '#ffd84a', navy = '#3a3f8c', up = happy ? -7 : 0;
      tube(p, [[24, 14], [28, 8], [25, 3]], r[1], 1.6, 1); p.ellipse(24.5, 3.5, 2, 1.8, gold);
      const wing = [[23.5, 10], [34, 13], [45, 20 + up], [42, 27 + up * 0.7], [36, 35], [28, 38], [19, 38], [11, 35], [5, 27 + up * 0.7], [2, 20 + up], [13, 13]];
      const shrink = (k) => wing.map(([x, y]) => [23.5 + (x - 23.5) * k, 26 + (y - 26) * k]);
      p.poly(wing, r[1]).poly(shrink(0.93), gold).poly(shrink(0.83), r[0]);
      pair(p, (q) => { q.poly([[12, 18 + up * 0.5], [16, 22 + up * 0.3], [12, 26 + up * 0.4], [8, 22 + up * 0.7]], navy).poly([[12, 20 + up * 0.5], [14, 22 + up * 0.3], [12, 24 + up * 0.4], [10, 22 + up * 0.7]], gold); });
      p.poly([[23.5, 12], [29, 16], [23.5, 20], [18, 16]], navy).poly([[23.5, 14], [26, 16], [23.5, 18], [21, 16]], gold);
      pair(p, (q) => { for (const [x, y] of [[3, 21 + up], [5, 25 + up * 0.8], [7, 29 + up * 0.6]]) q.line(x, y, x - 1, y + 5, gold); tube(q, [[17, 36], [14, 40], [16, 43]], r[1], 2, 1.2); });
      outlines(p);
      for (const x of [16, 31]) if (!happy) p.ellipse(x, 28, 3, 3.6, WH);
      eyes(p, [16, 31], 28, happy);
      cheeks(p, [12, 35], 32, '#ffb0a0');
      p.path([[19, 31], [21, 33], [26, 33], [28, 31]], K);
      if (happy) { p.rect(21, 33, 6, 2, TONGUE).rect(21, 35, 6, 1, K); for (const y of [40, 43]) p.rect(21, y, 6, 1, '#cfe0ff').rect(35, y - 2, 6, 1, '#cfe0ff').rect(7, y - 2, 6, 1, '#cfe0ff'); }
    },
    walk: little({ r: '#e04a5a', d: '#9c2444', y: '#ffd84a', n: '#3a3f8c' }, [], [
      '......yy......',
      '.....d........',
      'yy..rrrr...yy.',
      'yrryrrrryyrry.',
      '.yrnrynyrnry..',
      '..yrrryrkrkry.',
      '...yrrrrkrkry.',
      '....yrrrrrry..',
      '.....yyyyyy...',
      '......d..d....',
      '..............',
      '..............',
    ], [
      '....yy........',
      '.....d........',
      '....rrrrr.....',
      '..yyrrrrryy...',
      '.yrrrynyrrry..',
      'yrnrrryrkrkry.',
      'yrryrrrrkrkry.',
      'yyy.yrrrrrry..',
      'y.y..yyyyyy...',
      '......d..d....',
      '..............',
      '..............',
    ]),
  },

  'week-22': { // VOLCANAP: a small volcano who is fast asleep
    draw(p, happy) {
      const s = ['#8a7478', '#54424c', '#b8a0a0'], hot = ['#ff7a2c', '#d8401c', '#ffd84a'];
      if (happy) { flame(p, MID, 14, 14, 12, [hot[1], hot[0], hot[2]]); for (const [x, y] of [[10, 6], [36, 5], [14, 2], [33, 10]]) p.rect(x, y, 3, 3, hot[0]).rect(x, y, 2, 1, hot[2]); }
      else for (const [x, y, r] of [[25, 8, 3.4], [30, 4, 2.6]]) ball(p, x, y, r, r, ['#cfc4cc', '#9a8c98']);
      p.poly([[15, 13], [32, 13], [37, 26], [45, 43], [2, 43], [10, 26]], s[0]).rect(3, 42, 42, 3, s[0]);
      p.shade(s[0], s[1], (x, y) => x > 27 + (y - 13) * 0.42 || y > 43 || (x > 24 + (y - 13) * 0.42 && (x + y) % 2 === 0));
      p.shade(s[0], s[2], (x, y) => x < 17 - (y - 13) * 0.38 + 1 && (x + y) % 2 === 0);
      p.poly([[14, 12], [33, 12], [35, 18], [33, 22], [31, 18], [28, 17], [27, 24], [24, 24], [23, 17], [20, 17], [19, 21], [16, 21], [15, 17], [12, 18]], hot[0]).shade(hot[0], hot[1], (x) => x > 29);
      p.ellipse(MID, 13, 9, 2, hot[2]);
      over(p, (q) => pair(q, (r) => tube(r, happy ? [[9, 33], [4, 28], [4, 23]] : [[10, 36], [14, 39], [18, 39]], s[0], 2.4), { [s[0]]: s[1] }), '#33262e');
      outlines(p);
      if (happy) eyes(p, [17, 30], 29, true); else asleep(p, [17, 30], 29);
      cheeks(p, [13, 34], 32, '#ff8a6a');
      if (happy) mouth(p, MID, 32, true);
      else { p.rect(22, 33, 3, 2, K); p.ellipse(28.5, 35.5, 3, 3, K).ellipse(28.5, 35.5, 2.2, 2.2, '#a6e4ff').set(28, 34, WH); }
    },
    walk: little({ s: '#8a7478', d: '#54424c', o: '#ff7a2c', r: '#d8401c', y: '#ffd84a', g: '#cfc4cc' }, [
      '....gg.......',
      '.....gg......',
      '....oyyo.....',
      '...ooooor....',
      '...osoror....',
      '..sssssods...',
      '..ssssssss...',
      '.ssskkskkds..',
      '.sssssssssd..',
      'sssssskksdd..',
      'ssssssssssdd.',
    ], [
      'dssssssssddd.',
      '..dd...dd....',
    ], [
      'dssssssssddd.',
      '....dd...dd..',
    ]),
  },

  'week-23': { // INKWORM: an inchworm who writes as he goes
    draw(p, happy) {
      const k = ['#4a4fc0', '#292c74', '#8a90f0'], up = happy ? -4 : 0, gold = '#ffd84a';
      p.path([[4, 43], [10, 45], [16, 43], [22, 45], [28, 43], [34, 45]], '#6a70e0', 2);
      over(p, (q) => q.poly([[34, 36], [43, 36], [41, 41], [38, 46], [36, 41]], gold).rect(38, 39, 1, 6, '#8a5a1c').shade(gold, '#d8902c', (x) => x > 40));
      const body = [[15, 33], [18, 20 + up], [29, 12 + up], [38, 21 + up * 0.5], [38.5, 35]];
      for (let i = 9; i >= 0; i--) {
        const t = (i / 9) * 4, a = Math.min(3, Math.floor(t)), f = t - a, [x0, y0] = body[a], [x1, y1] = body[a + 1];
        over(p, (q) => ball(q, x0 + (x1 - x0) * f, y0 + (y1 - y0) * f - Math.sin(f * Math.PI) * 1.4 * (a === 1 || a === 2 ? 1 : 0), 6, 6, i % 2 ? [k[2], k[0]] : k), k[1]);
      }
      over(p, (q) => ball(q, 13, 30, 11.5, 10.5, k));
      tube(p, [[9, 21], [7, 15], [4, 14]], k[0], 1); tube(p, [[16, 20], [17, 14], [21, 13]], k[0], 1);
      leaf(p, 5, 15, 2, 9, 2, ['#6fcf5a', '#2f8a44']); leaf(p, 20, 13, 24, 8, 2, ['#6fcf5a', '#2f8a44']);
      p.ellipse(8, 41, 2, 2, k[1]).ellipse(17, 41, 2, 2, k[1]);
      outlines(p);
      for (const x of [8, 19]) if (!happy) p.ellipse(x, 28, 2.8, 3.4, WH);
      eyes(p, [8, 19], 28, happy, happy ? '#e8eaff' : K);
      cheeks(p, [5, 21], 33);
      mouth(p, 13, 32, happy, happy ? K : '#e8eaff');
      if (happy) for (const [x, y] of [[4, 4], [43, 7], [13, 4], [44, 28]]) p.ellipse(x, y, 1.6, 2, k[2]);
    },
    walk: little({ b: '#4a4fc0', d: '#292c74', l: '#8a90f0', y: '#ffd84a', g: '#6fcf5a' }, [], [
      '....llbb......',
      '...bblllb.g...',
      '..bbb.bbll..g.',
      '..ll...llbd.b.',
      '.lll...bbbbbb.',
      '.bb....bbkbkb.',
      '.bbb...bbkbkb.',
      '.yyy...bbbbbb.',
      '.yy.....bbbb..',
      'ld.lldd..b.b..',
    ], [
      '..........g.g.',
      '..........b.b.',
      '........bbbbb.',
      '.......bbbbbbb',
      '...llbbbbkbkbb',
      '.bblllbbbkbkbb',
      'bbbblllbbbbbbb',
      'yybb.dd.bbbbb.',
      'y.ddll.ddb.b..',
    ]),
  },

  'week-24': { // COLONEL POP: popcorn, at your service
    draw(p, happy) {
      const c = ['#fff3cc', '#e0b860', WH], navy = ['#3a4a94', '#252f64'], gold = '#ffd84a', red = '#e8485a';
      p.poly([[9, 27], [38, 27], [35, 45], [12, 45]], WH);
      for (const x of [9, 17, 25, 33]) p.poly([[x, 27], [x + 4, 27], [x + 4 - (x - 21) * 0.09, 45], [x + 1 - (x - 21) * 0.09, 45]], red);
      p.shade(WH, '#d8ccd8', (x) => x > 32).shade(red, '#a82c48', (x) => x > 32);
      for (const y of [33, 38, 43]) p.ellipse(MID, y, 1.6, 1.6, gold);
      over(p, (q) => pair(q, (r) => r.rect(6, 26, 9, 4, gold).rect(6, 29, 2, 3, gold).rect(9, 29, 2, 3, gold).rect(12, 29, 2, 3, gold)));
      over(p, (q) => { for (const [x, y, r] of [[10, 21, 6], [37, 21, 6], [14, 14, 6], [33, 14, 6], [16, 25, 5.5], [31, 25, 5.5], [23.5, 18, 11]]) ball(q, x, y, r, r - 0.4, c); }, '#8a5a1c');
      for (const [x, y] of [[8, 24], [39, 24], [11, 17], [37, 17]]) p.rect(x, y, 2, 1, c[1]);
      over(p, (q) => { q.poly([[11, 11], [12, 3], [35, 3], [36, 11]], navy[0]).shade(navy[0], navy[1], (x) => x > 30).rect(11, 8, 26, 2, gold).rect(10, 10, 28, 2, navy[1]).rect(12, 12, 24, 1, navy[1]); star(q, 23.5, 5, 3, gold); });
      if (happy) { over(p, (q) => { tube(q, [[38, 29], [44, 24], [38, 17]], c[0], 2.2); q.ellipse(37, 16, 3, 2, c[2]); }, '#8a5a1c'); }
      outlines(p);
      if (happy) for (const [x, y] of [[4, 7], [41, 5], [3, 15]]) { p.ellipse(x, y, 2, 2, K).ellipse(x, y, 1.4, 1.4, '#fff3cc').set(x + 1, y + 1, c[1]); }
      eyes(p, [17, 30], 18, happy);
      cheeks(p, [13, 34], 22);
      if (happy) p.rect(21, 26, 5, 2, TONGUE).rect(21, 28, 5, 1, K);
      over(p, (q) => pair(q, (r) => r.ellipse(20, 24, 4, 2, '#a8642c').rect(14, 22, 3, 2, '#a8642c').rect(13, 21, 2, 2, '#a8642c')), '#5c3414');
    },
    walk: little({ c: '#fff3cc', o: '#e0b860', n: '#3a4a94', y: '#ffd84a', r: '#e8485a', w: WH, m: '#a8642c' }, [
      '...nnnnn....',
      '...nnyynn...',
      '..yyyyyyyyk.',
      '..cccccccc..',
      '.ccccckcckc.',
      '.occcckcckc.',
      '.ocoocmmmmm.',
      '..cccccccc..',
      '..yrwrwrwy..',
      '..wrwrwrw...',
      '...rwrwrw...',
    ], [
      '...kk..kk...',
    ], [
      '....kkkk....',
    ]),
  },

  'week-25': { // HOCUS GECKO: a gecko with a hat full of magic
    draw(p, happy) {
      const g = ['#7fdcf0', '#3a94b8', '#d0f8ff'], hat = ['#5c3fb0', '#35236e', '#8464d8'], gold = '#ffe14a', wood = '#a8642c';
      tube(p, [[31, 40], [40, 42], [44, 36], [40, 32], [37, 35]], g[1], 2.4, 1);
      ball(p, MID, 38, 9.5, 7.5, g);
      p.ellipse(MID, 40, 6, 5, '#f0ffd8');
      pair(p, (q) => q.ellipse(15, 44, 4.5, 2, g[0]), { [g[0]]: g[1] });
      over(p, (q) => {
        ball(q, MID, 26, 15, 8.5, g);
        pair(q, (r) => ball(r, 11, 21, 6, 6, g));
      });
      over(p, (q) => {
        q.poly([[13, 17], [18, 7], [24, 2], [36, 2], [38, 7], [31, 8], [35, 17]], hat[0]);
        q.shade(hat[0], hat[1], (x, y) => x > 29 || (x > 27 && (x + y) % 2 === 0)).shade(hat[0], hat[2], (x, y) => x < 18 && y > 9);
        q.ellipse(MID, 18, 16, 3, hat[0]).ellipse(MID, 19, 16, 2, hat[1]).rect(14, 14, 20, 2, gold);
      });
      star(p, 24, 10, 3.2, gold); p.set(29, 5, gold).set(30, 11, '#cfe0ff').set(20, 12, '#cfe0ff').set(34, 4, '#cfe0ff');
      over(p, (q) => { tube(q, happy ? [[14, 36], [8, 33], [5, 28]] : [[15, 37], [10, 38], [6, 37]], g[0], 1.8); });
      over(p, (q) => q.line(5, happy ? 30 : 43, 5, happy ? 19 : 30, wood, 2));
      outlines(p);
      star(p, 5.5, happy ? 16 : 27, happy ? 4.6 : 4, gold);
      for (const x of [11, 36]) if (!happy) p.ellipse(x, 23, 3.6, 4, WH);
      eyes(p, [11, 36], 23, happy);
      cheeks(p, [13, 34], 29);
      p.set(21, 25, g[1]).set(26, 25, g[1]).path([[17, 28], [20, 30], [27, 30], [30, 28]], K);
      if (happy) { p.rect(20, 30, 8, 2, TONGUE).rect(20, 32, 8, 1, K); for (const [x, y, c] of [[4, 9, '#ff9fd0'], [12, 6, gold], [42, 13, '#ff9fd0'], [43, 24, gold], [11, 12, WH]]) spark(p, x, y, c); }
    },
    walk: little({ g: '#7fdcf0', d: '#3a94b8', h: '#7a58d0', e: '#4a3494', y: '#ffe14a', w: WH }, [
      '....hhh......',
      '...hhhhh.....',
      '.....hyhh....',
      '....hhhhhe...',
      '....yyyyyy...',
      '..eeeeeeeeee.',
      '....gggggwkg.',
      '....gggggwkg.',
      '.dd.gggggggg.',
      'd..dggggkkkk.',
      'd.ddgggggg...',
      '.ddggggggg...',
    ], [
      '...dg...dg...',
    ], [
      '....dg.dg....',
    ]),
  },

  'week-26': { // HIGH NEWT: the law in this pond
    draw(p, happy) {
      const n = ['#3fa4a0', '#1f6470', '#8fe0cc'], belly = ['#ff9a4a', '#cc5c24'], hat = ['#b87a40', '#7a4a24', '#dca468'], gold = '#ffd84a';
      tube(p, [[30, 41], [39, 42], [44, 36], [42, 29]], n[1], 3.4, 1);
      for (const [x, y] of [[38, 39], [42, 35]]) p.rect(x, y, 2, 1, belly[0]);
      ball(p, 22, 37, 11, 8.5, n);
      p.ellipse(22, 39, 7, 6.5, belly[0]).shade(belly[0], belly[1], (x, y) => (x * 3 + y * 5) % 11 === 0);
      for (const x of [13, 30]) p.ellipse(x, 44, 4.6, 2, x > 20 ? n[1] : n[0]);
      over(p, (q) => { tube(q, happy ? [[13, 34], [6, 31], [5, 25]] : [[13, 34], [8, 37], [10, 41]], n[0], 2); tube(q, [[31, 34], [36, 37], [34, 41]], n[1], 2); });
      over(p, (q) => q.poly([[9, 28], [35, 28], [31, 33], [22, 37], [13, 33]], '#e8485a').shade('#e8485a', '#a82c48', (x, y) => x > 28 || y > 34).set(17, 30, WH).set(22, 32, WH).set(27, 30, WH));
      over(p, (q) => ball(q, 22, 22, 15, 9, n));
      p.ellipse(22, 27, 10, 3, belly[0]);
      over(p, (q) => {
        q.poly([[12, 14], [13, 5], [18, 3], [22, 6], [26, 3], [31, 5], [32, 14]], hat[0]).shade(hat[0], hat[1], (x) => x > 27);
        q.poly([[3, 9], [7, 13], [37, 13], [41, 9], [38, 17], [30, 18], [14, 18], [6, 17]], hat[0]).shade(hat[0], hat[1], (x, y) => y > 16 || x > 34).rect(12, 11, 21, 2, '#5c3018');
      });
      star(p, 22.5, 40, 3.8, gold, 0.5);
      outlines(p);
      eyes(p, [15, 29], 21, happy);
      cheeks(p, [11, 33], 25, '#ffb088');
      mouth(p, 21.5, 25, happy);
      if (happy) for (const [x, y] of [[4, 20], [42, 21], [40, 4]]) spark(p, x, y, gold, 2);
      else p.line(29, 26, 35, 24, '#e8d08a').rect(35, 22, 1, 2, '#e8d08a').set(36, 23, '#e8d08a');
    },
    walk: little({ n: '#3fa4a0', d: '#1f6470', o: '#ff9a4a', h: '#b87a40', e: '#7a4a24', r: '#e8485a', y: '#ffd84a' }, [
      '......h.hh...',
      '.....hhhhh...',
      '.....eeeee...',
      '...hhhhhhhhh.',
      '.....nnnnn...',
      '.....nnknkn..',
      '.....nnknkn..',
      '.....nnoooo..',
      'n....rrrrr...',
      'dn..nnrroo...',
      '.dnnnnnyoo...',
      '..dnnnnnoo...',
    ], [
      '...nd...nd...',
    ], [
      '....nd.nd....',
    ]),
  },

  'week-27': { // GOLD RETRIEVER: a dog and a trophy, both solid gold
    draw(p, happy) {
      const g = ['#ffcf3f', '#c8801c', '#fff4b4'], base = ['#7a5a48', '#4c3430', '#a88470'], up = happy ? -5 : 0;
      p.rect(11, 40, 26, 6, base[0]).rect(11, 40, 26, 1, base[2]).rect(32, 41, 5, 5, base[1]).rect(18, 42, 12, 2, g[0]);
      p.poly([[19, 30], [28, 30], [26, 36], [33, 40], [14, 40], [21, 36]], g[0]).shade(g[0], g[1], (x, y) => y > 29 && x > 25);
      over(p, (q) => pair(q, (r) => { r.poly(happy ? [[12, 10], [5, 5], [2, 9], [3, 17], [8, 21], [12, 20]] : [[12, 9], [6, 9], [2, 15], [2, 26], [7, 29], [11, 24]], g[1]); r.poly(happy ? [[11, 12], [6, 8], [4, 10], [5, 15], [8, 18], [11, 17]] : [[11, 12], [7, 12], [4, 16], [4, 24], [7, 26], [10, 22]], '#e8a42c'); }));
      over(p, (q) => {
        ball(q, MID, 18, 14, 13.5, g);
        q.each((x, y, c) => { if (c && y < 8) q.set(x, y, null); });
        q.rect(10, 6, 28, 3, g[0]).rect(10, 6, 28, 1, g[2]).rect(33, 7, 5, 2, g[1]);
      });
      p.ellipse(MID, 24, 7.5, 5, g[2]);
      p.line(13, 12, 13, 20, WH, 2).rect(13, 22, 2, 2, WH);
      outlines(p);
      eyes(p, [18, 29], 16, happy);
      cheeks(p, [15, 32], 21, '#ff9a6a');
      p.rect(21, 20, 6, 2, K).rect(22, 22, 4, 1, K).set(22, 20, '#a88470');
      mouth(p, MID, 24, happy);
      if (happy) p.rect(22, 26, 4, 4, TONGUE).rect(23, 26, 1, 3, '#d8405a');
      star(p, 23.5, 34.5, 3.4, '#fff4b4', 0.45);
      for (const [x, y, r] of happy ? [[4, 34, 2], [42, 34, 2], [8, 2, 1], [40, 2, 1], [23, 2, 1]] : [[41, 5, 2], [5, 36, 1]]) spark(p, x, y, '#fff4b4', r);
    },
    walk: little({ y: '#ffcf3f', d: '#c8801c', l: '#fff4b4' }, [
      '......yyyyy...',
      '.....ddyyyyy..',
      '....dddyykyk..',
      '.y..dddyykyk..',
      'yy..dddylllkk.',
      'yy..dd.yllll..',
      '.yy...yyyy....',
      '.dyylyyyyyy...',
      '..dyylyyyyy...',
      '..ddyyyyyyy...',
    ], [
      '..dy.....yd...',
      '..dy.....yy...',
    ], [
      '...dy...yd....',
      '...yy...yy....',
    ]),
  },

  'week-28': { // POLLYGLOT: a macaw who never stops talking
    draw(p, happy) {
      const r = ['#f04a4a', '#a8243c', '#ff8a7a'], blue = '#3a7ce8', blueD = '#2450a4', gold = '#ffd84a', up = happy ? 1 : 0;
      p.poly([[19, 36], [28, 36], [27, 45], [23, 46], [20, 45]], blue).poly([[24, 36], [28, 36], [27, 45], [24, 45]], r[1]);
      p.rect(3, 39, 41, 3, '#a8703c').rect(3, 41, 41, 1, '#6b4020');
      over(p, (q) => pair(q, (s) => {
        const w = up ? [[13, 21], [6, 14], [2, 6], [3, 18], [5, 26], [12, 33]] : [[13, 20], [8, 25], [7, 36], [12, 38], [16, 32]];
        s.poly(w, blue).poly(up ? [[13, 21], [6, 14], [6, 18], [12, 26]] : [[13, 20], [9, 24], [9, 27], [15, 28]], gold);
      }, { [blue]: blueD, [gold]: '#d8a02c' }));
      ball(p, MID, 28, 11, 11.5, r);
      ball(p, MID, 14, 12.5, 11, r);
      p.poly([[19, 5], [21, 1], [25, 4], [29, 2], [28, 6]], r[0]);
      pair(p, (q) => q.ellipse(16, 15, 5, 5.5, WH).rect(13, 18, 5, 1, '#ffb0a0').rect(14, 20, 4, 1, '#ffb0a0'));
      p.rect(18, 38, 4, 3, '#5c5c78').rect(26, 38, 4, 3, '#5c5c78');
      outlines(p);
      eyes(p, [16, 31], 14, happy);
      p.poly([[19, 13], [28, 13], [29, 19], [25, 25], [23, 25], [18, 19]], K).poly([[20, 14], [27, 14], [28, 18], [24, 23], [19, 18]], '#f4e4c8').shade('#f4e4c8', '#c8b08c', (x) => x > 25);
      if (happy) p.rect(21, 24, 5, 2, TONGUE).rect(21, 26, 5, 1, K);
      const bubble = (x, y, w, h, tip) => { p.rect(x, y + 1, w, h - 2, K).rect(x + 1, y, w - 2, h, K).rect(x + 1, y + 1, w - 2, h - 2, WH); p.set(tip, y + h, K); };
      if (happy) { bubble(35, 2, 11, 9, 37); heart(p, 38, 4, '#ff5a72'); } else { bubble(35, 3, 11, 7, 37); for (const x of [37, 40, 43]) p.rect(x, 6, 1, 1, '#5a4a6c'); }
    },
    walk: little({ r: '#f04a4a', d: '#a8243c', b: '#3a7ce8', e: '#2450a4', y: '#ffd84a', w: WH, c: '#f4e4c8', n: '#5c5c78' }, [
      '.....r.r....',
      '....rrrrr...',
      '...rrrrwwr..',
      '...rrrwwkcc.',
      '...rrrwwkccc',
      '...rrrrww.cn',
      '..yyrrrr....',
      '..bbyrrrr...',
      '.ebbbrrrr...',
      '.eebbrrr....',
      'be.ddrr.....',
    ], [
      'bb..n..n....',
      'b...nn.nn...',
    ], [
      'bb...nn.....',
      'b....nnnn...',
    ]),
  },

  'week-29': { // CHESTNUT: a squirrel who lives in a chest and has the nut
    draw(p, happy) {
      const f = ['#d8743c', '#934022', '#ffac74'], cream = '#ffe8c8', wood = ['#a8642c', '#6b3a1c', '#cc8a4c'], gold = ['#ffd84a', '#c8882c'];
      over(p, (q) => { tube(q, [[32, 30], [39.5, 25], [38.5, 13], [31, 9]], f[0], 5, 6); q.shade(f[0], f[1], (x, y) => x > 40 || (x > 38 && (x + y) % 2 === 0)); tube(q, [[37, 24], [37, 15], [33, 11]], f[2], 1.6, 2.2); });
      ball(p, 19, 30, 9.5, 9, f); p.ellipse(18, 31, 5.5, 7, cream);
      over(p, (q) => {
        q.poly([[7, 14], [7, 3], [14, 9]], f[0]).poly([[29, 14], [30, 3], [22, 9]], f[1]).poly([[9, 11], [9, 7], [12, 10]], PINK).poly([[27, 11], [28, 7], [25, 10]], PINK);
        ball(q, 18, 17, 13, 10, f);
        q.ellipse(11, 21, 5.5, 4, cream).ellipse(24, 21, 5.5, 4, cream).ellipse(17.5, 22, 5, 3, cream);
      });
      over(p, (q) => {
        q.rect(3, 32, 38, 13, wood[0]).rect(3, 40, 38, 5, wood[1]).rect(3, 36, 38, 1, wood[1]).rect(3, 32, 38, 2, gold[0]).rect(3, 32, 4, 13, gold[0]).rect(37, 32, 4, 13, gold[1]).rect(3, 44, 38, 1, gold[1]).rect(19, 34, 6, 6, gold[0]).rect(21, 36, 2, 3, K);
      });
      const y = happy ? 24 : 28;
      over(p, (q) => { q.ellipse(18, y + 2, 4, 4.4, gold[0]).shade(gold[0], gold[1], (x) => x > 19).ellipse(18, y - 1, 4.6, 2.2, '#a8642c').rect(17, y - 4, 2, 2, '#6b3a1c').set(16, y + 2, WH); });
      over(p, (q) => { q.ellipse(13, y + 3, 2.2, 2.4, f[0]).ellipse(23, y + 3, 2.2, 2.4, f[1]); });
      outlines(p);
      const e = happy ? 14 : 16;
      eyes(p, [11, 24], e, happy);
      cheeks(p, [8, 27], e + 4);
      p.rect(16, e + 2, 4, 2, '#5c2418');
      if (!happy) mouth(p, 17.5, 20, false);
      if (happy) { p.rect(16, 18, 4, 2, TONGUE); for (const [x, v] of [[4, 24], [30, 26], [44, 34], [22, 4]]) spark(p, x, v, '#fff4b4', x === 22 ? 1 : 2); }
    },
    walk: little({ f: '#d8743c', d: '#934022', l: '#ffac74', c: '#ffe8c8', y: '#ffd84a', o: '#c8882c', b: '#a8642c' }, [
      '.fff...f..f...',
      'flllf..ffff...',
      'flfff.ffffff..',
      'flf...ffkfkf..',
      'dfl...ffkfkcc.',
      'dffl..fffccc..',
      '.dffl.ffffbb..',
      '..dfffffffyyb.',
      '...dfffccfyo..',
      '...dfffcccf...',
      '...ddffcccf...',
    ], [
      '...ff...ff....',
    ], [
      '....fffff.....',
    ]),
  },

  'week-30': { // CLOWNFIN: a clownfish who takes it seriously
    draw(p, happy) {
      const o = ['#ff8a3c', '#c8501c', '#ffbc80'], red = '#f0384c', blue = '#5fb4ff', gold = '#ffe14a', flap = happy ? -3 : 0;
      over(p, (q) => { q.poly([[34, 29], [45, 18 + flap], [43, 29], [45, 40 + flap], [34, 33]], o[0]).shade(o[0], o[1], (x, y) => y > 30).poly([[42, 21 + flap], [45, 18 + flap], [44, 25 + flap]], WH); });
      p.poly([[17, 18], [24, 11], [33, 14], [34, 20]], o[1]);
      ball(p, 22, 29, 17.5, 13.5, o);
      const band = (a, b) => p.each((x, y, c) => { if (!o.includes(c) || y < 15) return; const bend = ((y - 29) / 13.5) ** 2 * 3; if (x > a - bend && x < b - bend) p.set(x, y, x < a - bend + 1 || x > b - bend - 1 ? K : WH); });
      band(28, 34);
      over(p, (q) => { for (let i = 0; i < 7; i++) q.ellipse(6 + i * 5, 41 + (i % 2), 3.6, 3, i % 2 ? gold : blue); });
      over(p, (q) => q.poly([[13, 17], [19, 2], [27, 17]], blue).poly([[15, 13], [16, 10], [24, 10], [25, 13]], gold).poly([[17, 7], [18, 5], [21, 5], [22, 7]], gold).ellipse(19.5, 3.4, 2, 2, red));
      over(p, (q) => q.ellipse(33, 32, 5, 3 + (happy ? 1 : 0), o[2]), o[1]);
      p.ellipse(7, 18, 3.4, 3.4, '#ff6fb0').ellipse(10, 15, 2.6, 2.6, '#ff6fb0').ellipse(30, 17, 3, 3, '#ff6fb0');
      outlines(p);
      for (const x of [10, 23]) if (!happy) p.ellipse(x, 25, 3.4, 4, WH);
      eyes(p, [10, 23], 25, happy);
      cheeks(p, [6, 26], 30, '#ff5a72');
      over(p, (q) => ball(q, 16.5, 29, 3.2, 3, [red, '#a8182c', '#ffb0b8']));
      mouth(p, 16.5, 33, happy);
      if (happy) for (const [x, y] of [[4, 6], [38, 7], [43, 12]]) p.ring(x, y, 2.4, 2.4, '#c4e8ff', 1);
    },
    walk: little({ o: '#ff8a3c', d: '#c8501c', w: WH, r: '#f0384c', b: '#5fb4ff', y: '#ffe14a', p: '#ff6fb0' }, [], [
      '......r.......',
      '.....bbb......',
      '.....yyyy.....',
      '....bbbbbb....',
      'o...poooop....',
      'oo.owwoooooo..',
      '.oookwwokookr.',
      '.dooowwokookrr',
      '.dddkwwoooooo.',
      'dd..dwwookkk..',
      'd...bbyybbyy..',
      '.....bbyybb...',
      '..............',
    ], [
      '..............',
      '......r.......',
      '.....bbb......',
      '.....yyyy.....',
      '....bbbbbb....',
      '....poooop....',
      '.o.owwoooooo..',
      '.oookwwokookr.',
      '.oooowwokookrr',
      '.oddkwwoooooo.',
      '.d..dwwookkk..',
      '....bbyybbyy..',
      '.....bbyybb...',
    ]),
  },

  'week-31': { // ROMAINUS: a head of salad greens who thinks he is an emperor
    draw(p, happy) {
      const g = ['#6fcf5a', '#2f8a44', '#c0f49a'], rib = '#eaffc8', gold = ['#ffd84a', '#c8882c'], red = ['#e8485a', '#a82c48'], up = happy ? -5 : 0;
      pair(p, (q) => q.rect(16, 42, 5, 4, gold[0]).rect(15, 45, 7, 1, gold[1]));
      p.poly([[9, 27], [5, 42], [42, 42], [38, 27]], red[0]).shade(red[0], red[1], (x) => x > 34 || x < 9);
      const fr = (x, y, rx, ry, c) => { for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; p.ellipse(x + Math.cos(a) * rx, y + Math.sin(a) * ry, 2.2, 2.2, c); } p.ellipse(x, y, rx, ry, c); };
      fr(13, 17, 6.5, 12, g[1]); fr(34, 17, 6.5, 12, g[1]); fr(23.5, 15, 8, 11, g[0]);
      p.rect(23, 4, 2, 14, rib).line(12, 8, 14, 20, '#5fb85a').line(35, 8, 33, 20, '#5fb85a');
      over(p, (q) => { ball(q, MID, 28, 13, 12.5, g); q.ellipse(MID, 30, 9, 9, rib); for (const [x, y] of [[13, 33], [33, 33], [15, 37], [31, 37]]) q.rect(x, y, 2, 2, g[1]); }, g[1]);
      over(p, (q) => pair(q, (r) => { for (const [x, y] of [[11, 25], [11, 21], [14, 18], [18, 17]]) r.poly([[x, y + 2], [x - 3, y - 2], [x + 1, y - 3], [x + 3, y]], gold[0]); }, { [gold[0]]: gold[1] }), '#7a4a14');
      over(p, (q) => { q.ellipse(39, 36 + up, 6, 6.6, '#d89a4c').rect(34, 31 + up, 11, 11, '#d89a4c').rect(36, 33 + up, 7, 7, '#f0c078').rect(38, 35 + up, 1, 1, '#b07030').rect(41, 37 + up, 1, 1, '#b07030').rect(37, 38 + up, 1, 1, '#b07030'); });
      over(p, (q) => tube(q, happy ? [[12, 33], [6, 28], [5, 21]] : [[12, 35], [7, 37], [6, 32]], g[1], 1.8, 2));
      outlines(p);
      eyes(p, [18, 29], 27, happy);
      cheeks(p, [16, 31], 31);
      mouth(p, MID, 31, happy);
      if (!happy) p.line(16, 23, 20, 24, K).line(31, 23, 27, 24, K);
      if (happy) { for (const [x, y] of [[4, 10], [43, 9]]) spark(p, x, y, gold[0], 2); }
    },
    walk: little({ g: '#6fcf5a', d: '#2f8a44', l: '#eaffc8', y: '#ffd84a', r: '#e8485a', e: '#a82c48', b: '#d89a4c' }, [
      '....gg.gg...',
      '..dggglggd..',
      '..ddgglggd..',
      '...ggglggg..',
      '...yyggyyg..',
      '..ylllllly..',
      '..glllklkl..',
      '..glllklkl..',
      '.rrglllllg..',
      '.rrrggggbbb.',
      'errrggggbbb.',
      'eerrrgggbbb.',
    ], [
      '...yy..yy...',
    ], [
      '....yyyy....',
    ]),
  },

  'week-32': { // COYODEL: a coyote who howls, and plays along
    draw(p, happy) {
      const f = ['#6a74b8', '#3c4280', '#a0acdf'], cream = '#e8ecff', wood = ['#e8883c', '#a84c1c', '#ffbc74'], up = happy ? -2 : 0;
      p.ellipse(34, 13, 11, 11, '#ffe9a0').ellipse(37, 10, 2, 2, '#e8c870').ellipse(31, 7, 1.4, 1.4, '#e8c870').ellipse(40, 16, 1.6, 1.6, '#e8c870');
      tube(p, [[30, 41], [39, 42], [44, 36]], f[1], 3, 1.6);
      ball(p, 21, 37, 11, 8.5, f);
      for (const x of [13, 27]) p.ellipse(x, 44, 4.4, 2, x > 20 ? f[1] : f[0]);
      over(p, (q) => {
        q.poly([[7, 16 + up], [4, 3 + up], [15, 10 + up]], f[0]).poly([[31, 16 + up], [35, 3 + up], [24, 10 + up]], f[1]).poly([[8, 13 + up], [7, 7 + up], [12, 11 + up]], PINK).poly([[30, 13 + up], [32, 7 + up], [27, 11 + up]], PINK);
        ball(q, 19.5, 19 + up, 13.5, 10, f);
        q.poly([[6, 20 + up], [3, 25 + up], [10, 27 + up]], f[0]).poly([[33, 20 + up], [37, 25 + up], [29, 27 + up]], f[1]);
        q.ellipse(19.5, 25 + up, 9, 5, cream);
      });
      over(p, (q) => {
        q.poly([[25, 32], [40, 23], [42, 26], [27, 36]], '#7a4424').rect(39, 20, 5, 6, '#5c3018').rect(38, 21, 1, 1, '#ffe14a').rect(44, 22, 1, 1, '#ffe14a').rect(44, 24, 1, 1, '#ffe14a');
        ball(q, 23, 35, 6, 5.6, wood); ball(q, 14, 38, 8, 7, wood);
        q.ellipse(17, 37, 3, 3, '#4c2414').line(9, 41, 40, 24, '#fff1d0');
      });
      over(p, (q) => { tube(q, [[8, 30], [6, 34], [11, 36 + (happy ? 2 : 0)]], f[0], 2); });
      over(p, (q) => { tube(q, [[30, 31], [36, 33], [35, 28]], f[1], 1.8); });
      outlines(p);
      eyes(p, [13, 26], 18 + up, happy, K);
      cheeks(p, [9, 29], 23 + up);
      p.rect(17, 21 + up, 5, 2, K).rect(18, 23 + up, 3, 1, K);
      if (happy) { mouth(p, 19.5, 23, true); for (const [x, y] of [[4, 27], [42, 33]]) p.rect(x, y, 2, 2, '#ffe14a').rect(x + 2, y - 5, 1, 6, '#ffe14a').rect(x + 2, y - 5, 2, 1, '#ffe14a'); }
      else mouth(p, 19.5, 25, false);
    },
    walk: little({ f: '#7f8ad0', d: '#4a5298', c: '#e8ecff', o: '#e8883c', b: '#a84c1c', n: '#7a4424', p: PINK }, [
      '.....f...f....',
      '.....ff.ff....',
      '.....fffff....',
      '....ffffkfk...',
      '....ffffkfkcc.',
      'd...fffffcccck',
      'dd..dffffccc..',
      '.dd..fffff.nn.',
      '..dfooofoonn..',
      '..ffobbooof...',
      '..dfooobof....',
      '..ddffooff....',
    ], [
      '..df....fd....',
    ], [
      '...df..fd.....',
    ]),
  },

  'week-33': { // TORTOWN: a tortoise with a town on his shell
    draw(p, happy) {
      const s = ['#c8a878', '#8a6844', '#ecd4a8'], skin = ['#a8c87a', '#648848', '#d4eca8'], grass = ['#6fc85a', '#3f8a3c'], roof = ['#e8584a', '#a83438'], lit = happy ? '#fff6a0' : '#ffd86a';
      for (const x of [19, 38]) p.ellipse(x, 41, 5, 4, skin[1]).rect(x - 5, 43, 10, 2, skin[1]);
      p.poly([[42, 38], [46, 41], [42, 41]], skin[1]);
      ball(p, 28, 31, 17, 12, s);
      p.each((x, y, c) => { if (s.includes(c) && y > 39) p.set(x, y, null); });
      for (const x of [19, 38]) p.ellipse(x, 42, 5, 3, skin[1]).rect(x - 5, 43, 10, 2, skin[1]);
      p.rect(12, 37, 33, 3, s[1]);
      for (const [x, y] of [[18, 31], [28, 31], [38, 31]]) p.poly([[x - 4, y], [x - 2, y - 3], [x + 2, y - 3], [x + 4, y], [x + 2, y + 4], [x - 2, y + 4]], s[1]);
      over(p, (q) => q.ellipse(28, 24, 16, 6, grass[0]).shade(grass[0], grass[1], (x, y) => x > 38 || y > 27));
      const house = (x, y, w, h, c) => over(p, (q) => { q.rect(x, y, w, h, c).rect(x + w - 2, y, 2, h, '#c8b4a0').poly([[x - 2, y], [x + w / 2, y - w * 0.7], [x + w + 2, y]], roof[0]).poly([[x + w / 2, y - w * 0.7], [x + w + 2, y], [x + w / 2 + 1, y]], roof[1]); });
      house(34, 15, 7, 8, '#fff1d8'); p.rect(36, 17, 2, 3, lit);
      house(15, 16, 7, 8, '#ffe0e8'); p.rect(17, 18, 2, 3, lit);
      over(p, (q) => { q.rect(24, 10, 8, 14, '#fff1d8').rect(30, 10, 2, 14, '#c8b4a0').poly([[22, 10], [28, 2], [34, 10]], '#5f8ce8').poly([[28, 2], [34, 10], [29, 10]], '#3a5cb0'); });
      p.rect(26, 12, 3, 3, WH).rect(27, 13, 1, 2, K).rect(26, 19, 3, 5, '#a8642c');
      over(p, (q) => ball(q, 43, 21, 2.8, 3.4, [grass[1], '#25603a']));
      over(p, (q) => { ball(q, 10, happy ? 28 : 31, 8.5, 8.5, skin); });
      outlines(p);
      const y = happy ? 27 : 30;
      eyes(p, [6, 13], y, happy);
      cheeks(p, [4, 16], y + 4);
      mouth(p, 9, y + 4, happy);
      if (happy) for (const [x, v, c] of [[8, 6, '#ff9fd0'], [40, 5, '#ffe14a'], [13, 11, '#5fe0e0'], [44, 11, '#ff9fd0'], [4, 14, '#ffe14a']]) p.rect(x, v, 2, 2, c);
      else p.rect(38, 8, 2, 2, '#d8d4e8').rect(40, 5, 3, 2, '#d8d4e8');
    },
    walk: little({ s: '#c8a878', d: '#8a6844', g: '#6fc85a', k: K, r: '#e8584a', b: '#5f8ce8', w: '#fff1d8', y: '#ffd86a', t: '#a8c87a', u: '#648848' }, [
      '.....b........',
      '....bbb.......',
      '.r..www..r....',
      'rrr.wyw.rrr...',
      'wyw.www.wyw...',
      'gggggggggggtt.',
      'ssdssdssdstttt',
      'sdddsddsddtktk',
      'ssdssdssdstktk',
      'dddddddddddttt',
    ], [
      '.uuu...uuu....',
      '.uuu..........',
    ], [
      '..uuu.uuu.....',
      '......uuu.....',
    ]),
  },

  'week-34': { // SLOWLIDAY: a sloth who left work early
    draw(p, happy) {
      const f = ['#b8946c', '#7c5c44', '#e0c49c'], face = '#f4e0c0', leafy = ['#5fc85a', '#2f8a44'], shade = '#2c2c4c';
      p.rect(2, 4, 44, 4, '#8a5a34').rect(2, 7, 44, 1, '#5c3820');
      leaf(p, 6, 7, 2, 14, 2.6, leafy); leaf(p, 41, 7, 45, 14, 2.6, leafy);
      ball(p, MID, 36, 11.5, 9, f);
      p.ellipse(MID, 38, 7, 6, f[2]);
      over(p, (q) => pair(q, (r) => tube(r, [[15, 33], [8, 25], [10, 14], [11, 6]], f[0], 3, 2.4), { [f[0]]: f[1] }));
      pair(p, (q) => q.rect(9, 3, 1, 5, '#fff1d8').rect(11, 3, 1, 5, '#fff1d8').rect(13, 3, 1, 5, '#fff1d8'));
      pair(p, (q) => q.ellipse(16, 44, 4, 2, f[1]));
      over(p, (q) => { ball(q, MID, 22, 13, 10.5, f); q.ellipse(MID, 23.5, 10, 7.5, face); });
      over(p, (q) => { for (let i = 0; i < 6; i++) { const x = 12 + i * 4.6; q.ellipse(x, 32 + Math.sin((i / 5) * Math.PI) * 2.6, 2.6, 2.4, ['#ff6fb0', '#ffe14a', '#ff8a3c'][i % 3]); } });
      over(p, (q) => { ball(q, 36, 38, 5.6, 5, ['#8a5a34', '#5c3820', '#b8845c']); q.ellipse(36, 34, 5, 1.6, WH).line(37, 34, 40, 27, '#ff5a72').rect(40, 26, 3, 1, '#ff5a72'); });
      over(p, (q) => tube(q, [[28, 38], [31, 41], [33, 40]], f[0], 2));
      outlines(p);
      const y = happy ? 14 : 19;
      if (happy) { eyes(p, [18, 29], 22, true); cheeks(p, [15, 32], 26); }
      p.rect(13, y, 22, 1, K).rect(14, y, 8, 5, K).rect(26, y, 8, 5, K).rect(15, y + 5, 6, 1, K).rect(27, y + 5, 6, 1, K);
      for (const x of [15, 27]) p.rect(x, y + 1, 6, 3, shade).line(x + 1, y + 3, x + 3, y + 1, '#8fa4ff');
      p.rect(22, 25, 4, 2, '#4c3430');
      mouth(p, MID, 27, happy);
      if (!happy) cheeks(p, [15, 32], 27);
      if (happy) for (const [x, y] of [[23, 10], [43, 21], [4, 22]]) spark(p, x, y, '#ffe14a', 1);
    },
    walk: little({ f: '#b8946c', d: '#7c5c44', c: '#f4e0c0', l: '#e0c49c', p: '#ff6fb0', y: '#ffe14a', b: '#8fa4ff' }, [
      '....fffff...',
      '...fffffff..',
      '..ffffccccc.',
      '..ffkkkkkkk.',
      '..fffkbkkbk.',
      '..fffckcckc.',
      '..ffffcckkc.',
      '...ffffccc..',
      '...pypypyp..',
      '..dffflll...',
      '.ddffflll...',
      '.d.ffflll...',
    ], [
      '...dd..ff...',
    ], [
      '....ddff....',
    ]),
  },

  'week-35': { // ERLENMEOW: a cat who fits in any flask
    draw(p, happy) {
      const c = ['#8f5fe0', '#5a349c', '#c09cff'], glass = '#c4ecff', glassD = '#7ab8dc';
      p.poly([[17, 24], [30, 24], [30, 30], [43, 44], [40, 46], [7, 46], [4, 44], [17, 30]], c[0]);
      p.shade(c[0], c[1], (x, y) => x > 26 + (y - 24) * 0.5 || y > 43 || (x > 23 + (y - 24) * 0.5 && (x + y) % 2 === 0));
      for (const [x, y, r] of happy ? [[14, 39, 2], [32, 36, 1.6], [25, 33, 1.4], [36, 41, 1.4], [20, 43, 1.2]] : [[13, 40, 1.6], [34, 40, 1.4], [30, 35, 1]]) p.ellipse(x, y, r, r, c[2]);
      p.line(17, 24, 17, 30, glass).line(16, 30, 4, 43, glass, 2).line(30, 24, 30, 30, glassD).line(31, 30, 43, 43, glassD, 2).rect(5, 44, 38, 2, glassD).rect(5, 44, 18, 1, glass);
      p.line(12, 37, 9, 41, WH, 2);
      for (const y of [33, 36, 39]) p.rect(29 + (y - 33), y, 4, 1, WH);
      over(p, (q) => { q.rect(14, 22, 20, 3, glass).rect(28, 22, 6, 3, glassD); });
      over(p, (q) => {
        q.poly([[10, 13], [11, 1], [20, 7]], c[0]).poly([[37, 13], [36, 1], [27, 7]], c[1]).poly([[12, 9], [13, 5], [17, 8]], PINK).poly([[35, 9], [34, 5], [30, 8]], PINK);
        ball(q, MID, 14, 14, 9.5, c);
        q.ellipse(MID, 19, 5.5, 3, '#e8dcff');
      });
      over(p, (q) => pair(q, (r) => r.ellipse(happy ? 7 : 16, happy ? 21 : 24, 2.8, 2.4, c[0]) && (happy ? tube(r, [[14, 24], [9, 24], [7, 20]], c[0], 1.8, 2.2) : r), { [c[0]]: c[1] }));
      over(p, (q) => q.ellipse(21, 38, 4, 3.4, '#b48cf8').ellipse(21, 39, 1.8, 1.4, PINK).rect(18, 35, 1, 1, PINK).rect(21, 34, 1, 1, PINK).rect(24, 35, 1, 1, PINK), c[1]);
      outlines(p);
      eyes(p, [17, 30], 12, happy);
      cheeks(p, [13, 34], 16);
      p.rect(22, 15, 4, 1, '#ff7ab0').rect(23, 16, 2, 1, '#ff7ab0');
      mouth(p, MID, 17, happy);
      pair(p, (q) => q.line(6, 14, 10, 15, WH).line(6, 18, 10, 17, WH));
      if (happy) for (const [x, y] of [[42, 27], [5, 30]]) p.ring(x, y, 2, 2, '#c09cff', 1);
    },
    walk: little({ c: '#8f5fe0', d: '#5a349c', l: '#c09cff', g: '#c4ecff', b: '#7ab8dc', p: PINK, w: WH }, [
      '...cc..cc...',
      '...cccccc...',
      '...ccckck...',
      '...ccckckp..',
      '...cccccc...',
      '...gggggb...',
      '....gccb....',
      '...gcccdb...',
      '..gcclccdb..',
    ], [
      '.gccccclcdb.',
      'gwccpcccccdb',
      'gwcccccclcdb',
      'ggggggbbbbbb',
    ], [
      '.gcclcccddb.',
      'gwcccccpccdb',
      'gwclccccccdb',
      'ggggggbbbbbb',
    ]),
  },

  'week-36': { // SONARWHAL: a narwhal with very good hearing
    draw(p, happy) {
      const b = ['#7f98e0', '#445aa8', '#bccdff'], belly = '#eef2ff', or = ['#ff8a3c', '#c2501c'], horn = '#fff1c8', flap = happy ? -3 : 0;
      over(p, (q) => q.poly([[34, 36], [40, 30], [37, 22 + flap], [42, 24 + flap], [44, 21 + flap], [46, 28 + flap], [43, 37], [36, 42]], b[1]));
      ball(p, 21.5, 31, 17, 13.5, b);
      p.each((x, y, c) => { if (c && x < 37 && y > 35 && ((x - 21) / 14) ** 2 + ((y - 32) / 11.5) ** 2 < 1) p.set(x, y, belly); });
      for (const [x, y] of [[27, 21], [31, 24], [30, 20]]) p.rect(x, y, 2, 1, b[1]);
      over(p, (q) => { tube(q, [[5, 27], [8, 17], [21.5, 13.5], [35, 17], [38, 27]], '#3a3a5c', 1.4); });
      over(p, (q) => { q.ellipse(5.5, 29, 3.6, 5.4, or[0]).ellipse(37.5, 29, 3.6, 5.4, or[1]).rect(6, 26, 1, 6, '#ffd0a0'); });
      over(p, (q) => q.poly([[17, 21], [27, 21], [23, 2], [21, 2]], horn).shade(horn, '#d8a85c', (x, y) => (y * 2 + x) % 9 < 3));
      over(p, (q) => q.ellipse(11, 43, 4.4, 2.4, b[1]).ellipse(31, 43, 4.4, 2.4, b[1]));
      outlines(p);
      eyes(p, [14, 29], 28, happy);
      cheeks(p, [11, 32], 33);
      mouth(p, 21.5, 32, happy);
      const rings = happy ? 3 : 1;
      for (let i = 0; i < rings; i++) for (const a of [-0.5, -0.25, 0, 0.25, 0.5]) { const r = 8 + i * 4; p.set(26 + Math.cos(a - 0.6) * r * 1.2, 10 + Math.sin(a - 0.6) * r, '#8fe4ff').set(17 - Math.cos(a - 0.6) * r * 1.2, 10 + Math.sin(a - 0.6) * r, '#8fe4ff'); }
    },
    walk: little({ b: '#7f98e0', d: '#445aa8', w: '#eef2ff', o: '#ff8a3c', h: '#fff1c8', n: '#5a5a8c' }, [], [
      '...........h..',
      '..........h...',
      '....nnnn.h....',
      'd..nbbbbnb....',
      'dd.nbbbbbbb...',
      '.ddoobbbkbk...',
      '.dboobbbkbkb..',
      '.dboobbbbbbb..',
      '.ddwwwwwwwww..',
      '..ddwwwwwww...',
      '...dd...dd....',
      '..............',
    ], [
      '..............',
      '...........h..',
      '..........h...',
      '....nnnn.h....',
      '...nbbbbnb....',
      'dd.nbbbbbbb...',
      '.ddoobbbkbk...',
      'ddboobbbkbkb..',
      '.dboobbbbbbb..',
      '..dwwwwwwwww..',
      '..ddwwwwwww...',
      '....dd...dd...',
    ]),
  },
};
