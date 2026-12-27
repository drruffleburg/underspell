// The pets of the Tower of Syllables. Like the words there, each one is two or
// three things snapped together. How to draw a pet is in pets/README.md.
import { ball, bolt, cheeks, eyes, flame, K, little, MID, mouth, outlines, over, pair, PINK, spark, TONGUE, tube, WH } from './draw.mjs';

export default {
  'g3-01': { // DUCKTOPUS: a duck on top, an octopus below
    draw(p, happy) {
      const b = ['#5fb4ff', '#2f6fd0', '#b0e0ff'], or = '#ff9a3c', orD = '#c8641c', up = happy ? -5 : 0;
      const arms = [[[13, 31], [7, 34], [4, 28 + up]], [[14, 34], [8, 39], [3, 37 + up]], [[17, 36], [13, 42], [8, 43]], [[21, 36], [20, 42], [17, 44]]];
      for (const arm of arms) over(p, (q) => pair(q, (r) => tube(r, arm, b[0], 2.9, 1.6), { [b[0]]: b[1] }));
      ball(p, MID, 31, 11, 7, b);
      tube(p, [[23, 8], [21, 4], [25, 2]], b[0], 1.2, 0.8);
      tube(p, [[25, 8], [27, 5], [30, 5]], b[1], 1, 0.6);
      ball(p, MID, 19, 14.5, 12.5, b);
      for (const [x, y] of [[8, 37], [12, 39], [14, 42], [20, 41]]) pair(p, (q) => q.rect(x, y, 1, 1, b[2]));
      outlines(p);
      if (happy) over(p, (q) => q.ellipse(MID, 28, 5, 2.6, orD).rect(21, 27, 6, 2, TONGUE));
      over(p, (q) => q.ellipse(MID, 24, 8, 3, or).rect(16, 25, 16, 1, orD).rect(21, 22, 1, 1, orD).rect(26, 22, 1, 1, orD));
      eyes(p, [15, 32], 17, happy);
      cheeks(p, [11, 36], 22);
    },
    walk: little({ b: '#5fb4ff', d: '#2f6fd0', r: '#ff9a3c' }, [
      '.....bb.....',
      '...bbbbbb...',
      '..bbbbbbbb..',
      '..bbbbkbkb..',
      '..bbbbkbkb..',
      '..bbbbbbrrrr',
      '..bbbbbbrrr.',
      '...bbbbbb...',
      '..ddbbbbbd..',
    ], [
      '.bb.bb.bb.b.',
      'bb..b..b..bb',
    ], [
      'bb.bb.bb.bb.',
      '.b..bb.bb..b',
    ]),
  },

  'g3-02': { // BUNNICLE: a bunny with icicles for ears
    draw(p, happy) {
      const fur = ['#dff6ff', '#9ccfe6', WH], ice = '#8fe4ff', iceD = '#3f9cc4', out = happy ? 3 : 0;
      pair(p, (q) => {
        q.poly([[11, 18], [9 - out, 9], [13 - out, 1], [17 - out / 2, 9], [20, 16]], ice);
        q.poly([[16, 17], [15 - out / 2, 9], [13 - out, 1], [17 - out / 2, 9], [20, 16]], iceD);
        q.line(12 - out / 2, 9, 13, 14, WH);
      });
      ball(p, 37, 38, 5, 4.5, fur);
      ball(p, MID, 37, 12, 8, fur);
      pair(p, (q) => q.ellipse(17, 43, 5, 2.6, fur[0]).rect(14, 45, 7, 1, fur[1]));
      over(p, (q) => ball(q, MID, 25, 15, 11.5, fur), fur[1]);
      p.ellipse(MID, 38, 5, 4, WH);
      outlines(p);
      if (happy) for (const [x, y] of [[4, 22], [43, 20], [42, 8], [4, 38]]) spark(p, x, y, ice, 2).set(x, y, WH);
      else p.rect(36, 5, 2, 3, ice).set(36, 4, ice);
      eyes(p, [15, 32], 24, happy);
      cheeks(p, [11, 36], 28);
      p.rect(22, 26, 4, 2, '#ff8fb4').rect(23, 28, 2, 1, '#ff8fb4');
      mouth(p, MID, 29, happy);
      if (!happy) p.rect(23, 30, 2, 2, WH);
    },
    walk: little({ w: '#dff6ff', d: '#9ccfe6', i: '#8fe4ff', j: '#3f9cc4', p: '#ff8fb4' }, [
      '...i...i....',
      '...ij..ij...',
      '...ij..ij...',
      '...iij.iij..',
      '..wwwwwwww..',
      '..wwwwwwwww.',
      '..wwwwkwkww.',
      '..wwwwkwkwp.',
      '..dwwwwwwww.',
      'ww.dwwwwww..',
      'wwwwwwwwww..',
    ], [
      '.dwwd..wwd..',
    ], [
      '...dww.wwwd.',
    ]),
  },

  'g3-03': { // LLAMP: a llama wearing a lampshade, which lights up when he is happy
    draw(p, happy) {
      const wool = ['#fff3d6', '#d8b98a', WH], shade = happy ? '#ffe14a' : '#e8c070', shadeD = happy ? '#ffb52c' : '#b98a44', trim = '#c25a3c';
      ball(p, MID, 38, 13, 6.5, wool);
      for (const x of [13, 19, 25, 31]) p.rect(x, 41, 4, 5, x > 20 ? wool[1] : wool[0]).rect(x, 44, 4, 2, '#8a5a34');
      p.rect(17, 24, 14, 14, wool[0]).shade(wool[0], wool[1], (x, y) => x > 28 && y > 26 && y < 36);
      for (const [x, y] of [[17, 31], [17, 35], [30, 31], [30, 35]]) p.ellipse(x, y, 2.5, 2.5, x > 20 ? wool[1] : wool[0]);
      pair(p, (q) => q.poly([[15, 20], [8, 15], [6, 19], [12, 24]], wool[0]).poly([[14, 21], [9, 17], [9, 19], [12, 22]], PINK));
      ball(p, MID, 24, 10, 9, wool);
      p.ellipse(MID, 28, 6, 4, WH);
      over(p, (q) => q.poly([[17, 3], [31, 3], [39, 18], [9, 18]], shade).shade(shade, shadeD, (x, y) => x > 28 + (y - 3) * 0.45 || (x > 25 + (y - 3) * 0.45 && (x + y) % 2 === 0)).rect(9, 17, 31, 2, trim).rect(17, 2, 14, 2, trim));
      p.line(36, 19, 36, 27, '#ffe14a').rect(35, 28, 3, 3, '#ffb52c');
      outlines(p);
      if (happy) for (const [x0, y0, x1, y1] of [[6, 10, 2, 8], [9, 5, 7, 1], [41, 10, 45, 8], [38, 5, 40, 1], [5, 16, 1, 17], [42, 16, 46, 17]]) p.line(x0, y0, x1, y1, '#ffe14a');
      eyes(p, [18, 29], 23, happy);
      cheeks(p, [16, 31], 27);
      p.rect(22, 26, 4, 2, '#8a5a34');
      mouth(p, MID, 28, happy);
    },
    walk: little({ w: '#fff3d6', d: '#d8b98a', y: '#ffe14a', o: '#ffb52c', t: '#c25a3c', h: '#8a5a34' }, [
      '......yyy...',
      '.....yyyyo..',
      '....yyyyyyo.',
      '....tttttttt',
      '.....wwwkw..',
      '.....wwwkww.',
      '.....wwwwwh.',
      '.....wwww...',
      '.wwwwwwww...',
      'wwwwwwwww...',
      'dwwwwwwwd...',
    ], [
      '.wd.....wd..',
      '.hh.....hh..',
    ], [
      '..wd...wd...',
      '..hh...hh...',
    ]),
  },

  'g3-04': { // BROCCOLION: a lion whose mane is broccoli
    draw(p, happy) {
      const g = ['#4fb04a', '#25733a', '#8fdc6a'], stem = ['#dcf0a0', '#a4c462', '#f4ffd0'];
      tube(p, [[31, 42], [39, 42], [41, 35]], stem[1], 2, 1.6);
      ball(p, 41, 32, 4, 4, g);
      ball(p, MID, 37, 9.5, 8.5, stem);
      pair(p, (q) => q.ellipse(17, 43, 4.5, 2.6, stem[0]).rect(14, 45, 6, 1, stem[1]));
      const around = Array.from({ length: 11 }, (_, i) => (i / 11) * Math.PI * 2 + Math.PI / 2 + 0.28);
      for (const a of around) ball(p, MID + Math.cos(a) * 14, 20 - Math.sin(a) * 12, happy ? 6.6 : 6, happy ? 6.4 : 5.8, g);
      for (const a of around) for (const [r, t] of [[1.18, 0.1], [1.05, -0.16], [1.35, -0.05]]) p.set(MID + Math.cos(a + t) * 13 * r, 20 - Math.sin(a + t) * 11.5 * r, g[1]);
      over(p, (q) => ball(q, MID, 21, 11.5, 10.5, stem), g[1]);
      p.ellipse(MID, 27, 6, 3.5, stem[2]);
      outlines(p);
      eyes(p, [17, 30], 20, happy);
      cheeks(p, [14, 33], 24);
      p.rect(21, 23, 6, 1, '#4a7a34').rect(22, 24, 4, 1, '#4a7a34').rect(23, 25, 2, 1, '#4a7a34');
      mouth(p, MID, 26, happy);
      for (const x of [17, 28]) p.set(x, 27, stem[1]).set(x + 2, 28, stem[1]);
    },
    walk: little({ g: '#4fb04a', d: '#25733a', l: '#8fdc6a', s: '#dcf0a0', t: '#a4c462', n: '#4a7a34' }, [
      '.....gg.gg....',
      '....glggggg...',
      '....gdggggdg..',
      '...ggsssssgg..',
      '...glsskskgd..',
      '...ggsskskgg..',
      '.g..gsssssn...',
      'glg.gdssssg...',
      '.g...gggdg....',
      '..tttssssst...',
      '....sssssst...',
    ], [
      '....st..st....',
    ], [
      '.....stst.....',
    ]),
  },

  'g3-05': { // ARMADILAVA: an armadillo with lava between its plates
    draw(p, happy) {
      const rock = ['#7d6a66', '#4a3b40', '#a8918a'], skin = ['#c9a48c', '#8f6a5c', '#e4c8b0'], hot = '#ff7a2c', hotter = happy ? '#fff1a0' : '#ffc83c';
      tube(p, [[39, 37], [44, 40], [45, 44]], rock[1], 2, 0.8);
      for (const x of [23, 38]) p.ellipse(x, 41, 4, 4, skin[1]).rect(x - 4, 43, 8, 2, skin[1]);
      ball(p, 28, 26, 17, 15.5, rock);
      p.each((x, y, c) => { if (c && y > 37 && (c === rock[0] || c === rock[1] || c === rock[2]) && x < 43) p.set(x, y, null); });
      for (const x of [23, 38]) p.ellipse(x, 41, 4, 4, skin[1]).rect(x - 4, 43, 8, 2, skin[1]);
      for (const k of [-9, -2, 5, 12]) for (let y = 11; y < 38; y++) {
        const x = 28 + k + Math.sqrt(Math.max(0, 1 - ((y - 26) / 16) ** 2)) * k * 0.35 + 2;
        if (p.get(Math.round(x), y)) p.set(x, y, hotter).set(x - 1, y, hot);
      }
      p.rect(12, 36, 32, 2, hot).rect(14, 37, 28, 1, hotter);
      for (const [x, y] of [[25, 18], [33, 17], [25, 29], [33, 30], [40, 25]]) p.rect(x, y, 2, 1, rock[2]);
      over(p, (q) => {
        q.poly([[6, 22], [3, 12], [10, 17]], skin[0]).poly([[17, 21], [19, 11], [12, 17]], skin[0]);
        q.poly([[6, 18], [5, 14], [8, 17]], PINK).poly([[16, 18], [17, 14], [14, 17]], PINK);
        ball(q, 12, 28, 10, 9, skin);
        q.ellipse(10, 33, 5, 3.5, skin[2]);
      });
      outlines(p);
      if (happy) for (const [x, y, h] of [[22, 11, 9], [32, 11, 10], [40, 17, 8]]) flame(p, x, y, 6, h, [hot, '#ffc83c']);
      eyes(p, [7, 16], 26, happy);
      cheeks(p, [4, 18], 30);
      p.rect(9, 30, 4, 2, '#5a3438');
      mouth(p, 10, 33, happy);
    },
    walk: little({ r: '#7d6a66', d: '#4a3b40', h: '#ff7a2c', y: '#ffc83c', s: '#c9a48c', t: '#8f6a5c', p: PINK }, [
      '...rrhrrr.....',
      '..rhrrhrrh....',
      '.rrhrrhrrhr...',
      '.rhrrhrrhrrsp.',
      'rrhrrhrrhrssss',
      'rrhrrhrrhssksk',
      'drhrrhrrhssksk',
      'ddhrdhrdhsssss',
      'dyhyyhyyhysst.',
    ], [
      '.tt.tt..tt....',
      '.tt.....tt....',
    ], [
      '..tt...tt.....',
      '..tt...tt.....',
    ]),
  },

  'g3-06': { // SALAMANDLE: a salamander who is also a candle, sitting in his candle dish
    draw(p, happy) {
      const or = ['#ff8f4a', '#c2501c', '#ffc088'], wax = '#fff1d0', waxD = '#e4c48c', brass = '#e0a83a', brassD = '#9a6a1c';
      p.ring(41, 37, 5, 5, brass, 2);
      p.ellipse(MID, 42, 19, 3.6, brass).rect(6, 43, 35, 2, brassD).ellipse(MID, 41, 15, 1.6, brassD);
      tube(p, [[29, 38], [36, 37], [36, 30], [31, 30]], or[1], 2.4, 1);
      ball(p, MID, 35, 8.5, 7.5, or);
      p.ellipse(MID, 37, 5, 5, '#ffd9a8');
      pair(p, (q) => q.ellipse(15, 39, 4, 2.4, or[0]).rect(11, 39, 1, 2, or[0]).rect(13, 41, 1, 1, or[0]).rect(16, 41, 1, 1, or[0]));
      over(p, (q) => {
        ball(q, MID, 23, 15.5, 9.5, or);
        q.poly([[11, 18], [13, 12], [19, 10], [28, 10], [34, 12], [36, 18], [34, 21], [32, 17], [29, 16], [28, 20], [25, 20], [24, 15], [20, 15], [18, 18], [16, 22], [13, 21], [13, 17]], wax);
        q.shade(wax, waxD, (x, y) => x > 31 || (x > 28 && (x + y) % 2 === 0));
      });
      p.rect(23, 7, 2, 4, '#5a3428');
      outlines(p);
      flame(p, 23.5, 9, happy ? 12 : 8, happy ? 9.5 : 8, ['#ff5a2c', '#ffb02c', '#fff6c0'], 1);
      if (happy) for (const [x, y] of [[9, 6], [38, 5], [5, 13], [42, 14]]) p.rect(x, y, 2, 2, '#ffb02c');
      eyes(p, [15, 32], 24, happy);
      cheeks(p, [12, 35], 28, '#ff5a72');
      mouth(p, MID, 27, happy);
    },
    walk: little({ r: '#ff8f4a', d: '#c2501c', w: '#fff1d0', f: '#ff5a2c', y: '#ffb02c', b: '#ffd9a8', e: '#fff6c0' }, [
      '........f...',
      '.......fy...',
      '.......yef..',
      '......wwww..',
      '.....wwwwww.',
      '.....rwrrwr.',
      '.....rrkrkr.',
      'd....rrkrkr.',
      'rd...rrrrrr.',
      '.rrrrrrrbb..',
      '..rrrrrrbb..',
    ], [
      '..rd...rd...',
      '..rr...rr...',
    ], [
      '...rd.rd....',
      '...rr.rr....',
    ]),
  },

  'g3-07': { // RHINIMBUS: a stone rhino with a storm on his back and a lightning horn
    draw(p, happy) {
      const s = ['#8f8aa0', '#5c566e', '#bcb8cc'], cloud = ['#7f90c8', '#4a5688', '#c3cdf0'], gold = '#ffe14a', goldD = '#ffb52c';
      tube(p, [[41, 31], [45, 34], [44, 38]], s[1], 1.4, 1);
      for (const x of [20, 28, 38]) p.rect(x - 3, 36, 7, 9, x === 28 ? s[1] : s[0]).rect(x - 3, 43, 7, 2, '#e4dcc8');
      ball(p, 31, 31, 12.5, 9.5, s);
      p.shade(s[0], s[1], (x, y) => x > 20 && y > 33 && y < 41 && (x * 2 + y) % 7 === 0);
      over(p, (q) => {
        for (const [x, y, r] of [[21, 17, 5.5], [41, 18, 5], [27, 12, 7], [36, 13, 6.5], [31, 18, 9]]) ball(q, x, y, r, r - 0.6, cloud);
        q.shade(cloud[0], cloud[1], (x, y) => y > 22 || (y > 20 && (x + y) % 2 === 0));
      }, cloud[1]);
      over(p, (q) => {
        q.poly([[8, 22], [7, 13], [13, 18]], s[0]).poly([[22, 22], [25, 13], [18, 17]], s[1]).poly([[21, 19], [23, 15], [20, 17]], PINK);
        ball(q, 14, 28, 11.5, 10, s);
        q.ellipse(11, 34, 9, 5.5, s[2]);
      });
      over(p, (q) => q.poly([[8, 29], [3, 20], [7, 20], [2, 9], [14, 19], [10, 20], [16, 29]], gold).poly([[11, 29], [8, 20], [10, 20], [16, 29]], goldD));
      outlines(p);
      if (happy) { bolt(p, 25, 25, 7, 12, gold); bolt(p, 36, 24, 7, 11, gold); }
      eyes(p, [8, 20], 27, happy);
      cheeks(p, [5, 22], 31);
      p.rect(7, 33, 2, 1, s[1]).rect(14, 33, 2, 1, s[1]);
      mouth(p, 11, 35, happy);
    },
    walk: little({ s: '#8f8aa0', d: '#5c566e', c: '#7f90c8', l: '#c3cdf0', y: '#ffe14a', m: '#4a5688', h: '#bcb8cc' }, [
      '...lcc........',
      '..lcccccc....y',
      '.ccccccccc..yy',
      '.mcccccccms.y.',
      '..mmmmmmmsssyy',
      '.sssssssssssyy',
      'ssssssssssksy.',
      'dssssssssskss.',
      'dsssssssshhhhh',
      '.dssssssshhhh.',
    ], [
      '.ss.dd..ss....',
      '.ss.....ss....',
    ], [
      '..ss...ss.....',
      '..ss.dd.ss....',
    ]),
  },

  'g3-08': { // SQUIDNIGHT: a squid full of night sky
    draw(p, happy) {
      const n = ['#4334a0', '#231a5e', '#6a56d0'], glow = '#5ff0e6', gold = '#ffe27a', out = happy ? -1 : 0;
      for (const arm of [[[14, 30], [6, 32], [4, 38 + out * 2], [6, 41 + out * 2]], [[16, 32], [10, 38], [9, 43], [13, 44]], [[20, 33], [18, 39], [19, 44]]]) {
        over(p, (q) => pair(q, (r) => { tube(r, arm.map(([x, y], i) => [x + (i ? out : 0), y]), n[0], 2.4, 1.3); const [x, y] = arm.at(-1); r.ellipse(x + out, y, 1.6, 1.6, glow); }, { [n[0]]: n[1] }), n[1]);
      }
      pair(p, (q) => q.poly([[20, 2], [8, 7], [4, 15 + out * 2], [10, 16], [18, 13]], n[2]), { [n[2]]: n[0] });
      p.poly([[23, 1], [25, 1], [31, 7], [35, 17], [36, 26], [11, 26], [12, 17], [16, 7]], n[0]);
      ball(p, MID, 27, 13.5, 8.5, [n[0], n[1]]);
      p.shade(n[0], n[1], (x, y) => y < 27 && (x > 31 || (x > 28 && (x + y) % 2 === 0)));
      outlines(p);
      p.ellipse(22, 12, 4, 4, gold).ellipse(24, 11, 3.6, 3.6, n[0]);
      for (const [x, y] of [[29, 9], [16, 17], [31, 19]]) spark(p, x, y, WH);
      for (const [x, y] of [[26, 5], [17, 11], [27, 16], [22, 19], [33, 14]]) p.set(x, y, '#cfd8ff');
      for (const x of [16, 31]) if (!happy) p.ellipse(x, 26, 3, 3.6, WH);
      eyes(p, [16, 31], 26, happy, happy ? '#cfd8ff' : K);
      cheeks(p, [12, 35], 30, '#c98bff');
      mouth(p, MID, 28, happy, happy ? K : '#cfd8ff');
      if (happy) for (const [x, y] of [[5, 22], [42, 23], [38, 5], [7, 4]]) spark(p, x, y, gold);
    },
    walk: little({ n: '#6a58d8', d: '#4838a8', v: '#9484f4', g: '#5ff0e6', y: '#ffe27a', w: '#e8ecff' }, [
      '....nn......',
      '..vnnnnv....',
      '.vvnyynvv...',
      '...nynnn....',
      '..nnnnnnn...',
      '..nnwnnnn...',
      '..nnnwkwk...',
      '..nnnwkwk...',
      '..dnnnnnn...',
    ], [
      '.dn.dn.nn...',
      '.d..d...n...',
      'gg..g...gg..',
    ], [
      '..dn.dnnn...',
      '..d..d..n...',
      '..g..g..g...',
    ]),
  },

  'g3-09': { // CORALLIGATOR: an alligator with a coral reef on his back
    draw(p, happy) {
      const a = ['#3fb8a8', '#1f7a7c', '#8fe8d0'], coral = ['#ff7a8f', '#c23f64', '#ffb8c0'], co2 = '#ffb04a', belly = '#f0e4b8';
      const branch = (q, c, pts, tips) => { tube(q, pts, c, 1.8, 1.4); for (const [x0, y0, x1, y1] of tips) tube(q, [[x0, y0], [x1, y1]], c, 1.3, 1.4); };
      over(p, (q) => { branch(q, coral[1], [[34, 18], [38, 10], [38, 4]], [[37, 12, 43, 8], [36, 14, 33, 6]]); branch(q, coral[0], [[13, 18], [9, 10], [9, 4]], [[10, 12, 4, 9], [11, 14, 14, 6]]); });
      over(p, (q) => branch(q, co2, [[23, 16], [23, 8], [24, 3]], [[23, 11, 18, 6], [23, 12, 29, 7]]));
      tube(p, [[31, 41], [39, 42], [44, 36]], a[1], 3, 0.8);
      ball(p, MID, 39, 11, 6.5, a);
      p.ellipse(MID, 41, 6.5, 5, belly);
      pair(p, (q) => q.ellipse(14, 43, 4.5, 2.4, a[0]).rect(10, 45, 8, 1, a[1]));
      over(p, (q) => {
        pair(q, (r) => ball(r, 15, 16, 5, 5, a));
        ball(q, MID, 21, 12.5, 8, a);
        ball(q, MID, 30, 16, 7.5, a);
      }, a[1]);
      outlines(p);
      for (const x of [15, 32]) p.ellipse(x, 16, 3.4, 3.6, WH);
      eyes(p, [15, 32], 16, happy);
      cheeks(p, [10, 37], 25);
      p.rect(19, 25, 2, 1, a[1]).rect(27, 25, 2, 1, a[1]);
      if (happy) { p.poly([[10, 30], [38, 30], [33, 36], [14, 36]], K).poly([[17, 33], [31, 33], [29, 36], [19, 36]], TONGUE); for (const x of [12, 17, 28, 33]) p.poly([[x, 30], [x + 4, 30], [x + 2, 33]], WH); }
      else { p.path([[9, 30], [12, 32], [35, 32], [38, 30]], K); for (const x of [14, 20, 25, 31]) p.rect(x, 33, 2, 1, WH).set(x, 34, WH); }
    },
    walk: little({ a: '#3fb8a8', d: '#1f7a7c', l: '#8fe8d0', c: '#ff7a8f', o: '#ffb04a', w: WH, b: '#f0e4b8' }, [
      '....c.o.c.....',
      '..c.ccoocc....',
      '..cc.co.c.wk..',
      '...cacoaacwk..',
      '..aaaaaaaaaaa.',
      '.aaaaaaaaaaaaa',
      'aaaaaaaaaakkkk',
      'da.aaaaaaawaw.',
      '.d.daaaaaaaaa.',
      '...bbbbbbb....',
    ], [
      '..ad....ad....',
      '..aa....aa....',
    ], [
      '....ad.ad.....',
      '....aa.aa.....',
    ]),
  },

  'g3-10': { // WOLFROSTAG: part wolf, part frost, part stag
    draw(p, happy) {
      const f = ['#5c4aa8', '#33256e', '#8a78dc'], ice = ['#a6f0ff', '#4aa6c8'], snow = '#eefaff', snowD = '#b4d4ee';
      tube(p, [[33, 40], [41, 40], [44, 33], [41, 27]], f[0], 3, 1.6);
      tube(p, [[43, 34], [42, 29], [40, 26]], ice[0], 2.2, 1);
      p.poly([[12, 22], [7, 29], [10, 31], [8, 37], [13, 38], [14, 44], [34, 44], [35, 38], [40, 37], [37, 31], [41, 29], [36, 22]], f[0]);
      p.shade(f[0], f[1], (x, y) => x > 30 && x < 39 && y > 24);
      p.poly([[14, 28], [34, 28], [32, 35], [28, 34], [24, 42], [20, 34], [16, 35]], snow);
      pair(p, (q) => q.rect(15, 38, 6, 7, f[2]).rect(14, 43, 7, 3, snow), { [f[2]]: f[0], [snow]: snowD });
      pair(p, (q) => {
        tube(q, [[17, 12], [11, 9], [6, 3]], ice[0], 1.8, 0.9);
        tube(q, [[12, 10], [7, 11], [3, 9]], ice[0], 1.2, 0.7);
        tube(q, [[13, 10], [13, 6], [15, 2]], ice[0], 1.2, 0.7);
        q.shade(ice[0], ice[1], (x, y) => (x + y) % 5 === 0);
      }, { [ice[0]]: '#7fd4ee' });
      over(p, (q) => {
        pair(q, (r) => r.poly([[10, 21], [10, 8], [19, 14]], f[0]).poly([[12, 17], [12, 12], [16, 15]], ice[1]).poly([[10, 18], [5, 25], [9, 25], [8, 29], [14, 29]], f[0]), { [f[0]]: f[1] });
        ball(q, MID, 21, 13, 9.5, f);
        q.poly([[14, 22], [20, 21], [23, 15], [24, 15], [27, 21], [33, 22], [31, 28], [26, 31], [21, 31], [16, 28]], snow);
      }, f[1]);
      outlines(p);
      if (!happy) for (const x of [17, 30]) p.ellipse(x, 20, 2.6, 3, ice[0]);
      eyes(p, [17, 30], 20, happy);
      p.rect(22, 24, 4, 2, K).rect(23, 26, 2, 1, K);
      mouth(p, MID, 27, happy);
      spark(p, 23, 13, ice[0], 2).set(23, 13, WH);
      for (const [x, y] of [[12, 33], [35, 33], [37, 41]]) p.set(x, y, '#cfd8ff');
      for (const [x, y] of happy ? [[24, 5], [3, 21], [44, 20], [4, 36], [30, 4]] : [[24, 5], [4, 34]]) spark(p, x, y, ice[0], happy ? 2 : 1).set(x, y, WH);
    },
    walk: little({ f: '#5c4aa8', d: '#33256e', i: '#a6f0ff', j: '#4aa6c8', w: '#eefaff' }, [
      '....i..i...i..',
      '....ii.i.i.i..',
      '.....iii.ii...',
      '......fi.if...',
      '......ffffff..',
      '......ffiffi..',
      'i.....ffkffk..',
      'if....fwwwwwk.',
      'ffddffffwwww..',
      '.dffffffww....',
      '..dfffffww....',
    ], [
      '..fd...fd.....',
      '..ww...ww.....',
    ], [
      '...fd.fd......',
      '...ww.ww......',
    ]),
  },
};
