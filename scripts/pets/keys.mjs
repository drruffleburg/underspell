// The pets of the Tower of Keys: keyboards, clicks, and every other kind of key.
// No letters on the keys. How to draw a pet is in pets/README.md.
import { ball, cheeks, eyes, flame, K, leaf, little, MID, mouth, outlines, over, pair, PINK, spark, TONGUE, tube, WH } from './draw.mjs';

/** A keycap seen from the front: its top and its darker sides. */
const keycap = (p, x, y, w, h, [top, side, light]) => p.rect(x, y + 1, w, h - 1, side).rect(x + 1, y, w - 2, h, side).rect(x + 2, y, w - 4, h - 4, top).rect(x + 1, y + 1, w - 2, h - 6, top).rect(x + 2, y, w - 5, 1, light);

export default {
  'keys-01': { // CLICKADEE: a chickadee who likes to land on keys
    draw(p, happy) {
      const g = ['#8fa4d4', '#55659c', '#c4d2f2'], ink = ['#2c2f4c', '#1a1b30', '#4c5078'], down = happy ? 2 : 0;
      keycap(p, 6, 34 + down, 35, 11 - down, ['#e8ecf8', '#a0a8c8', WH]);
      p.rect(18, 33 + down, 4, 2, '#4a4060').rect(26, 33 + down, 4, 2, '#4a4060');
      tube(p, [[34, 24 + down], [41, 25 + down], [44, 21 + down]], g[1], 2.2, 1.2);
      ball(p, MID, 20 + down, 14, 13.5, g);
      p.ellipse(MID, 27 + down, 9, 6.5, '#fdf3dc');
      p.each((x, y, c) => { if (c && y < 16 + down && c !== '#e8ecf8') p.set(x, y, x > 30 ? ink[1] : y < 11 + down && x < 20 && x > 14 ? ink[2] : ink[0]); });
      p.ellipse(14.5, 19 + down, 6, 4.5, WH).ellipse(32.5, 19 + down, 6, 4.5, WH);
      p.ellipse(MID, 25 + down, 4, 2.6, ink[0]);
      over(p, (q) => pair(q, (r) => r.poly(happy ? [[11, 20], [2, 9], [3, 17], [6, 24], [12, 28]] : [[10, 21], [6, 27], [9, 33], [14, 29]], g[1])), ink[1]);
      outlines(p);
      eyes(p, [15, 32], 17 + down, happy, happy ? '#1a1b30' : K);
      cheeks(p, [11, 36], 22 + down);
      p.poly([[20, 18 + down], [28, 18 + down], [24, (happy ? 25 : 23) + down]], '#ffb52c').rect(21, 20 + down, 6, 1, '#b8701c');
      if (happy) for (const [a, b, c, d] of [[3, 37, 2, 36], [44, 37, 45, 36], [3, 41, 2, 42], [44, 41, 45, 42]]) p.line(a, b, c, d, '#ffe14a', 2);
    },
    walk: little({ g: '#8fa4d4', d: '#55659c', n: '#2c2f4c', w: WH, c: '#fdf3dc', y: '#ffb52c' }, [
      '....nnnnn...',
      '...nnnnnnn..',
      '...nnnnknn..',
      '...wwwwkww..',
      'd..wwwwwwyyy',
      '.dgggwnnnyy.',
      '.dddggcccc..',
      '..ddddcccc..',
      '...dddccc...',
      '....cccc....',
    ], [
      '....y..y....',
      '....yy.yy...',
    ], [
      '.....yy.....',
      '.....yyyy...',
    ]),
  },

  'keys-02': { // SMUDGE: a fingerprint somebody left behind
    draw(p, happy) {
      const m = '#8a5fd0', l = '#c4a4f4', d = '#5c3a9c', lift = happy ? -6 : 0;
      pair(p, (q) => { tube(q, [[11, 30], [5, 32 + lift / 2], [3, 28 + lift]], m, 2, 1.8); q.rect(15, 41, 6, 4, d).rect(14, 44, 7, 2, d); });
      p.ellipse(MID, 23, 16, 20, m);
      p.each((x, y, c) => {
        if (c !== m) return;
        const f = Math.hypot((x - 23.5) / 0.82, (y - 30) / 1.02) + Math.sin(y / 5) * 0.7;
        if (f % 5 < 2.3) p.set(x, y, l);
      });
      p.shade(l, m, (x, y) => (x + y * 0.4) > 48 && (x + y) % 2 === 0).shade(m, d, (x, y) => x + y * 0.4 > 45);
      p.each((x, y, c) => { const e = ((x - 23.5) / 11.5) ** 2 + ((y - 28) / 6.5) ** 2; if (c && e <= 1) p.set(x, y, e > 0.8 && (x + y) % 2 ? m : l); });
      outlines(p);
      eyes(p, [17, 30], 27, happy);
      cheeks(p, [14, 33], 31, '#ff8fc8');
      mouth(p, MID, 30, happy);
      if (happy) for (const [x, y] of [[6, 7], [41, 9], [43, 40], [4, 41]]) p.ellipse(x, y, 2.4, 3, l).ellipse(x, y + 1, 1, 1.4, d);
    },
    walk: little({ m: '#8a5fd0', l: '#c4a4f4', d: '#5c3a9c' }, [
      '...mmmmm...',
      '..mlllllm..',
      '.mlmmmmmlm.',
      '.lmmlllmml.',
      '.lmlmmmlml.',
      '.llllklklm.',
      '.llllklkll.',
      '.dllllllll.',
      '.mdlllllld.',
      '..dmmmmmd..',
      '...ddddd...',
    ], [
      '..dd..dd...',
      '..dd.......',
    ], [
      '...dd..dd..',
      '.......dd..',
    ]),
  },

  'keys-03': { // SCROLLY: a computer mouse who surfs
    draw(p, happy) {
      const b = ['#6fc0ff', '#2f7cc8', '#c4e8ff'], up = happy ? -2 : 0;
      p.each((x, y) => { const top = 40 + Math.sin(x / 3.2 + (happy ? 2 : 0)) * 1.6; if (y >= top && y <= 45 && x > 1 && x < 46) p.set(x, y, y < top + 1.4 ? WH : y > 43 ? '#2456b4' : '#4f9dff'); });
      tube(p, [[33, 14 + up], [39, 12 + up], [38, 5 + up], [43, 3]], '#4a5a7c', 1.1);
      over(p, (q) => { q.ellipse(MID, 39 + up, 20, 2.8, '#ffb04a').rect(5, 39 + up, 37, 1, '#fff1a0'); });
      pair(p, (q) => q.ellipse(10, 13 + up, 5.5, 5.5, b[0]).ellipse(10.5, 13.5 + up, 3, 3, PINK), { [b[0]]: b[1] });
      over(p, (q) => {
        ball(q, MID, 23 + up, 14.5, 16, b);
        q.rect(23, 7 + up, 2, 9, b[1]).path([[9, 18 + up], [14, 16 + up], [33, 16 + up], [38, 18 + up]], b[1]);
      });
      over(p, (q) => q.rect(22, 9 + up, 4, 7, '#ffe14a').rect(22, 11 + up, 4, 1, '#c8882c').rect(22, 13 + up, 4, 1, '#c8882c'));
      over(p, (q) => pair(q, (r) => tube(r, happy ? [[10, 27 + up], [5, 23 + up], [4, 18 + up]] : [[10, 29 + up], [6, 32 + up], [4, 30 + up]], b[1], 1.8)));
      outlines(p);
      eyes(p, [16, 31], 23 + up, happy);
      cheeks(p, [12, 35], 27 + up);
      p.rect(22, 25 + up, 4, 2, PINK);
      mouth(p, MID, 28 + up, happy);
      p.rect(23, 29 + up, 2, happy ? 0 : 2, WH);
      if (happy) for (const [x, y] of [[3, 33], [43, 31], [7, 6]]) p.rect(x, y, 2, 2, '#c4e8ff');
    },
    walk: little({ b: '#6fc0ff', d: '#2f7cc8', l: '#c4e8ff', y: '#ffe14a', p: PINK, o: '#ffb04a', w: WH, u: '#4f9dff', c: '#4a5a7c' }, [
      'c...........',
      '.c...bb.....',
      '.cbbbpb.yb..',
      '..dbbbbyybb.',
      '.dbbbbbbbbb.',
      '.dbbbbbkbkb.',
      '.dbbbbbkbkbp',
      '.ddbbbbbbbb.',
      '..ddbbbbbb..',
      'oooooooooooo',
    ], [
      '.wuuwwuuwwu.',
      'uuuuuuuuuuuu',
    ], [
      'wuwwuuwwuuw.',
      'uuuuuuuuuuuu',
    ]),
  },

  'keys-04': { // YETYPER: a yeti who types with two huge fingers
    draw(p, happy) {
      const f = ['#eef8ff', '#a8cce4', WH], skin = ['#8fd4f0', '#4a94bc'], press = happy ? 1 : 0;
      ball(p, MID, 25, 19, 19, f);
      pair(p, (q) => { q.poly([[8, 14], [3, 17], [6, 19], [2, 23], [5, 25], [2, 30], [6, 32], [4, 37], [12, 40], [14, 20]], f[0]); q.poly([[14, 8], [13, 3], [19, 7]], '#e0c89c'); q.ellipse(15, 44, 6, 2.2, skin[0]); }, { [f[0]]: f[1], [skin[0]]: skin[1] });
      p.poly([[18, 8], [21, 2], [24, 6], [27, 2], [29, 8]], f[0]);
      p.poly([[13, 40], [16, 45], [20, 41], [24, 45], [28, 41], [32, 45], [35, 40]], f[1]);
      over(p, (q) => { q.ellipse(17, 18, 7, 7, skin[0]).ellipse(30, 18, 7, 7, skin[0]).ellipse(MID, 22, 11, 6.5, skin[0]); q.shade(skin[0], skin[1], (x, y) => y > 26 || (x > 34 && (x + y) % 2 === 0)); }, f[1]);
      over(p, (q) => {
        q.rect(7, 32, 34, 9, '#5a6484').rect(7, 40, 34, 2, '#363c58');
        for (let row = 0; row < 2; row++) for (let i = 0; i < 8; i++) q.rect(9 + i * 4, 33 + row * 3, 3, 2, (i + row * 3) % 5 === 2 ? '#8fe4ff' : '#dfe6f4');
        q.rect(15, 39, 18, 1, '#dfe6f4');
      });
      over(p, (q) => pair(q, (r) => { r.ellipse(8, 33 - press * 3, 5, 5, f[0]); tube(r, [[11, 34 - press * 3], [14, 35 + press]], skin[0], 2); }, { [f[0]]: f[1], [skin[0]]: skin[1] }));
      outlines(p);
      eyes(p, [17, 30], 18, happy);
      cheeks(p, [14, 33], 22);
      p.rect(22, 20, 4, 2, '#2f6c94');
      mouth(p, MID, 23, happy);
      if (!happy) p.rect(21, 24, 1, 2, WH).rect(26, 24, 1, 2, WH);
      if (happy) for (const [x, y] of [[4, 8], [40, 7], [8, 3], [36, 2]]) p.rect(x, y, 4, 3, K).rect(x, y, 3, 2, '#8fe4ff');
    },
    walk: little({ w: '#eef8ff', d: '#a8cce4', b: '#8fd4f0', t: '#4a94bc', h: '#e0c89c' }, [
      '....h..wh...',
      '...wwwwwww..',
      '..wwwwbbbbb.',
      '..wwwwbkbkb.',
      '.wwwwwbkbkb.',
      '.wwwwwbbbbb.',
      '.wwwwwwbbbw.',
      'wwwwwwwwwww.',
      'dwwwwwwdwwbb',
      'dwwwwwwwddbb',
      '.dwwwwwwww..',
    ], [
      '..ddw..wdw..',
      '..tbb...bb..',
    ], [
      '...dwwwdw...',
      '...bb.tbb...',
    ]),
  },

  'keys-05': { // KEY LIME: a lime with a golden key for a stalk
    draw(p, happy) {
      const rind = ['#5fbf3a', '#2f8030', '#a8ec6a'], flesh = '#e2f7a8', line = '#a8d85a', gold = '#ffd84a', goldD = '#cf8f24';
      p.rect(22, 9, 4, 6, gold).rect(25, 9, 1, 6, goldD).rect(26, 11, 3, 2, gold);
      p.ellipse(MID, 6, 5, 4.4, gold).ellipse(MID, 6, 2.2, 1.8, null).shade(gold, goldD, (x, y) => y < 11 && x > 26);
      leaf(p, 22, 13, 9, 8, 3.4, ['#6fcf5a', '#2f8a44']);
      pair(p, (q) => { tube(q, [[17, 40], [16, 44]], rind[1], 1.6); q.rect(12, 44, 6, 2, rind[1]); tube(q, happy ? [[9, 27], [4, 22], [3, 17]] : [[8, 30], [4, 34], [6, 38]], rind[1], 1.6); });
      ball(p, MID, 28, 16.5, 15, rind);
      p.ellipse(MID, 28, 14, 12.6, WH).ellipse(MID, 28, 12.6, 11.2, flesh);
      for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + 0.39; p.line(MID + Math.cos(a) * 8, 28 + Math.sin(a) * 7, MID + Math.cos(a) * 12, 28 + Math.sin(a) * 10.6, WH); p.line(MID + Math.cos(a + 0.39) * 9.5, 28 + Math.sin(a + 0.39) * 8.5, MID + Math.cos(a + 0.39) * 10.5, 28 + Math.sin(a + 0.39) * 9.4, line); }
      outlines(p);
      eyes(p, [18, 29], 26, happy);
      cheeks(p, [15, 32], 30);
      mouth(p, MID, 30, happy);
      if (happy) for (const [x, y] of [[7, 13], [39, 12], [42, 20]]) p.rect(x, y, 2, 3, '#c8f07a').set(x, y - 1, '#c8f07a');
    },
    walk: little({ g: '#5fbf3a', d: '#2f8030', w: WH, f: '#e2f7a8', y: '#ffd84a', o: '#cf8f24' }, [
      '....yyy....',
      '....y.o....',
      '....yyy....',
      '.gg..yyo...',
      '..ggggygg..',
      '.ggwwwwwwg.',
      'ggwffffffwg',
      'ggwfffkfkwg',
      'dgwfffkfkwg',
      'ddwffffffwd',
      '.ddwwwwwwd.',
      '..ddddddd..',
    ], [
      '...d...dd..',
    ], [
      '..dd..d....',
    ]),
  },

  'keys-06': { // TABBIT: a rabbit who never walks when he can jump
    draw(p, happy) {
      const g = ['#8fdc6a', '#4a9c48', '#d0f8a8'], cream = '#f4ffd8', up = happy ? -3 : 0, tip = '#3f8a3c';
      for (const [x, y, w] of [[37, 40, 8], [33, 44, 11]]) p.rect(x, y, w, 1, '#d0f8a8');
      over(p, (q) => { tube(q, [[18, 19 + up], [26, 12 + up], [35, 10 + up * 0.5]], g[1], 2.6, 3); q.ellipse(36, 10 + up * 0.5, 3, 2.6, tip); });
      ball(p, 40, 25 + up, 4.5, 4.5, [cream, '#c4dca0']);
      over(p, (q) => tube(q, [[35, 32 + up], [41, 36 + up], [44, 41 + up]], g[1], 3, 2));
      ball(p, 29, 27 + up, 12, 9.5, g);
      over(p, (q) => { q.ellipse(33, 32 + up, 6, 5, g[0]); tube(q, [[33, 35 + up], [37, 39 + up], [40, 43 + up]], g[0], 2.8, 2.2); }, g[1]);
      over(p, (q) => tube(q, [[19, 32 + up], [11, 38 + up], [6, 40 + up]], g[0], 2.6, 2));
      over(p, (q) => { tube(q, [[15, 18 + up], [20, 10 + up], [27, 6.5 + up * 0.4]], g[0], 2.8, 3.2); tube(q, [[17, 15 + up], [21, 10 + up], [26, 7 + up * 0.4]], PINK, 1); });
      over(p, (q) => { ball(q, 14, 23 + up, 11.5, 10, g); q.ellipse(11, 28 + up, 7, 4.4, cream); });
      outlines(p);
      eyes(p, [8, 19], 21 + up, happy);
      cheeks(p, [5, 22], 26 + up);
      p.rect(10, 24 + up, 4, 2, '#ff7a9c');
      mouth(p, 11.5, 27 + up, happy);
      if (!happy) p.rect(11, 28 + up, 2, 2, WH);
      else for (const [x, y] of [[41, 13], [4, 7], [43, 18]]) p.ellipse(x - 1, y, 1.4, 1.4, '#5fd068').ellipse(x + 1.4, y, 1.4, 1.4, '#5fd068').ellipse(x, y - 1.6, 1.4, 1.4, '#5fd068');
    },
    walk: little({ g: '#8fdc6a', d: '#4a9c48', c: '#f4ffd8', p: '#ff7a9c', t: '#3f8a3c' }, [], [
      '..tdd..gg.....',
      '...tdggggg....',
      '.....ggggggg..',
      '......ggggkgk.',
      '..ggggggggkgk.',
      'ccggggggggggp.',
      'ccgggggggccc..',
      'ddggggggdcc...',
      'd.dgggggg.....',
      '..dd....gg....',
      '.dd......gg...',
      '..............',
    ], [
      '.....tt.gg....',
      '.....td.gg....',
      '......dggg....',
      '......gggggg..',
      '......ggggkgk.',
      '..ggggggggkgk.',
      '.cgggggggggggp',
      'ccggggggggccc.',
      'ccgggggggdcc..',
      '.dgggggggg....',
      '.ddddggggg....',
      '..dddd.ggg....',
    ]),
  },

  'keys-07': { // TURNKEY: a wind-up turkey with a tail of golden keys
    draw(p, happy) {
      const br = ['#b98a5c', '#7a5434', '#e0bc8c'], gold = '#ffd84a', goldD = '#cf8f24', red = '#e8485a', blue = '#8fc4d8';
      for (let i = 0; i < 7; i++) {
        const a = Math.PI * (1.03 - (i / 6) * 1.06) + (happy ? 0.08 : 0), c = i % 2 ? goldD : gold;
        const at = (r, s = 0) => [MID + Math.cos(a) * r * 0.94 - Math.sin(a) * s, 28 - Math.sin(a) * r * 1.12 - Math.cos(a) * s];
        over(p, (q) => {
          q.line(...at(6), ...at(17), c, 2).line(...at(9.5, 1), ...at(9.5, 4), c, 2).line(...at(13, 1), ...at(13, 4), c, 2);
          q.ellipse(...at(18.6), 3.4, 3.4, c);
        });
        const [x, y] = at(18.6);
        p.rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, K);
      }
      p.ellipse(MID, 30, 9, 9, br[1]);
      p.rect(18, 41, 2, 4, '#e0902c').rect(28, 41, 2, 4, '#e0902c').rect(15, 45, 6, 1, '#e0902c').rect(27, 45, 6, 1, '#e0902c');
      over(p, (q) => { ball(q, MID, 35, 11, 8, br); });
      over(p, (q) => pair(q, (r) => r.ellipse(12, happy ? 32 : 36, 2.6, 5, br[1])), '#4a2f1c');
      over(p, (q) => ball(q, MID, 24, 7.5, 7.5, [blue, '#4f8ca8', '#d0ecf4']));
      p.rect(19, 37, 10, 1, br[2]).rect(20, 40, 8, 1, br[2]);
      outlines(p);
      eyes(p, [20, 27], 22, happy);
      p.poly([[21, 24], [27, 24], [24, 29]], '#ffb52c').rect(22, 26, 4, 1, '#b8701c');
      p.rect(25, 28, 3, 4, red).rect(25, 31, 2, 2, red).set(25, 29, '#ff9aa6');
      if (happy) { spark(p, 4, 9, WH, 2); spark(p, 43, 9, WH, 2); }
    },
    walk: little({ b: '#b98a5c', d: '#7a5434', y: '#ffd84a', g: '#cf8f24', c: '#8fc4d8', r: '#e8485a', o: '#ffb52c', l: '#e0bc8c' }, [
      'yy.gg.........',
      'y.yg.g.cccc...',
      '.yydgg.cccc...',
      'gg.ydg.ckck...',
      'g.ggdddckckoo.',
      '.gggdddccccor.',
      'yy.yddbbbcc.r.',
      'y.yydbbbbbb...',
      '.yy.dbbllbb...',
      '....ddbbbb....',
    ], [
      '.....o..o.....',
      '.....oo.oo....',
    ], [
      '......oo......',
      '......oooo....',
    ]),
  },

  'keys-08': { // HOTKEY: a donkey with a blazing mane
    draw(p, happy) {
      const g = ['#8088ac', '#4e5478', '#b4bcda'], cream = '#ffeccc', f = ['#ff5a2c', '#ffb02c', '#fff1a0'], big = happy ? 4 : 0;
      tube(p, [[33, 38], [39, 38], [40, 33]], g[1], 1.6, 1.2);
      flame(p, 41, 35, 8, 13 + big, f, 1);
      ball(p, 22, 37, 11.5, 7.5, g);
      for (const x of [13, 27]) p.rect(x, 39, 6, 5, x > 20 ? g[1] : g[0]).rect(x, 43, 6, 3, '#3a2c3c');
      pair(p, (q) => q.poly([[17, 14], [happy ? 7 : 10, 2], [happy ? 4 : 6, 9], [11, 19]].map(([x, y]) => [x - 1, y]), g[0]).poly([[15, 14], [happy ? 8 : 10, 5], [happy ? 6 : 8, 10], [11, 16]].map(([x, y]) => [x - 1, y]), '#ffb3a0'), { [g[0]]: g[1] });
      flame(p, 22, 15, 13, 13 + (happy ? 0 : -1), f, 1);
      over(p, (q) => { q.ellipse(22, 20, 10.5, 9, g[0]).ellipse(22, 28, 9.5, 6.5, g[0]); q.shade(g[0], g[1], (x, y) => x > 30 || (x > 28 && (x + y) % 2 === 0)); q.ellipse(22, 29.5, 8.5, 5, cream); });
      flame(p, 22, 17, 7, 6, ['#ff5a2c', '#ffb02c']);
      outlines(p);
      eyes(p, [16, 28], 20, happy);
      cheeks(p, [13, 31], 25);
      p.rect(18, 27, 2, 2, '#8a5a4c').rect(25, 27, 2, 2, '#8a5a4c');
      mouth(p, 22, 30, happy);
      if (!happy) p.rect(21, 31, 3, 1, '#8a5a4c');
      if (happy) for (const [x, y] of [[3, 24], [35, 8], [36, 20]]) p.rect(x, y, 2, 2, '#ffb02c');
    },
    walk: little({ g: '#8088ac', d: '#4e5478', c: '#ffeccc', r: '#ff5a2c', y: '#ffb02c', w: '#fff1a0', h: '#3a2c3c' }, [
      '......dd.gg...',
      '......dg.gg...',
      '....r.dgrgg...',
      '....ryygggg...',
      'r...rryggggg..',
      'ry...rygkgkg..',
      'ryr..rrgkgkcc.',
      '.rdggggggcccc.',
      '..dggggggccc..',
      '..gggggggg....',
      '..dddggggg....',
    ], [
      '..gd....gd....',
      '..hh....hh....',
    ], [
      '...gd..gd.....',
      '...hh..hh.....',
    ]),
  },

  'keys-09': { // SPACEBEAR: a bear in a space suit, floating on a very long key
    draw(p, happy) {
      const fur = ['#5a48b0', '#33276e', '#8a78dc'], suit = ['#f0f0fa', '#a8a8cc', WH], glass = '#a6dcff', gold = '#ffd84a', up = happy ? -2 : 0;
      p.rect(2, 41, 44, 4, '#c8b0f8').rect(3, 40, 42, 6, '#c8b0f8').rect(3, 44, 42, 2, '#7a5cc0').rect(5, 40, 38, 1, WH);
      pair(p, (q) => { tube(q, happy ? [[13, 31], [6, 28], [4, 21]] : [[13, 32], [7, 35], [5, 32]], suit[0], 3); q.ellipse(happy ? 4.5 : 5, happy ? 20 : 31, 2.4, 2.4, gold); q.ellipse(17, 39 + up, 4.5, 3, suit[0]); }, { [suit[0]]: suit[1] });
      ball(p, MID, 33 + up, 11, 7.5, suit);
      p.ellipse(MID, 16, 16.5, 14.5, '#241c50');
      pair(p, (q) => q.ellipse(13.5, 8.5, 4, 4, fur[0]).ellipse(14, 9, 2, 2, '#c98bff'), { [fur[0]]: fur[1] });
      ball(p, MID, 18, 13, 10.5, fur);
      p.ellipse(MID, 22, 6, 4, '#c8b0f8');
      p.ring(MID, 16, 18, 15.4, glass, 1.8);
      p.rect(14, 30 + up, 20, 2, gold);
      p.rect(19, 34 + up, 9, 4, '#5a5a80').rect(20, 35 + up, 2, 2, '#ff5a6e').rect(23, 35 + up, 2, 2, gold).rect(26, 35 + up, 1, 2, '#6fdc7a');
      outlines(p);
      p.path([[10, 11], [12, 7], [15, 4]], WH, 2).rect(9, 14, 2, 2, WH);
      for (const [x, y] of [[33, 14], [14, 22], [20, 11], [29, 10], [32, 23]]) p.set(x, y, '#fff6c8');
      eyes(p, [18, 29], 17, happy, happy ? '#fff6c8' : K);
      if (!happy) for (const x of [18, 29]) p.rect(x - 2, 16, 1, 4, '#fff6c8').rect(x + 2, 16, 1, 4, '#fff6c8');
      cheeks(p, [14, 33], 21, '#ff7ad8');
      p.rect(22, 20, 4, 2, K);
      mouth(p, MID, 22, happy);
      if (happy) for (const [x, y] of [[3, 8], [44, 9], [43, 35], [4, 36]]) spark(p, x, y, '#ffe14a');
    },
    walk: little({ f: '#5a48b0', d: '#33276e', g: '#a6dcff', n: '#241c50', w: '#f0f0fa', s: '#a8a8cc', y: '#ffd84a', l: '#c8b0f8', m: '#7a5cc0' }, [], [
      '...ggggggg....',
      '..gnfnnnfng...',
      '.gnfffffffng..',
      '.gnfffkffkng..',
      '.gnfffkffkng..',
      '.gnnffflllng..',
      '..gnnfffnng...',
      '...yyyyyyy....',
      '..swwwywwww...',
      '..s.wwwww.w...',
      'llllllllllllll',
      'mmmmmmmmmmmmmm',
      '..............',
    ], [
      '...ggggggg....',
      '..gnfnnnfng...',
      '.gnfffffffng..',
      '.gnfffkffkng..',
      '.gnfffkffkng..',
      '.gnnffflllng..',
      '..gnnfffnng...',
      '...yyyyyyy.w..',
      '.s.wwwywwww...',
      '..swwwwww.....',
      '...ss..ww.....',
      'llllllllllllll',
      'mmmmmmmmmmmmmm',
    ]),
  },

  'keys-10': { // TYPE-REX: a king of the dinosaurs with tiny, very fast arms
    draw(p, happy) {
      const v = ['#7a4cc8', '#45267e', '#a880f0'], belly = '#ffb87a', hot = ['#ff7a2c', '#b83a1c', '#ffd84a'];
      tube(p, [[31, 38], [39, 41], [44, 36], [44, 30]], v[1], 4, 1);
      const cap = (x, y, s) => over(p, (q) => q.rect(x, y, s, s, hot[1]).rect(x, y, s, s - 1, hot[0]).rect(x + 1, y + 1, s - 3, s - 3, hot[2]));
      cap(29, 2, 6); cap(35, 8, 7); cap(37, 16, 7); cap(37, 24, 6);
      ball(p, 27, 33, 12, 11, v);
      p.ellipse(23, 35, 7.5, 9, belly);
      for (const y of [30, 33, 36, 39, 42]) p.rect(17, y, 12, 1, '#e07a4c');
      for (const x of [19, 33]) over(p, (q) => q.ellipse(x, 42, 5, 3.4, x > 30 ? v[1] : v[0]).rect(x - 5, 44, 2, 2, '#fff1d0').rect(x - 2, 44, 2, 2, '#fff1d0').rect(x + 1, 44, 2, 2, '#fff1d0'));
      over(p, (q) => {
        ball(q, 23, 14, 14, 10.5, v);
        ball(q, 14, 19, 11.5, 7.5, v);
        q.poly([[4, 21], [27, 21], [24, happy ? 30 : 26], [9, happy ? 30 : 26]], v[1]);
      });
      if (happy) p.poly([[6, 21], [25, 21], [22, 28], [10, 28]], '#3a1030').poly([[10, 26], [22, 26], [21, 28], [11, 28]], TONGUE);
      for (const x of [6, 10, 14, 18, 22]) p.rect(x, 21, 3, 1, WH).set(x + 1, 22, WH);
      over(p, (q) => q.rect(3, 38, 13, 5, '#4a4668').rect(4, 38, 2, 2, hot[2]).rect(7, 38, 2, 2, hot[0]).rect(10, 38, 2, 2, hot[2]).rect(13, 38, 2, 2, hot[0]).rect(5, 41, 9, 1, hot[2]));
      over(p, (q) => { tube(q, [[18, 31], [13, happy ? 32 : 33], [12, happy ? 34 : 36]], v[0], 1.7); });
      over(p, (q) => { tube(q, [[14, 30], [8, happy ? 33 : 31], [7, happy ? 36 : 34]], v[0], 1.7); });
      outlines(p);
      eyes(p, [16, 28], 12, happy, happy ? '#ffd84a' : K);
      if (!happy) for (const x of [16, 28]) p.rect(x - 2, 10, 1, 5, hot[2]).rect(x + 2, 10, 1, 5, hot[2]);
      cheeks(p, [12, 32], 17);
      p.rect(6, 15, 2, 1, v[1]).rect(10, 15, 2, 1, v[1]);
      if (happy) { flame(p, 5, 34, 6, 8, ['#ff5a2c', '#ffb02c'], -1); for (const [x, y] of [[3, 6], [44, 4], [7, 3]]) p.rect(x, y, 2, 2, '#ffb02c'); }
    },
    walk: little({ v: '#7a4cc8', d: '#45267e', b: '#ffb87a', r: '#ff7a2c', y: '#ffd84a', w: WH }, [
      '....r.vvvvv...',
      '...ryvvvvvvvv.',
      '...r.vvvkvkvvv',
      '..ry.vvvkvkvvv',
      '..r..vvvvvvvvv',
      '..rrdvvvwwwww.',
      '.ry.dvvvdddd..',
      'd...dvbbbvv...',
      'dd.dvvbbb.....',
      '.dddvvbbbvv...',
      '..ddvvbbb.....',
    ], [
      '...ddd.vv.....',
      '...dd..vvv....',
    ], [
      '....vv.ddd....',
      '....vvv.dd....',
    ]),
  },
};
