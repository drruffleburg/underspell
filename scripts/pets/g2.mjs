// The pets of the Tower of Patterns: stripes, dots, zigzags, plaid. The last one is a
// quilt of all the others. How to draw a pet is in pets/README.md.
import { ball, cheeks, eyes, K, little, MID, mouth, outlines, over, pair, PINK, spark, star, TONGUE, tube, WH } from './draw.mjs';

export default {
  'g2-01': { // STRIPLET: a tiger cub, mostly stripes
    draw(p, happy) {
      const f = ['#ff9a3c', '#cc5c1c', '#ffc47c'], ink = '#5c2430', cream = '#fff0d8', up = happy ? -4 : 0;
      over(p, (q) => { tube(q, [[31, 40], [40, 40], [43, 32 + up], [39, 26 + up]], f[0], 2.6, 2.2); q.shade(f[0], ink, (x, y) => (y < 38 ? y % 5 < 2 : x % 5 < 2)); });
      ball(p, 22, 37, 11, 8, f); p.ellipse(22, 39, 6, 6, cream);
      for (const [x0, y0, x1, y1] of [[12, 34, 15, 35], [12, 38, 15, 38], [32, 34, 29, 35], [32, 38, 29, 38]]) p.line(x0, y0, x1, y1, ink, 2);
      for (const x of [15, 29]) over(p, (q) => q.ellipse(x, 43, 5, 3, x > 20 ? f[1] : f[0]).rect(x - 2, 43, 1, 3, ink).rect(x + 1, 43, 1, 3, ink), ink);
      over(p, (q) => {
        pair(q, (r) => r.ellipse(11, 9, 5, 5, f[0]).ellipse(11.5, 9.5, 2.6, 2.6, cream), { [f[0]]: f[1] });
        ball(q, MID, 20, 16, 12, f);
        pair(q, (r) => r.ellipse(14, 26, 6, 4.4, cream).poly([[7, 16], [13, 18], [7, 19]], ink).poly([[7, 21], [12, 22], [8, 24]], ink));
        q.ellipse(MID, 27, 6, 4, cream).poly([[21, 8], [27, 8], [24, 14]], ink).poly([[15, 9], [18, 9], [18, 14]], ink).poly([[30, 9], [33, 9], [30, 14]], ink);
      });
      outlines(p);
      eyes(p, [16, 31], 20, happy);
      cheeks(p, [12, 35], 25);
      p.rect(21, 23, 6, 2, '#ff6f8f').rect(22, 25, 4, 1, '#ff6f8f');
      mouth(p, MID, 26, happy);
      if (happy) { p.rect(21, 27, 1, 2, WH).rect(26, 27, 1, 2, WH); }
      else p.set(21, 28, WH).set(26, 28, WH);
    },
    walk: little({ f: '#ff9a3c', d: '#cc5c1c', n: '#5c2430', c: '#fff0d8', p: '#ff6f8f' }, [
      '.....ff..ff...',
      '.....ffnnff...',
      '....fffnffff..',
      '....nffkffkf..',
      '....fffkffkf..',
      'n...nfccccpc..',
      'ff..fffcccc...',
      '.n.fnffcc.....',
      '.ffnffnff.....',
      '..fnffnfc.....',
      '..fffffcc.....',
    ], [
      '..fd...fd.....',
      '..cc...cc.....',
    ], [
      '...fd.fd......',
      '...cc.cc......',
    ]),
  },

  'g2-02': { // ZIGGLE: a snake who only knows one shape
    draw(p, happy) {
      const y = ['#ffe14a', '#d89a1c', '#fff6b0'], b = ['#7f94dc', '#4a5aa0'], w = happy ? 2 : 0;
      const pts = [[43, 43], [5 + w, 38], [42 - w, 31], [8 + w, 24], [24, 19]];
      for (let i = 0; i < 4; i++) over(p, (q) => {
        const [[x0, y0], [x1, y1]] = [pts[i], pts[i + 1]];
        q.line(x0, y0, x1, y1, i % 2 ? b[0] : y[0], 5);
        q.each((x, v, c) => { if (c && Math.floor((x + v) / 5) % 2 === 0) q.set(x, v, i % 2 ? b[1] : y[1]); });
        q.each((x, v, c) => { if (x < 3 || x > 44 || v > 44) q.set(x, v, null); });
      });
      over(p, (q) => {
        ball(q, MID, 12.5, 13.5, 10, y);
        q.poly([[21, 2], [27, 2], [24, 6], [28, 6], [21, 12], [23, 8], [19, 8]], b[0]);
      });
      outlines(p);
      eyes(p, [16, 31], 13, happy);
      cheeks(p, [13, 34], 17, '#ff9a5a');
      mouth(p, MID, 16, happy);
      if (!happy) p.rect(23, 18, 2, 3, TONGUE).set(22, 21, TONGUE).set(25, 21, TONGUE);
      else for (const [x, v] of [[3, 6], [40, 5]]) p.path([[x, v], [x + 2, v + 2], [x, v + 4], [x + 2, v + 6]], '#fff1a0');
    },
    walk: little({ y: '#ffe14a', o: '#d89a1c', b: '#7f94dc', d: '#4a5aa0', t: TONGUE }, [], [
      '.......yyyy...',
      '......yybbyy..',
      '......yyybkyk.',
      '......yyyykyk.',
      '......yyyyyyyt',
      '.......yyyyy..',
      '......bbd.....',
      '.....bbd......',
      '....bbd.......',
      '.....yyo......',
      '......yyo.....',
      'yyoyyoyyoo....',
    ], [
      '........yyyy..',
      '.......yybbyy.',
      '.......yybkyk.',
      '.......yyykyk.',
      '.......yyyyyyt',
      '........yyyy..',
      '.....bbdbb....',
      '....bbd.......',
      '...bbd........',
      '....yyo.......',
      '.....yyoo.....',
      '.yyoyyoyyo....',
    ]),
  },

  'g2-03': { // SPOOKADOT: a ghost with taste
    draw(p, happy) {
      const s = ['#f0e8ff', '#b8a4dc', WH], dots = ['#a86ae0', '#ff8fc8', '#5fb4e8'], up = happy ? -2 : 0;
      over(p, (q) => pair(q, (r) => r.ellipse(17, 43, 4.6, 2.6, '#e8485a').rect(12, 44, 10, 2, WH).rect(15, 38, 4, 4, '#6b4a9c')));
      p.poly([[8, 22], [8, 35 + up], [4, 41 + up], [11, 40 + up], [15, 43 + up], [20, 40 + up], [24, 43 + up], [28, 40 + up], [33, 43 + up], [37, 40 + up], [44, 41 + up], [40, 35 + up], [40, 22]], s[0]);
      ball(p, MID, 20 + up, 16, 17, s);
      p.shade(s[0], s[1], (x, y) => y > 20 && (x > 35 || (x > 32 && (x + y) % 2 === 0)));
      over(p, (q) => pair(q, (r) => r.poly(happy ? [[11, 24], [3, 12], [2, 18], [6, 27], [11, 32]] : [[10, 25], [3, 30], [4, 35], [11, 33]], s[0]), { [s[0]]: s[1] }), s[1]);
      for (const [x, y, r, c] of [[14, 9, 2.6, 0], [24, 6, 2.2, 1], [33, 10, 2.6, 2], [11, 18, 1.8, 2], [36, 20, 2, 0], [12, 34, 2.6, 1], [20, 36, 2.2, 2], [29, 35, 2.6, 0], [36, 34, 2.2, 1], [23, 12, 1.6, 0]]) p.ellipse(x, y + up, r, r, dots[c]);
      outlines(p);
      if (happy) eyes(p, [18, 29], 21 + up, true, '#3a2060');
      else for (const x of [18, 29]) p.ellipse(x, 21, 3, 4, '#3a2060').rect(x - 1, 19, 2, 2, WH);
      cheeks(p, [13, 34], 26 + up);
      if (happy) p.ellipse(MID, 27 + up, 3, 2.4, '#3a2060').ellipse(MID, 28 + up, 2, 1.2, TONGUE); else p.ellipse(MID, 27, 1.6, 1.6, '#3a2060');
    },
    walk: little({ s: '#f0e8ff', d: '#b8a4dc', a: '#a86ae0', p: '#ff8fc8', b: '#5fb4e8', n: '#3a2060', r: '#e8485a' }, [], [
      '....ssss....',
      '..sspsssss..',
      '..sssssass..',
      '.asssnssns..',
      '.ssssnssns..',
      '.dssssssssb.',
      '.dpsssnnss..',
      '.dsssbssss..',
      'ddssssspss..',
      'd.sasssssss.',
      '..s.sss.ss..',
      '...rr..rr...',
    ], [
      '....ssss....',
      '..sspsssss..',
      '..sssssass..',
      '.asssnssns..',
      '.ssssnssns..',
      '.dssssssssb.',
      '.dpsssnnss..',
      '.dsssbssss..',
      '.dsssssspss.',
      '.dsasssssss.',
      '.d.ss.sss.s.',
      '....rrrr....',
    ]),
  },

  'g2-04': { // KALEIDOFISH: a fish you should not stare at
    draw(p, happy) {
      const set = ['#2f6fd8', '#5fe0e0', '#ff8fc8', '#ffe14a', '#8a6af0', '#4f9dff'], turn = happy ? 0.5 : 0;
      const pattern = (q, cx, cy, spin, sides) => q.each((x, y, c) => {
        if (!c) return;
        const a = ((Math.atan2(y - cy, x - cx) / (Math.PI * 2)) * sides + 8 + spin) % 1, r = Math.hypot(x - cx, y - cy), fold = Math.abs(a - 0.5) * 2;
        q.set(x, y, set[Math.floor(r / 3.6 + fold * 2.2 + spin * 3) % set.length]);
      });
      over(p, (q) => { q.poly([[33, 27], [45, 12], [45, 24], [42, 28], [45, 33], [45, 44], [33, 31]], K); pattern(q, 33, 28, turn, 8); });
      over(p, (q) => { q.poly([[12, 15], [20, 4], [31, 5], [34, 17]], K); pattern(q, 22, 18, turn, 10); });
      over(p, (q) => { q.poly([[17, 40], [20, 45], [29, 45], [29, 39]], K); pattern(q, 22, 38, turn, 10); });
      over(p, (q) => { q.ellipse(21, 28, 18.5, 14.5, K); pattern(q, 28, 28, turn, 6); });
      p.each((x, y, c) => { if (c && set.includes(c) && ((x - 13) / 10) ** 2 + ((y - 28) / 10.5) ** 2 <= 1) p.set(x, y, x + y > 47 && (x + y) % 2 ? '#a8d4f8' : '#dff2ff'); });
      outlines(p);
      eyes(p, [8, 19], 26, happy);
      cheeks(p, [5, 22], 30);
      mouth(p, 13, 30, happy);
      if (happy) for (const [x, y] of [[5, 9], [10, 5], [4, 42]]) p.ring(x, y, 2.4, 2.4, '#a6e4ff', 1);
    },
    walk: little({ b: '#2f6fd8', c: '#5fe0e0', p: '#ff8fc8', y: '#ffe14a', v: '#8a6af0', f: '#dff2ff' }, [], [
      '.....pyvc.....',
      'b...cvbpyb....',
      'pb.ybcpvcffff.',
      'ypbvpybcfffff.',
      'cypcvbypfkfkf.',
      'bvybcpvcfkfkf.',
      'ypbvpybcfffff.',
      'pb.ybcpvcffff.',
      'b...cvbpybf...',
      '.....pyvc.....',
      '..............',
    ], [
      '.....vcpy.....',
      '....ybcvpc....',
      'cp.vcybpyffff.',
      'pvycbpvyfffff.',
      'vybpycbvfkfkf.',
      'yvcyvpcyfkfkf.',
      'pvycbpvyfffff.',
      'cp.vcybpyffff.',
      '....ybcvpcf...',
      '.....vcpy.....',
      '..............',
    ]),
  },

  'g2-05': { // PENGUKNIT: a penguin in his favorite sweater
    draw(p, happy) {
      const k = ['#3c5a94', '#223560', '#6a8cc8'], red = ['#e8485a', '#a42c48'], w = '#f4fbff', or = '#ffa83c', up = happy ? -9 : 0;
      p.ellipse(16, 44, 6, 2, or).ellipse(31, 44, 6, 2, '#d8802c');
      ball(p, MID, 26, 15, 18, k);
      over(p, (q) => {
        q.each((x, y) => { if (y > 26 && y < 43 && ((x - 23.5) / 15.6) ** 2 + ((y - 27) / 17.5) ** 2 <= 1) q.set(x, y, red[0]); });
        q.shade(red[0], red[1], (x, y) => x > 34 || (x > 31 && (x + y) % 2 === 0));
        for (let x = 8; x < 40; x++) { const z = [0, 1, 2, 1][x % 4]; for (const [y, c] of [[30 + z, w], [38 - z, '#8fe4ff']]) if (q.get(x, y)) q.set(x, y, c); if (x % 4 === 0 && q.get(x, 35)) q.set(x, 34, w).set(x, 35, w); }
        q.each((x, y, c) => { if (c && y > 40) q.set(x, y, x % 2 ? red[1] : w); });
      });
      over(p, (q) => pair(q, (r) => { tube(r, [[10, 29], [6, 33 + up], [5, 37 + up * 1.8]], red[0], 2.8, 2.6); r.ellipse(5, 39 + up * 2, 2.4, 2, k[0]).rect(3, 36 + up * 1.8, 5, 1, w); }, { [red[0]]: red[1] }));
      over(p, (q) => q.ellipse(17.5, 18, 7, 7, w).ellipse(29.5, 18, 7, 7, w).ellipse(MID, 22, 9, 4.6, w), k[1]);
      over(p, (q) => { q.poly([[10, 12], [13, 5], [20, 2], [27, 2], [34, 5], [37, 12]], red[0]).shade(red[0], red[1], (x) => x > 30); for (let x = 12; x < 36; x++) q.set(x, 7 + (x % 4 < 2 ? 0 : 1), w); q.rect(8, 10, 31, 4, w); for (let x = 9; x < 39; x += 3) q.rect(x, 11, 1, 2, '#b8cce0'); });
      over(p, (q) => ball(q, 24, 2.5, 3.4, 2.4, [w, '#b8cce0']));
      outlines(p);
      eyes(p, [17, 30], 18, happy);
      cheeks(p, [13, 34], 22);
      p.poly([[20, 20], [28, 20], [24, happy ? 26 : 25]], or).rect(21, 22, 6, 1, '#c8641c');
      if (happy) for (const [x, y] of [[3, 7], [43, 8], [44, 30], [3, 31]]) spark(p, x, y, '#dff6ff');
    },
    walk: little({ k: K, b: '#4a6cac', d: '#2c4474', r: '#e8485a', e: '#a42c48', w: '#f4fbff', o: '#ffa83c', c: '#8fe4ff' }, [
      '.....ww.....',
      '....rrrr....',
      '...rwrwrr...',
      '..wwwwwwww..',
      '..bbbwwwww..',
      '..bbwwkwkw..',
      '..bbwwkwkoo.',
      '..bbbwwwwo..',
      '..rwrwrwrw..',
      '.errrrrrrr..',
      '.ercrcrcrc..',
      '..wrwrwrw...',
    ], [
      '...oo..oo...',
    ], [
      '....oooo....',
    ]),
  },

  'g2-06': { // SWIRLICORN: a unicorn with a soft serve horn
    draw(p, happy) {
      const w = ['#fff6e0', '#e0c494', WH], pk = ['#ffa8cc', '#d8689c', '#ffd8e8'], cone = '#e8a858', up = happy ? -4 : 0;
      over(p, (q) => { tube(q, [[32, 38], [40, 38], [42, 32 + up], [38, 30 + up]], pk[0], 3.4, 1.8); tube(q, [[33, 39], [40, 40], [43, 35 + up]], '#ffe27a', 1); });
      ball(p, 22, 38, 11, 7.5, w);
      for (const x of [14, 28]) p.rect(x - 2, 40, 6, 5, x > 20 ? w[1] : w[0]).rect(x - 2, 44, 6, 2, '#ffc83c');
      over(p, (q) => { for (const [x, y, r] of [[33, 15, 6], [36, 22, 5.6], [34, 29, 4.6], [28, 10, 5.4]]) { ball(q, x, y, r, r, pk); q.ring(x, y, r * 0.55, r * 0.55, pk[1], 1); } });
      over(p, (q) => {
        q.poly([[10, 16], [7, 7], [15, 12]], w[0]).poly([[30, 15], [34, 7], [26, 11]], w[1]).poly([[10, 14], [9, 10], [13, 13]], PINK);
        ball(q, 20, 21, 13.5, 10.5, w);
        q.ellipse(18, 27, 9, 5, w[0]).shade(w[0], pk[2], (x, y) => y > 27 && x < 26);
      });
      over(p, (q) => { q.poly([[15, 9], [25, 9], [21, 15], [19, 15]], cone).line(17, 10, 21, 14, '#b87830').line(23, 10, 19, 14, '#b87830'); });
      over(p, (q) => { q.ellipse(20, 8, 6, 2.4, '#fff1b8').ellipse(20, 5, 4.4, 2.2, '#fff1b8').ellipse(20.5, 2.6, 2.4, 1.8, '#fff1b8').shade('#fff1b8', '#e8c060', (x, y) => (x > 21 && (x + y) % 2 === 0) || x > 24).line(15, 7, 24, 6, '#e8c060').line(17, 4, 23, 3, '#e8c060'); });
      outlines(p);
      eyes(p, [13, 27], 20, happy);
      cheeks(p, [10, 30], 25);
      p.rect(15, 26, 1, 1, pk[1]).rect(21, 26, 1, 1, pk[1]);
      mouth(p, 18, 27, happy);
      if (happy) for (const [x, y, c] of [[4, 6, '#ffe14a'], [42, 7, pk[0]], [4, 32, pk[0]], [36, 4, '#ffe14a']]) spark(p, x, y, c, 2);
    },
    walk: little({ w: '#fff6e0', d: '#e0c494', p: '#ffa8cc', q: '#d8689c', y: '#ffe27a', c: '#e8a858', g: '#ffc83c' }, [
      '.........y....',
      '........yyy...',
      '.........c....',
      '.....ppwwww...',
      '....pqpwwwww..',
      '....ppwwkwkw..',
      '....pqpwkwkw..',
      'p...ppwwwwwp..',
      'yp..pqww.wp...',
      'ppwwwwwww.....',
      '.dwwwwwww.....',
    ], [
      '.wd...wd......',
      '.gg...gg......',
    ], [
      '..wd.wd.......',
      '..gg.gg.......',
    ]),
  },

  'g2-07': { // PLAIDYPUS: a platypus in every sense, and plaid
    draw(p, happy) {
      const g = ['#4fae7c', '#2a7058', '#7cd09c'], bill = ['#ffb04a', '#c87428', '#ffd48c'], up = happy ? -4 : 0;
      const plaid = (q) => q.each((x, y, c) => { if (!g.includes(c)) return; const a = x % 9 < 2, b = y % 9 < 2; if (a && b) q.set(x, y, '#ffe14a'); else if (a || b) q.set(x, y, c === g[1] ? '#1f5048' : '#e8605a'); else if (x % 9 === 5 || y % 9 === 5) q.set(x, y, c === g[1] ? '#3a8468' : '#bcecc8'); });
      over(p, (q) => { q.poly([[31, 34], [38, 30 + up], [45, 30 + up], [45, 38 + up], [40, 43], [31, 42]], '#8a5c3c'); q.each((x, y, c) => { if (c && ((x + y) % 4 === 0 || (x - y + 48) % 4 === 0)) q.set(x, y, '#5c3828'); }); });
      over(p, (q) => { ball(q, 21, 35, 14, 9.5, g); plaid(q); });
      over(p, (q) => { q.poly([[8, 41], [17, 41], [19, 45], [15, 44], [12, 46], [9, 44], [5, 45]], bill[0]).poly([[25, 41], [34, 41], [37, 45], [32, 44], [29, 46], [26, 44], [23, 45]], bill[1]); });
      over(p, (q) => { ball(q, 21, 17, 15.5, 13, g); plaid(q); });
      for (const x of [13, 29]) p.ellipse(x, 15, 4, 4.6, '#dff6e4');
      over(p, (q) => { if (happy) q.ellipse(21, 27, 10, 4.6, bill[1]).ellipse(21, 27, 7, 3, TONGUE); q.ellipse(21, 23, 15, 4.6, bill[0]).shade(bill[0], bill[1], (x, y) => y > 25 || x > 33).rect(9, 21, 8, 1, bill[2]).rect(17, 21, 2, 1, bill[1]).rect(23, 21, 2, 1, bill[1]); });
      outlines(p);
      eyes(p, [13, 29], 15, happy);
      cheeks(p, [8, 34], 18);
      if (!happy) p.path([[10, 25], [14, 26], [28, 26], [32, 25]], bill[1]);
      if (happy) for (const [x, y] of [[41, 8], [38, 18], [3, 5]]) spark(p, x, y, '#ffe14a');
    },
    walk: little({ g: '#4fae7c', d: '#2a7058', r: '#e8605a', y: '#ffe14a', b: '#ffb04a', o: '#c87428', t: '#8a5c3c', w: '#dff6e4' }, [
      '.....grggr....',
      '....rryrryr...',
      '....grggwkg...',
      '....grggwkbbb.',
      '....rryrrbbbbb',
      't...grggroooo.',
      'tt.ggrggrg....',
      'tttrryrryr....',
      '.ttggrggrg....',
      '..dggrggrg....',
      '..dddddddd....',
    ], [
      '..bb....bb....',
      '..bbb...bbb...',
    ], [
      '....bb.bb.....',
      '....bbbbbb....',
    ]),
  },

  'g2-08': { // GIRAFFITI: a giraffe who paints
    draw(p, happy) {
      const s = ['#f0d49c', '#b89058', '#fff0cc'], paint = ['#ff5a72', '#5fb4ff', '#6fdc7a', '#c98bff', '#ff9a3c', '#ffe14a'];
      tube(p, [[39, 33], [44, 37], [43, 42]], s[1], 1, 0.8); p.ellipse(43, 42, 1.8, 2.4, paint[0]);
      for (const [x, c] of [[19, s[0]], [26, s[1]], [33, s[0]], [38, s[1]]]) p.rect(x - 1, 36, 4, 8, c).rect(x - 1, 44, 4, 2, '#8a5a3c');
      ball(p, 29, 33, 12.5, 7.5, s);
      over(p, (q) => { q.poly([[15, 20], [25, 18], [31, 32], [20, 36]], s[0]).shade(s[0], s[1], (x, y) => x > 23 + (y - 18) * 0.5); }, s[1]);
      over(p, (q) => {
        q.rect(14, 3, 2, 6, s[1]).rect(23, 3, 2, 6, s[1]).ellipse(14.5, 3, 2, 2, paint[4]).ellipse(23.5, 3, 2, 2, paint[4]);
        q.poly([[9, 12], [2, 8], [4, 14], [10, 16]], s[0]).poly([[28, 12], [36, 8], [34, 14], [28, 16]], s[1]);
        ball(q, 19, 13, 11, 8.5, s); ball(q, 17, 20, 9, 5.5, [s[2], s[1]]);
      });
      for (const [x, y, r, c] of [[21, 26, 2.4, 0], [25, 31, 2.8, 1], [32, 30, 3, 2], [37, 34, 2.4, 3], [27, 36, 2, 5], [34, 37, 2, 0], [19, 32, 1.8, 3], [24, 7, 1.8, 1], [13, 8, 1.6, 2]]) { p.ellipse(x, y, r, r * 0.9, paint[c]); if (r > 2.2) p.rect(x, y, 1, r + 3, paint[c]); }
      outlines(p);
      eyes(p, [13, 25], 12, happy);
      cheeks(p, [10, 28], 17);
      p.rect(14, 18, 2, 1, '#8a5a3c').rect(19, 18, 2, 1, '#8a5a3c');
      if (happy) { mouth(p, 17, 20, true); for (const [x, y, c, r] of [[41, 5, 0, 2.6], [44, 12, 1, 1.6], [38, 13, 5, 1.8], [4, 28, 2, 2.4], [8, 34, 3, 1.6], [4, 38, 4, 1.8]]) p.ellipse(x, y, r, r, paint[c]); }
      else { p.path([[14, 21], [16, 22], [20, 22]], K); over(p, (q) => q.line(6, 30, 15, 22, '#a8642c', 2).ellipse(5, 31, 2.4, 2.6, paint[0])); p.ellipse(4, 33, 1.4, 2, paint[0]).rect(4, 38, 1, 3, paint[0]); }
    },
    walk: little({ s: '#f0d49c', d: '#b89058', l: '#fff0cc', r: '#ff5a72', b: '#5fb4ff', g: '#6fdc7a', v: '#c98bff', o: '#ff9a3c', h: '#8a5a3c' }, [
      '.......o.o....',
      '.......d.d....',
      '......sssss...',
      '......sbskskl.',
      '......ssskslll',
      '......ss.llll.',
      '......rs......',
      '.....sss......',
      '.....sgs......',
      'dsbsssss......',
      'dssssvs.......',
      '.sgssss.......',
    ], [
      '.h.h..hh......',
    ], [
      '..hh.h.h......',
    ]),
  },

  'g2-09': { // CHECKMARE: a horse straight off the board
    draw(p, happy) {
      const w = '#f4f0ff', b = '#4a3c78', mane = ['#a86ae0', '#6a3cac', '#d0a4ff'], gold = '#ffd84a', up = happy ? -1 : 0;
      const checks = (q, body) => q.each((x, y, c) => { if (c !== body) return; const on = (Math.floor((x + 1) / 5) + Math.floor(y / 5)) % 2 === 0; q.set(x, y, on ? (x > 30 ? '#c8bce8' : w) : x > 30 ? '#33285c' : b); });
      over(p, (q) => { q.ellipse(MID, 42, 17, 3.6, mane[1]).ellipse(MID, 41, 17, 2.6, mane[0]).rect(8, 41, 31, 1, gold); });
      over(p, (q) => q.ellipse(MID, 37, 13, 3, mane[0]).ellipse(MID, 38, 13, 2, mane[1]));
      over(p, (q) => { tube(q, [[36, 34], [40, 26], [38, 16], [31, 7]], mane[0], 4.4, 4.2); q.shade(mane[0], mane[1], (x, y) => (y + x) % 7 < 2); });
      over(p, (q) => { q.poly([[17, 6 + up], [20, 1 + up], [23, 6 + up], [30, 7 + up], [36, 14], [38, 24], [34, 36], [13, 36], [16, 29], [20, 25]], '#010101').ellipse(23, 15 + up, 12, 9.5, '#010101'); checks(q, '#010101'); });
      over(p, (q) => { ball(q, 14, 21 + up, 10.5, 7, [w, '#c0b0e0', WH]); });
      over(p, (q) => q.poly([[27, 8 + up], [31, 1 + up], [33, 10 + up]], w).poly([[14, 9 + up], [16, 2 + up], [20, 7 + up]], b));
      outlines(p);
      for (const x of [15, 28]) if (!happy) p.ellipse(x, 13, 3, 3.6, '#ffe9a0');
      if (happy) for (const x of [15, 28]) p.ellipse(x, 12, 3.6, 3, '#ffe9a0');
      eyes(p, [15, 28], 13 + up, happy);
      cheeks(p, [7, 21], 22 + up);
      p.rect(9, 19 + up, 2, 1, b).rect(16, 19 + up, 2, 1, b);
      mouth(p, 13, 22 + up, happy);
      if (happy) { p.path([[4, 38], [4, 30], [8, 30]], gold).poly([[7, 28], [11, 30], [7, 33]], gold); for (const [x, y] of [[43, 6], [44, 36]]) spark(p, x, y, gold, 2); }
    },
    walk: little({ w: '#f4f0ff', b: '#6a58a8', m: '#a86ae0', n: '#6a3cac', y: '#ffe9a0', g: '#ffd84a' }, [
      '.....w.b......',
      '....mwwbbb....',
      '...mmbbyky....',
      '...mnbbykyww..',
      '...mmwwbwwwww.',
      '..mm.wwbbwwww.',
      '..mn.bbww.....',
      'm.mmbbwwb.....',
      'mmwwbbwwb.....',
      'mbbwwbbww.....',
      '..bwwbbww.....',
    ], [
      '..wb...wb.....',
      '..gg...gg.....',
    ], [
      '...wb.wb......',
      '...gg.gg......',
    ]),
  },

  'g2-10': { // QUILTASAURUS: a dinosaur sewn from a patch of every other pet here
    draw(p, happy) {
      const size = 9, stitch = '#fff6dc', up = happy ? -2 : 0;
      const patches = [
        (x, y) => ((x + y) % 5 < 2 ? '#5c2430' : '#ff9a3c'), // Striplet's stripes
        (x, y) => ((y + Math.abs((x % 6) - 3)) % 4 < 2 ? '#ffe14a' : '#7f94dc'), // Ziggle's zigzags
        (x, y) => (Math.hypot((x % 5) - 2, (y % 5) - 2) < 1.6 ? '#a86ae0' : '#f0e8ff'), // Spookadot's dots
        (x, y) => ['#2f6fd8', '#5fe0e0', '#ff8fc8'][(Math.abs((x % 8) - 4) + Math.abs((y % 8) - 4)) % 3], // Kaleidofish
        (x, y) => (y % 4 === 0 ? '#f4fbff' : (x + (y % 4 === 2 ? 0 : 2)) % 4 === 0 ? '#8fe4ff' : '#e8485a'), // Penguknit's sweater
        (x, y) => (Math.sin(Math.hypot((x % 9) - 4, (y % 9) - 4) * 2 + Math.atan2((y % 9) - 4, (x % 9) - 4)) > 0 ? '#ffa8cc' : '#fff6e0'), // Swirlicorn's swirl
        (x, y) => (x % 4 === 0 ? (y % 4 === 0 ? '#ffe14a' : '#e8605a') : y % 4 === 0 ? '#e8605a' : '#4fae7c'), // Plaidypus
        (x, y) => (Math.sin(x * 1.7) + Math.cos(y * 1.9 + x) > 0.5 ? '#6fdc7a' : Math.sin(x + y * 2.3) > 0.6 ? '#5fb4ff' : '#f0d49c'), // Giraffiti's splashes
        (x, y) => ((Math.floor(x / 3) + Math.floor(y / 3)) % 2 ? '#4a3c78' : '#f4f0ff'), // Checkmare's checks
      ];
      const sew = (q, from, first, ox = 0, oy = 0) => q.each((x, y, c) => {
        if (c !== from) return;
        const u = Math.floor((x + ox) / size), v = Math.floor((y + oy) / size), i = (x + ox) % size, j = (y + oy) % size;
        q.set(x, y, i === 0 ? (j % 3 ? stitch : '#c89c5c') : j === 0 ? (i % 3 ? stitch : '#c89c5c') : patches[(u + v * 4 + first) % patches.length](x, y));
      });
      const spine = [[17, 9 + up], [26, 12], [31, 17], [35, 22], [38, 27]];
      over(p, (q) => { for (const [i, [x, y]] of spine.entries()) q.poly([[x - 4, y + 5], [x + 1 + i, y - 6], [x + 5, y + 5]], ['#ff5a72', '#ffb02c', '#ffe14a', '#6fdc7a', '#5fb4ff'][i]); });
      over(p, (q) => { tube(q, [[35, 37], [41, 38], [43.5, 33]], '#010101', 3.4, 1.6); sew(q, '#010101', 2); });
      for (const [x, n] of [[24, 4], [36, 1]]) over(p, (q) => { q.rect(x - 4, 36, 9, 9, '#010101'); sew(q, '#010101', n); q.rect(x - 4, 43, 9, 2, stitch); });
      over(p, (q) => { q.ellipse(27, 31, 14, 11, '#010101').poly([[14, 14 + up], [26, 14 + up], [34, 26], [18, 34]], '#010101'); sew(q, '#010101', 0, 3, 2); });
      for (const [x, n] of [[18, 6], [31, 3]]) over(p, (q) => { q.rect(x - 4, 36, 9, 10, '#010101'); sew(q, '#010101', n, 5, 0); q.rect(x - 4, 43, 9, 3, stitch).rect(x - 2, 44, 1, 2, '#c89c5c').rect(x + 2, 44, 1, 2, '#c89c5c'); });
      over(p, (q) => ball(q, 15, 14 + up, 13, 10, ['#8fdc8a', '#4a9c68', '#c8f8b8']));
      p.ellipse(12, 19 + up, 8, 4, '#c8f8b8');
      over(p, (q) => { q.rect(20, 6 + up, 7, 7, '#010101'); q.each((x, y, c) => { if (c) q.set(x, y, patches[2](x, y)); }); }, stitch);
      outlines(p);
      eyes(p, [9, 20], 13 + up, happy);
      cheeks(p, [5, 23], 18 + up);
      p.set(10, 16 + up, '#2f6a48').set(14, 16 + up, '#2f6a48');
      mouth(p, 12, 18 + up, happy);
      if (happy) for (const [x, y, c] of [[40, 5, '#ff8fc8'], [33, 4, '#ffe14a'], [44, 14, '#8fe4ff'], [4, 30, '#ffe14a'], [9, 36, '#ff8fc8']]) star(p, x, y, 2.6, c);
    },
    walk: little({ g: '#8fdc8a', l: '#c8f8b8', r: '#ff5a72', o: '#ff9a3c', y: '#ffe14a', b: '#5fb4ff', p: '#ff8fc8', v: '#a86ae0', w: '#fff6dc', n: '#5c2430', e: '#e8485a', c: '#5fe0e0' }, [
      '......r.ggg...',
      '.....o.ggggg..',
      '....y..ggkgkg.',
      '...g..gggkgkg.',
      '..b.wnowggggl.',
      '..wvpwonwlll..',
      'c.wpvwnow.....',
      'bwwwwwwwww....',
      'cewyybwcpw....',
      '.eewbybwpcw...',
      '..wwwwwwwww...',
    ], [
      '..rr.v..yy....',
      '..ww....ww....',
    ], [
      '...rrv.yy.....',
      '...ww..ww.....',
    ]),
  },
};
