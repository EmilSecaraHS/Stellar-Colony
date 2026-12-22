// Desenează iconițele provizorii ale aplicației (până la grafica finală): steaua cu patru raze a Stellar Energy,
// în chihlimbar, pe spațiul închis al jocului. Rulare: `node scripts/make-icons.mjs` (scrie în assets/).
import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

const SPACE = [6, 7, 13];
const HULL = [29, 36, 64];
const AMBER = [255, 181, 71];
const AMBER_LIGHT = [255, 236, 190];

// ---------- PNG ----------

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (bytes) => {
  let c = 0xffffffff;
  for (const b of bytes) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
function chunk(type, data) {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, 'ascii');
  data.copy(out, 8);
  out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length);
  return out;
}
/** RGBA (Uint8Array, rânduri de sus în jos) → PNG. */
function png(width, height, rgba) {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8;
  header[9] = 6;
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (width * 4 + 1)] = 0;
    Buffer.from(rgba.buffer, y * width * 4, width * 4).copy(raw, y * (width * 4 + 1) + 1);
  }
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', header), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

// ---------- desenul ----------

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const clamp01 = (v) => Math.min(Math.max(v, 0), 1);

/** Cât din pixelul (x, y) acoperă steaua (astroidă cu brațele subțiri), cu 4×4 eșantioane. */
function starCover(px, py, cx, cy, r) {
  let hits = 0;
  for (let sy = 0; sy < 4; sy++) {
    for (let sx = 0; sx < 4; sx++) {
      const x = Math.abs(px + (sx + 0.5) / 4 - cx) / r;
      const y = Math.abs(py + (sy + 0.5) / 4 - cy) / r;
      if (x ** 0.62 + y ** 0.62 <= 1) hits++;
    }
  }
  return hits / 16;
}

/**
 * O imagine: `background` = fundal plin (iconița iOS) sau transparent; `star` = mărimea stelei față de latură;
 * `mono` = steaua albă (iconița monocromă de pe Android).
 */
function draw(size, { background, star, mono = false, halo = true }) {
  const rgba = new Uint8Array(size * size * 4);
  const c = size / 2;
  const r = (size * star) / 2;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      const d = Math.hypot(x + 0.5 - c, y + 0.5 - c);
      let color = [0, 0, 0];
      let a = 0;
      if (background) {
        color = mix(HULL, SPACE, clamp01(d / (size * 0.72)));
        a = 1;
      }
      if (halo && !mono) {
        // Lumina caldă din jurul stelei.
        const glow = 0.55 * Math.exp(-((d / (r * 0.9)) ** 2));
        color = mix(color, AMBER, glow * (background ? 1 : 0));
        if (!background) {
          const ga = glow * 0.6;
          color = a + ga > 0 ? mix(color, AMBER, ga / (a + ga)) : AMBER;
          a = a + ga * (1 - a);
        }
      }
      const cover = starCover(x, y, c, c, r);
      if (cover > 0) {
        const inner = mono ? [255, 255, 255] : mix(AMBER_LIGHT, AMBER, clamp01(d / (r * 0.55)));
        color = mix(color, inner, a > 0 ? cover : 1);
        a = cover + a * (1 - cover);
      }
      rgba[i] = Math.round(color[0]);
      rgba[i + 1] = Math.round(color[1]);
      rgba[i + 2] = Math.round(color[2]);
      rgba[i + 3] = Math.round(clamp01(a) * 255);
    }
  }
  return png(size, size, rgba);
}

const out = (name, data) => {
  writeFileSync(new URL(`../assets/${name}`, import.meta.url), data);
  console.log(`assets/${name}`);
};

out('icon.png', draw(1024, { background: true, star: 0.62 }));
out('android-icon-background.png', draw(1024, { background: true, star: 0, halo: false }));
out('android-icon-foreground.png', draw(1024, { background: false, star: 0.42 }));
out('android-icon-monochrome.png', draw(1024, { background: false, star: 0.42, mono: true, halo: false }));
out('splash-icon.png', draw(512, { background: false, star: 0.7 }));
out('favicon.png', draw(48, { background: true, star: 0.7, halo: false }));
