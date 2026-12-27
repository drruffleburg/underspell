// The pets of the Tower of Beginnings. They are also the examples for the other
// sets: how to draw a pet is in pets/README.md.
import { cheeks, eyes, K, MID, mouth, outlines, PINK, round, steps, WH } from './draw.mjs';

export default {
  'k1-01': { // PIP: a chick still wearing the top of its egg
    draw(p, happy) {
      const y1 = '#ffd84a', y2 = '#e0a020', or = '#ff8a3c', shell = '#f4ecd8', shellD = '#cbbf9f';
      p.line(18, 41, 18, 45, or, 2).line(29, 41, 29, 45, or, 2).rect(15, 45, 6, 1, or).rect(27, 45, 6, 1, or);
      p.ellipse(MID, 29, 14, 13.5, y1);
      round(p, y1, y2, MID, 29, 14, 13.5);
      if (happy) p.poly([[10, 28], [2, 18], [12, 36]], y1).poly([[37, 28], [46, 18], [35, 36]], y2);
      else p.ellipse(9.5, 32, 3, 6, y1).ellipse(37.5, 32, 3, 6, y2);
      p.poly([[11, 20], [12, 12], [16, 6], [23.5, 3], [31, 6], [35, 12], [37, 20], [33, 17], [29, 21], [24, 17], [19, 21], [15, 17]], shell);
      p.shade(shell, shellD, (x, y) => x > 30 || (x > 27 && (x + y) % 2 === 0));
      p.rect(18, 9, 2, 2, shellD).rect(25, 12, 2, 1, shellD);
      outlines(p);
      eyes(p, [17, 30], 26, happy);
      cheeks(p, [14, 33], 30);
      p.poly([[20, 28], [28, 28], [24, happy ? 35 : 33]], or).rect(21, 30, 6, 1, '#c25a18');
    },
    walk: {
      colors: { o: K, w: '#f4ecd8', s: '#cbbf9f', y: '#ffd84a', d: '#e0a020', r: '#ff8a3c', p: PINK },
      frames: steps([
        '....ooooo....',
        '...owwwwso...',
        '..owwwwwwso..',
        '..owwwwwwso..',
        '..oywwyywyo..',
        '..oyyyyyyyo..',
        '..oyyyoyyoo..',
        '..oyyyoyyorr.',
        '.oyyypyyyyrr.',
        '.oydyyyyyyo..',
        '.oyddyyyyyo..',
        '..odyyyyyo...',
        '...oooooo....',
      ], [
        '....r..r.....',
        '....rr.rr....',
      ], [
        '...r....r....',
        '...rr...rr...',
      ]),
    },
  },

  'k1-02': { // DOT: a ladybug with six spots
    draw(p, happy) {
      const red = '#ff4d5e', redD = '#b3243a', ink = '#2b2440', inkL = '#4a3f6b';
      for (const [x, y] of [[6, 24], [5, 31], [8, 37]]) p.line(x, y, x + 6, y - 2, ink, 2).line(47 - x, y, 41 - x, y - 2, ink, 2);
      p.ellipse(MID, 24, 16.5, 16, red);
      round(p, red, redD, MID, 24, 16.5, 16);
      p.rect(23, 8, 2, 24, ink);
      for (const [x, y] of [[16, 14], [11, 21], [17, 24]]) p.ellipse(x, y, 2.6, 2.6, ink).ellipse(47 - x, y, 2.6, 2.6, ink);
      p.ellipse(14, 11, 2, 1, '#ff9aa6');
      p.ellipse(MID, 36, 11, 8, ink);
      p.shade(ink, inkL, (x, y) => y > 28 && y < 32 && x > 17 && x < 30 && (x + y) % 2 === 0);
      outlines(p);
      for (const x of [18, 29]) p.ellipse(x, 35, 3, 3.5, WH);
      eyes(p, [18, 29], 35, happy);
      p.rect(22, 40, 4, 1, WH);
      if (happy) p.rect(23, 41, 2, 1, '#ff5a72');
      cheeks(p, [14, 33], 39);
    },
    walk: {
      colors: { o: K, r: '#ff4d5e', d: '#b3243a', n: '#2b2440', w: WH },
      frames: steps([
        '....oooooo.....',
        '..oorrnrrroo...',
        '.orrrrnrrrrro..',
        '.ornnrnrnnrro..',
        'orrnnrnrnnroooo',
        'orrrrrnrrronnno',
        'ornnrrnrrronwno',
        'ornnrrnnnronnno',
        'oddrrrnnnrdonno',
        '.oddddddddoooo.',
      ], [
        '..n...n...n....',
      ], [
        '...n...n.n.....',
      ]),
    },
  },

  'k1-03': { // TADPOP: a tadpole who carries his pond in a bubble
    draw(p, happy) {
      const blue = '#4f8dff', blueD = '#2c55b8', belly = '#cfe4ff', water = '#1c3f6e', waterD = '#142c52', glass = '#a6dcff';
      p.ellipse(MID, 24, 21, 21, water).shade(water, waterD, (x, y) => y > 33 || (y > 30 && (x + y) % 2 === 0));
      p.path(happy ? [[31, 27], [37, 24], [38, 18], [34, 14]] : [[31, 28], [37, 29], [40, 25], [38, 20]], blueD, 4);
      p.path(happy ? [[31, 26], [36, 23], [37, 18], [34, 14]] : [[31, 27], [36, 28], [39, 25], [38, 20]], blue, 2);
      p.ellipse(20, 26, 12, 10.5, blue);
      round(p, blue, blueD, 20, 26, 12, 10.5);
      p.ellipse(18, 32, 7, 4, belly);
      p.ellipse(13, 38, 2, 1, blueD).ellipse(26, 38, 2, 1, blueD);
      p.ring(MID, 24, 22, 22, glass, 1.4);
      p.path([[9, 14], [12, 10], [16, 7]], WH, 2).rect(7, 18, 2, 2, WH);
      for (const [x, y] of [[32, 36], [36, 31], [30, 9]]) p.rect(x, y - 1, 2, 4, glass).rect(x - 1, y, 4, 2, glass).rect(x, y, 2, 2, water);
      eyes(p, [15, 25], 24, happy);
      cheeks(p, [11, 29], 28);
      mouth(p, 20, 28, happy);
    },
    walk: {
      colors: { g: '#a6dcff', v: '#1c3f6e', w: WH, b: '#4f8dff', d: '#2c55b8', l: '#cfe4ff', o: K },
      frames: steps([
        '....ggggg....',
        '..ggvvvvvgg..',
        '.gvwwvvvvvvg.',
        '.gwvvvvvvvvg.',
      ], [
        'gdvvbbbbbvvvg',
        'gddbbbbbbbvvg',
        'gvdbbbobobvvg',
        'gvdbbbobobvvg',
        'gvvblllllbvvg',
        '.gvvlllllvvg.',
        '.gvvvvvvvvvg.',
        '..ggvvvvvgg..',
        '....ggggg....',
      ], [
        'gvvvbbbbbvvvg',
        'gvdbbbbbbbvvg',
        'gddbbbobobvvg',
        'gdvbbbobobvvg',
        'gvvblllllbvvg',
        '.gvvlllllvvg.',
        '.gvvvvvvvvvg.',
        '..ggvvvvvgg..',
        '....ggggg....',
      ]),
    },
  },

  'k1-04': { // SPROUTLE: a turtle with a sprout growing on its shell
    draw(p, happy) {
      const skin = '#a8e07a', skinD = '#6fae4a', shell = '#8a5a34', shellL = '#b98350', rim = '#e0b878', leaf = '#5fd068', leafD = '#2f8f48';
      p.path([[29, 17], [29, 11], [28, 7]], leafD, 2);
      p.ellipse(22, 6, 6, 3, leaf).ellipse(35, 5, 6, 3, leaf).line(18, 6, 26, 7, leafD).line(31, 6, 39, 4, leafD);
      for (const x of [17, 37]) p.ellipse(x, 39, 4.5, 5, skin).rect(x - 4, 42, 9, 2, skinD);
      p.poly([[42, 36], [47, 39], [42, 39]], skin);
      p.ellipse(29, 31, 16, 15, shell).each((x, y) => { if (y > 37 && p.get(x, y) === shell) p.set(x, y, null); });
      for (const x of [17, 37]) p.ellipse(x, 40, 4.5, 4, skin).rect(x - 4, 43, 9, 1, skinD);
      p.rect(13, 35, 33, 3, rim);
      for (const [x, y] of [[23, 24], [34, 24], [28.5, 31], [18, 31], [39, 31]]) p.poly([[x - 4, y], [x - 2, y - 3], [x + 2, y - 3], [x + 4, y], [x + 2, y + 3], [x - 2, y + 3]], shellL);
      p.shade(shellL, shell, (x, y) => x > 32 && (x + y) % 2 === 0);
      p.ellipse(11, happy ? 25 : 28, 9.5, 9, skin);
      round(p, skin, skinD, 11, happy ? 25 : 28, 9.5, 9);
      outlines(p);
      const y = happy ? 24 : 27;
      eyes(p, [7, 14], y, happy);
      cheeks(p, [4, 17], y + 4);
      mouth(p, 10, y + 4, happy);
    },
    walk: {
      colors: { o: K, g: '#a8e07a', s: '#8a5a34', l: '#b98350', r: '#e0b878', f: '#5fd068', d: '#2f8f48' },
      frames: steps([
        '...ff..ff.......',
        '....ffdf........',
        '......d.........',
        '....oooooo......',
        '..oosslsssoo....',
        '.ossllsslssoooo.',
        '.osllsslllsogggo',
        'osslsslsslsogogo',
        'ossssllsssoggggo',
        'orrrrrrrrrrogggo',
        '.oooooooooooooo.',
      ], [
        '..ogo...ogo.....',
        '..ooo...ooo.....',
      ], [
        '...ogo.ogo......',
        '...ooo.ooo......',
      ]),
    },
  },

  'k1-05': { // FLICKER: a fox whose tail is a flame
    draw(p, happy) {
      const fur = '#ff8f3f', furD = '#c95a1c', cream = '#ffe9cc', dark = '#5a2a1c', f1 = '#ff5a2c', f2 = '#ffb02c', f3 = '#fff1a0';
      const up = happy ? -3 : 0;
      p.path([[29, 42], [37, 41], [39, 34]], furD, 4);
      p.poly([[32, 33], [32, 23 + up], [35, 26], [36, 13 + up], [40, 22], [43, 17 + up], [45, 31], [42, 39], [35, 39]], f1);
      p.poly([[34, 34], [34, 28], [37, 30], [38, 20 + up], [40, 27], [42, 25], [43, 33], [40, 38], [36, 38]], f2);
      p.poly([[36, 35], [38, 28], [41, 33], [40, 37], [37, 37]], f3);
      p.ellipse(19, 38, 10, 8, fur).ellipse(19, 39, 5, 7, cream);
      p.rect(11, 43, 6, 3, dark).rect(21, 43, 6, 3, dark);
      p.poly([[5, 20], [5, 4], [16, 13]], fur).poly([[33, 20], [33, 4], [22, 13]], fur);
      p.poly([[7, 14], [7, 8], [12, 13]], dark).poly([[31, 14], [31, 8], [26, 13]], dark);
      p.ellipse(19, 22, 15, 11, fur);
      round(p, fur, furD, 19, 22, 15, 11);
      p.ellipse(11, 27, 6, 4.5, cream).ellipse(27, 27, 6, 4.5, cream).ellipse(19, 28, 6, 4, cream);
      outlines(p);
      eyes(p, [12, 26], 21, happy);
      cheeks(p, [8, 30], 25);
      p.rect(18, 25, 3, 2, K);
      mouth(p, 19, 28, happy);
    },
    walk: {
      colors: { o: K, f: '#ff8f3f', d: '#c95a1c', c: '#ffe9cc', k: '#5a2a1c', r: '#ff5a2c', y: '#ffb02c', w: '#fff1a0' },
      frames: steps([
        '........o....o..',
        '.r.....oko..oko.',
        '.rr.r..offoooffo',
        'ryr.rr.offfffffo',
        'ryyrryroffoffofo',
        'rywyyrroffoffofo',
        '.rwwyrocfffffcco',
        '.rrryrooccfcckco',
        '...ddooffcccccoo',
        '....oddffffcco..',
        '.....offffffco..',
      ], [
        '.....oko.oko....',
        '.....ooo.ooo....',
      ], [
        '......okoko.....',
        '......ooooo.....',
      ]),
    },
  },

  'k1-06': { // NIMBAT: half bat, half rain cloud
    draw(p, happy) {
      const fur = '#7d5fd0', furD = '#4f3596', wing = '#5a3fa8', wingD = '#3a2675', cloud = '#dfe8ff', cloudD = '#a9b8e6', drop = '#5fb4ff', ear = '#ffb3cf';
      const lift = happy ? -6 : 0;
      const wingPoints = [[14, 24], [8, 14 + lift], [1, 11 + lift], [2, 20 + lift], [0, 28 + lift], [5, 27 + lift], [7, 33 + lift], [11, 29], [15, 33]];
      p.poly(wingPoints, wing).poly(wingPoints.map(([x, y]) => [47 - x, y]), wingD);
      p.line(13, 25, 3, 13 + lift, wingD).line(34, 25, 44, 13 + lift, wing);
      p.poly([[12, 16], [12, 2], [21, 10]], fur).poly([[35, 16], [35, 2], [26, 10]], fur);
      p.poly([[14, 11], [14, 6], [18, 10]], ear).poly([[33, 11], [33, 6], [29, 10]], ear);
      p.ellipse(MID, 20, 13, 12, fur);
      round(p, fur, furD, MID, 20, 13, 12);
      for (const [x, y, r] of [[14, 32, 5], [20, 35, 6], [27, 35, 6], [33, 32, 5], [23.5, 32, 6]]) p.ellipse(x, y, r, r - 0.5, cloud);
      p.shade(cloud, cloudD, (x, y) => y > 37 || (y > 35 && (x + y) % 2 === 0));
      outlines(p);
      for (const [x, y] of happy ? [[14, 44], [23, 45], [32, 43]] : [[17, 44], [27, 45]]) p.rect(x, y - 1, 2, 3, drop).set(x, y - 2, drop);
      eyes(p, [18, 29], 19, happy);
      cheeks(p, [14, 33], 23);
      mouth(p, MID + 0.5, 22, happy);
      p.set(21, 24, WH).set(27, 24, WH);
    },
    walk: {
      colors: { o: K, f: '#7d5fd0', w: '#5a3fa8', c: '#dfe8ff', g: '#a9b8e6', b: '#5fb4ff' },
      frames: steps([
        '....oo....oo....',
        '....ofo..ofo....',
      ], [
        'oo..offffffo..oo',
        'owooffffffffoowo',
        'owwoffoffoffowwo',
        'owwoffoffoffowwo',
        '.owwffffffffwwo.',
        '...occcccccco...',
        '..occcccccccco..',
        '..oggccccccggo..',
        '...oooooooooo...',
        '....b...b..b....',
      ], [
        '....offffffo....',
        '...offffffffo...',
        '.oooffoffoffooo.',
        'owwoffoffoffowwo',
        'owwwffffffffwwwo',
        'owooccccccccoowo',
        'oo.occcccccco.oo',
        '..oggccccccggo..',
        '...oooooooooo...',
        '.....b..b..b....',
      ]),
    },
  },

  'k1-07': { // AXOLITTLE: an axolotl with glowing gills
    draw(p, happy) {
      const skin = '#ffb3cf', skinD = '#e07aa6', belly = '#ffe3ee', gill = '#5ff0e6', gillD = '#c04a9a';
      const up = happy ? -2 : 0;
      for (const side of [(x) => x, (x) => 47 - x]) {
        for (const [x1, y1, x2, y2] of [[14, 14, 7, 6 + up], [11, 19, 4, 14 + up], [11, 25, 4, 24 + up]]) {
          p.line(side(x1), y1, side(x2), y2, gillD, 3);
          p.ellipse(side(x2), y2, 2.3, 2.3, gill).set(side(x2), y2 - 1, WH);
        }
      }
      p.path([[31, 40], [38, 41], [42, 36]], skinD, 4).path([[31, 39], [37, 40], [41, 36]], skin, 2);
      p.ellipse(MID, 37, 10, 8, skin).ellipse(MID, 38, 6, 6, belly);
      p.ellipse(13, 38, 3.5, 2.5, skin).ellipse(34, 38, 3.5, 2.5, skin).ellipse(17, 44, 4, 2, skin).ellipse(30, 44, 4, 2, skin);
      p.ellipse(MID, 21, 14.5, 11.5, skin);
      round(p, skin, skinD, MID, 21, 14.5, 11.5);
      for (const [x, y] of [[17, 13], [22, 11], [28, 13]]) p.rect(x, y, 2, 1, skinD);
      outlines(p);
      eyes(p, [15, 32], 20, happy);
      cheeks(p, [12, 35], 24, '#ff6f9f');
      p.path([[18, 24], [20, 26], [27, 26], [29, 24]], K);
      if (happy) p.rect(20, 26, 8, 2, '#ff5a72').rect(20, 28, 8, 1, K).rect(19, 25, 1, 2, K).rect(28, 25, 1, 2, K);
    },
    walk: {
      colors: { o: K, s: '#ffb3cf', p: '#ff6f9f', t: '#5ff0e6', m: '#c04a9a', w: '#ffe3ee', r: '#b0407a' },
      frames: steps([
        '..t..........t..',
        '..tm.oooooo.mt..',
        't..mossssssom..t',
        'tmmossssssssommt',
        '..mosssossosom..',
        'tmmosssossosommt',
        't..opsssssspo..t',
        '....ossrrrso....',
        '.....oooooo.....',
        '....osswwsso....',
        '....osswwsso.oo.',
        '....ossssssoosso',
      ], [
        '....osoooosoooo.',
        '....ooo..ooo....',
      ], [
        '.....osoosooooo.',
        '.....oooooo.....',
      ]),
    },
  },

  'k1-08': { // GEMLIN: a little cave creature growing crystals
    draw(p, happy) {
      const skin = '#3f6f8f', skinD = '#264a66', belly = '#8fc4d8', g1 = '#c98bff', g2 = '#8a4fe0', g3 = '#f0dcff', t1 = '#5ff0d0', t2 = '#2aa892';
      const gem = (x, y, w, h, lean, light, dark) => {
        p.poly([[x - w, y], [x - w + lean, y - h * 0.65], [x + lean * 1.6, y - h], [x + w + lean, y - h * 0.65], [x + w, y]], light);
        p.poly([[x + 1, y], [x + lean * 1.6, y - h], [x + w + lean, y - h * 0.65], [x + w, y]], dark);
        p.line(x - w + lean + 2, y - h * 0.6, x - w + lean + 2, y - h * 0.3, g3);
      };
      gem(10, 27, 4, 14, -4, t1, t2);
      gem(37, 27, 4, 14, 4, t1, t2);
      gem(15, 19, 4, 15, -3, g1, g2);
      gem(32, 19, 4, 15, 3, g1, g2);
      gem(23.5, 17, 5, 17, 0, g1, g2);
      p.ellipse(MID, 30, 15.5, 14, skin);
      round(p, skin, skinD, MID, 30, 15.5, 14);
      p.ellipse(MID, 36, 9, 7, belly);
      p.ellipse(8, happy ? 27 : 34, 3, 4, skin).ellipse(39, happy ? 27 : 34, 3, 4, skinD);
      p.ellipse(16, 44, 5, 2.5, skinD).ellipse(31, 44, 5, 2.5, skinD);
      outlines(p);
      p.poly([[23.5, 32], [27, 36], [23.5, 41], [20, 36]], t1).poly([[24, 32], [27, 36], [24, 41]], t2);
      for (const x of [17, 30]) if (!happy) p.ellipse(x, 25, 3.5, 4, '#fff1a0');
      eyes(p, [17, 30], 25, happy, happy ? '#fff1a0' : K);
      cheeks(p, [12, 35], 29, g1);
      p.path([[21, 29], [23, 30], [24, 30], [26, 29]], K);
      p.set(21, 30, WH).set(26, 30, WH);
    },
    walk: {
      colors: { o: K, P: '#c98bff', Q: '#8a4fe0', b: '#3f6f8f', B: '#264a66', l: '#8fc4d8', e: '#fff1a0', t: '#5ff0d0' },
      frames: steps([
        '......oo......',
        '..o..oPQo..o..',
        '.oPo.oPQo.oQo.',
        '.oPPooPQooQQo.',
        '..oPooooooQo..',
        '..obbbbbbbbo..',
        '.obbbbebbebbo.',
        '.obbbbobbobbo.',
        '.obbbbbbbbbbo.',
        '.obbllttllbbo.',
        '.oBblllllllbo.',
        '..oBBbbbbbbo..',
        '...oooooooo...',
      ], [
        '...oBo..oBo...',
      ], [
        '....oBooBo....',
      ]),
    },
  },

  'k1-09': { // STARLING: a bird made of night sky
    draw(p, happy) {
      const sky = '#2b3a8f', skyD = '#1a2260', skyL = '#5a4fd0', gold = '#ffd84a', goldD = '#e09a20', pale = '#cfd8ff', star = '#fff6c8';
      const up = happy ? -9 : 0;
      p.path([[28, 38], [35, 42], [41, 43]], skyL, 3).path([[28, 35], [36, 38], [42, 37]], sky, 3).path([[28, 33], [36, 34], [41, 31]], skyL, 2);
      for (const [x, y] of [[42, 43], [43, 37], [42, 31]]) p.rect(x - 1, y - 1, 3, 3, gold).set(x, y - 2, gold).set(x, y + 2, gold).set(x - 2, y, gold).set(x + 2, y, gold);
      p.ellipse(21, 29, 14, 13.5, sky);
      p.shade(sky, skyL, (x, y) => x < 40 && y < 22 && (x + y) % 2 === 0);
      round(p, sky, skyD, 21, 29, 14, 13.5);
      p.ellipse(18, 35, 8, 7, pale);
      p.poly(happy ? [[26, 30], [32, 16], [44, 10], [42, 22], [34, 33]] : [[24, 26], [38, 24], [40, 33], [31, 38], [25, 34]], skyL);
      p.line(happy ? 30 : 27, happy ? 27 : 29, happy ? 40 : 38, happy ? 15 : 27, sky);
      p.path([[20, 16], [18, 10], [21, 6]], skyL, 2).path([[23, 16], [25, 11], [29, 9]], skyL, 2);
      p.line(16, 42, 15, 45, goldD, 2).line(24, 42, 25, 45, goldD, 2);
      outlines(p);
      p.poly([[20, 0], [21.6, 3], [25, 3.4], [22.6, 5.8], [23.4, 9], [20, 7.4], [16.8, 9], [17.4, 5.8], [15, 3.4], [18.4, 3]], gold);
      for (const [x, y] of [[11, 22], [30, 20], [34, 29], [27, 40], [36, 26]]) if (p.get(x, y)) p.set(x, y, star);
      for (const [x, y] of [[29, 24], [9, 32]]) p.set(x, y, star).set(x - 1, y, pale).set(x + 1, y, pale).set(x, y - 1, pale).set(x, y + 1, pale);
      for (const x of [14, 25]) if (!happy) p.ellipse(x, 26, 3, 3.5, WH);
      eyes(p, [14, 25], 26, happy, happy ? star : K);
      p.poly([[16, 28], [23, 28], [19.5, happy ? 34 : 32]], gold).rect(17, 30, 5, 1, goldD);
      cheeks(p, [10, 28], 30);
    },
    walk: {
      colors: { o: K, s: '#2b3a8f', v: '#5a4fd0', p: '#cfd8ff', y: '#ffd84a', g: '#e09a20', w: WH },
      frames: steps([
        '.........y....',
        '........yyy...',
        '.........y....',
        '.......ooooo..',
        '......ossssso.',
        '......osswoso.',
        '.y....osswosyy',
        'yyyoooossssso.',
        '.yvvvvvssppso.',
        '..ovvvvvspppo.',
        '.yyovvvsspppo.',
        '..y.oosssppo..',
        '......ooooo...',
      ], [
        '.......g..g...',
        '.......gg.gg..',
      ], [
        '........gg....',
        '........gggg..',
      ]),
    },
  },

  'k1-10': { // EMBERLING: a baby dragon
    draw(p, happy) {
      const red = '#f0483f', redD = '#a3222c', gold = '#ffd84a', goldD = '#e09a20', horn = '#fff1d0', wing = '#ff9a3c', wingD = '#c2571c';
      const up = happy ? -4 : 0;
      const w = [[15, 28], [9, 16 + up], [2, 15 + up], [5, 21 + up], [2, 26 + up], [7, 27 + up], [7, 32 + up], [14, 34]];
      p.poly(w, wing).poly(w.map(([x, y]) => [47 - x, y]), wingD);
      p.line(13, 28, 3, 17 + up, wingD).line(34, 28, 44, 17 + up, wing);
      p.path([[30, 42], [36, 43], [40, 39]], redD, 4).poly([[36, 39], [41, 31], [45, 39]], gold);
      p.ellipse(MID, 36, 11, 9.5, red);
      p.ellipse(MID, 38, 6.5, 7.5, gold);
      for (const y of [34, 37, 40, 43]) p.rect(18, y, 12, 1, goldD);
      p.ellipse(16, 44, 5, 2.2, red).ellipse(31, 44, 5, 2.2, redD);
      p.poly([[14, 13], [9, 2], [19, 9]], horn).poly([[33, 13], [38, 2], [28, 9]], horn);
      p.ellipse(MID, 18, 14, 11.5, red);
      round(p, red, redD, MID, 18, 14, 11.5);
      p.poly([[20, 9], [23.5, 2], [27, 9]], gold).ellipse(MID, 24, 8.5, 5, '#ff8f6a');
      outlines(p);
      eyes(p, [16, 31], 16, happy);
      cheeks(p, [12, 35], 20);
      p.rect(20, 22, 2, 1, redD).rect(26, 22, 2, 1, redD);
      mouth(p, 23.5, 25, happy);
      if (happy) p.poly([[30, 27], [36, 22], [44, 26], [37, 32]], '#ff5a2c').poly([[33, 27], [37, 24], [41, 26], [37, 30]], '#fff1a0');
    },
    walk: {
      colors: { o: K, r: '#f0483f', s: '#ff8f6a', y: '#ffd84a', g: '#e09a20', h: '#fff1d0', W: '#ff9a3c' },
      frames: steps([
        '......h....h....',
        '......hh..hh....',
        '......ooyyoo....',
        '.....orrrrrro...',
        '.oo.orrrorroro..',
        '.oWoorrrorroro..',
        '.oWWorrrrsssso..',
        '.oWWWorrrsosso..',
        '..oWWWoooooooo..',
        'y..oWorryyyyo...',
        'yyo.oorrygggo...',
        'oyro.orryyyyo...',
        '.orrrrrrygggo...',
        '..oooorrrrro....',
      ], [
        '.....oro.oro....',
        '.....ooo.ooo....',
      ], [
        '......oroo......',
        '......oooo......',
      ]),
    },
  },
};
