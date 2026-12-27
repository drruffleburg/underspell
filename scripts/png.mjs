// A tiny pixel-art canvas that can save itself as a PNG. No dependencies.
import { deflateSync, crc32 } from 'node:zlib';
import { writeFileSync } from 'node:fs';

export class Pix {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Array(w * h).fill(null); }
  get(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.d[y * this.w + x] : null; }
  set(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c; return this; }
  each(fn) { for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) fn(x, y, this.get(x, y)); return this; }
  ellipse(cx, cy, rx, ry, c) { return this.each((x, y) => { if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) this.set(x, y, c); }); }
  ring(cx, cy, rx, ry, c, t = 1) { return this.each((x, y) => { if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 && ((x - cx) / (rx - t)) ** 2 + ((y - cy) / (ry - t)) ** 2 > 1) this.set(x, y, c); }); }
  rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c); return this; }
  line(x0, y0, x1, y1, c, t = 1) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) this.rect(Math.round(x0 + ((x1 - x0) * i) / n - (t - 1) / 2), Math.round(y0 + ((y1 - y0) * i) / n - (t - 1) / 2), t, t, c);
    return this;
  }
  path(points, c, t = 1) { for (let i = 1; i < points.length; i++) this.line(...points[i - 1], ...points[i], c, t); return this; }
  poly(points, c) {
    return this.each((x, y) => {
      let inside = false;
      for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
        const [xi, yi] = points[i], [xj, yj] = points[j];
        if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
      }
      if (inside) this.set(x, y, c);
    });
  }
  /** Recolour pixels of colour `from` where test(x, y) is true. */
  shade(from, to, test) { return this.each((x, y, c) => { if (c === from && test(x, y)) this.set(x, y, to); }); }
  outline(c) {
    const src = [...this.d];
    const at = (x, y) => (x >= 0 && y >= 0 && x < this.w && y < this.h ? src[y * this.w + x] : null);
    return this.each((x, y) => { if (!at(x, y) && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1))) this.set(x, y, c); });
  }
  /** Draws a picture written as rows of letters: `colors` has each letter's colour, and any other character is see-through. */
  rows(x, y, rows, colors) { rows.forEach((row, j) => [...row].forEach((ch, i) => { if (colors[ch]) this.set(x + i, y + j, colors[ch]); })); return this; }
  /** Copies another picture onto this one, each of its pixels `scale` wide. */
  stamp(from, x, y, scale = 1) { from.each((i, j, c) => { if (c) this.rect(x + i * scale, y + j * scale, scale, scale, c); }); return this; }
  /** Copy the left half onto the right half. */
  mirror() { const src = [...this.d]; return this.each((x, y) => { if (x >= this.w / 2) this.d[y * this.w + x] = src[y * this.w + (this.w - 1 - x)]; }); }
  flipped() { const p = new Pix(this.w, this.h); this.each((x, y, c) => p.set(this.w - 1 - x, y, c)); return p; }

  save(file) {
    const raw = Buffer.alloc((this.w * 4 + 1) * this.h);
    this.each((x, y, c) => {
      if (!c) return;
      const o = y * (this.w * 4 + 1) + 1 + x * 4;
      const n = parseInt(c.slice(1), 16);
      raw[o] = n >> 16; raw[o + 1] = (n >> 8) & 255; raw[o + 2] = n & 255; raw[o + 3] = 255;
    });
    const chunk = (type, data) => {
      const body = Buffer.concat([Buffer.from(type), data]);
      const out = Buffer.alloc(body.length + 8);
      out.writeUInt32BE(data.length, 0); body.copy(out, 4); out.writeUInt32BE(crc32(body), body.length + 4);
      return out;
    };
    const head = Buffer.alloc(13);
    head.writeUInt32BE(this.w, 0); head.writeUInt32BE(this.h, 4); head[8] = 8; head[9] = 6;
    writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
  }
}
