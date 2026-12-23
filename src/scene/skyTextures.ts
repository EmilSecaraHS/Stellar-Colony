// Texturile cerului: norii nebuloasei, planetele, inelele, galaxia. Toate sunt lucrări (jobs.ts), pe bucăți,
// fiindcă folosesc zgomot calculat pixel cu pixel, iar pe telefon JS rulează fără JIT.
import { Platform } from 'react-native';
import type { Texture } from 'three';
import type { Job } from './jobs';
import { makeTexture, parseColor } from './raster';
import type { BodyLook, SectorLook } from './sectors';

const WEB = Platform.OS === 'web';
/** Lățimea texturii unei planete (înălțimea e jumătate); lunile mici au una de patru ori mai mică. */
const PLANET_WIDTH = WEB ? 512 : 320;
const CLOUD_SIZE = WEB ? 256 : 160;
const GALAXY_SIZE = WEB ? 320 : 192;
const ROWS_PER_STEP = 2;

// ---------- zgomotul ----------

/** Valori pseudo-aleatoare între 0 și 1, mereu aceleași, și o permutare pentru coordonate. */
const VALUES = new Float32Array(256);
const PERM = new Uint8Array(512);
{
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  for (let i = 0; i < 256; i++) {
    VALUES[i] = rand();
    PERM[i] = i;
  }
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const kept = PERM[i];
    PERM[i] = PERM[j];
    PERM[j] = kept;
  }
  for (let i = 0; i < 256; i++) PERM[i + 256] = PERM[i];
}

/** Zgomot neted în 3D, între 0 și 1. Pe o sferă nu are cusătură și nu se strânge la poli. */
export function noise3(x: number, y: number, z: number): number {
  const fx = Math.floor(x);
  const fy = Math.floor(y);
  const fz = Math.floor(z);
  let tx = x - fx;
  let ty = y - fy;
  let tz = z - fz;
  tx = tx * tx * (3 - 2 * tx);
  ty = ty * ty * (3 - 2 * ty);
  tz = tz * tz * (3 - 2 * tz);
  const ix = fx & 255;
  const iy = fy & 255;
  const iz = fz & 255;
  const a = PERM[ix] + iy;
  const b = PERM[(ix + 1) & 255] + iy;
  const aa = PERM[a & 255] + iz;
  const ab = PERM[(a + 1) & 255] + iz;
  const ba = PERM[b & 255] + iz;
  const bb = PERM[(b + 1) & 255] + iz;
  const near0 = VALUES[PERM[aa & 255]] * (1 - tx) + VALUES[PERM[ba & 255]] * tx;
  const near1 = VALUES[PERM[ab & 255]] * (1 - tx) + VALUES[PERM[bb & 255]] * tx;
  const far0 = VALUES[PERM[(aa + 1) & 255]] * (1 - tx) + VALUES[PERM[(ba + 1) & 255]] * tx;
  const far1 = VALUES[PERM[(ab + 1) & 255]] * (1 - tx) + VALUES[PERM[(bb + 1) & 255]] * tx;
  const near = near0 * (1 - ty) + near1 * ty;
  const far = far0 * (1 - ty) + far1 * ty;
  return near * (1 - tz) + far * tz;
}

/** Mai multe straturi de zgomot, din ce în ce mai fine, adunate și readuse între 0 și 1. */
function fbm(x: number, y: number, z: number, octaves: number): number {
  let sum = 0;
  let weight = 0.5;
  let total = 0;
  for (let i = 0; i < octaves; i++) {
    sum += noise3(x, y, z) * weight;
    total += weight;
    weight *= 0.5;
    x = x * 2.03 + 17.1;
    y = y * 2.03 + 5.7;
    z = z * 2.03 + 11.3;
  }
  return sum / total;
}

const smooth = (from: number, to: number, v: number) => {
  const t = v <= from ? 0 : v >= to ? 1 : (v - from) / (to - from);
  return t * t * (3 - 2 * t);
};

/** O scară de culori cu 256 de trepte (RGB, 0–255), din culori așezate la distanțe egale. */
function ramp(colors: readonly string[]): Float32Array {
  const parsed = colors.map(parseColor);
  const lut = new Float32Array(256 * 3);
  for (let i = 0; i < 256; i++) {
    const at = (i / 255) * (parsed.length - 1);
    const from = Math.min(Math.floor(at), parsed.length - 2);
    const t = at - from;
    for (let ch = 0; ch < 3; ch++) lut[i * 3 + ch] = (parsed[from][ch] * (1 - t) + parsed[from + 1][ch] * t) * 255;
  }
  return lut;
}

// ---------- planetele ----------

/** Suprafața unei planete sau a unei luni, înfășurată pe sferă. */
export function* bodyJob(look: BodyLook, seed: number): Job<Texture> {
  const width = look.radius < 12 ? PLANET_WIDTH / 4 : PLANET_WIDTH;
  const height = width / 2;
  const bytes = new Uint8Array(width * height * 4);
  const lut = ramp(look.colors);
  const caps = look.caps ? parseColor(look.caps) : null;
  const storm = look.storm ? parseColor(look.storm) : null;
  const swirl = look.swirl ?? 0;
  const color = [0, 0, 0];
  const mix = (to: readonly number[], t: number) => {
    for (let ch = 0; ch < 3; ch++) color[ch] += (to[ch] * 255 - color[ch]) * t;
  };
  for (let row = 0; row < height; row++) {
    const lat = ((row + 0.5) / height - 0.5) * Math.PI;
    const y = Math.sin(lat);
    const ring = Math.cos(lat);
    for (let col = 0; col < width; col++) {
      const lon = ((col + 0.5) / width) * Math.PI * 2;
      const x = Math.cos(lon) * ring;
      const z = Math.sin(lon) * ring;
      let shade: number;
      let light = 1;
      if (look.kind === 'gas') {
        // Benzile urmează latitudinea, iar zgomotul le îndoaie; un al doilea strat, întins pe orizontală, le dă fire fine.
        const bend = fbm(x * 2.4 + seed, y * 5, z * 2.4, 3) - 0.5;
        const threads = fbm(x * 3 + bend * 3, y * 26 + seed, z * 3 + bend * 3, 2) - 0.5;
        shade = lat / Math.PI + 0.5 + bend * swirl * 2 + threads * 0.09;
        light = 0.94 + threads * 0.3;
      } else if (look.kind === 'lava') {
        // Crăpăturile: locurile unde zgomotul trece prin mijloc, mai late unde crusta e subțire.
        const crust = fbm(x * 2.6 + seed, y * 2.6, z * 2.6, 4);
        const crack = 1 - Math.abs(crust * 2 - 1);
        const thin = noise3(x * 1.7, y * 1.7 + seed, z * 1.7);
        shade = 0.45 * crust + smooth(0.965 - thin * 0.1, 1, crack) * 0.75;
      } else {
        shade = 0.15 + 0.75 * fbm(x * 3 + seed, y * 3, z * 3, 3);
        const pit = noise3(x * 6, y * 6 + seed, z * 6);
        if (pit > 0.66) shade -= smooth(0.66, 0.8, pit) * 0.4;
      }
      const at = (shade <= 0 ? 0 : shade >= 1 ? 255 : (shade * 255) | 0) * 3;
      color[0] = lut[at] * light;
      color[1] = lut[at + 1] * light;
      color[2] = lut[at + 2] * light;
      if (caps) mix(caps, smooth(0.78, 0.94, Math.abs(y) + (noise3(x * 4, y * 4, z * 4) - 0.5) * 0.16) * 0.9);
      if (storm) {
        // Pata: un oval puțin sub ecuator, cu un inel deschis în jur.
        let dx = lon - 2.2;
        if (dx > Math.PI) dx -= Math.PI * 2;
        const dy = lat + 0.34;
        const d = Math.sqrt((dx * dx) / 0.14 + (dy * dy) / 0.026) + (noise3(x * 9, y * 9, z * 9) - 0.5) * 0.3;
        if (d < 1.5) {
          mix([1, 0.9, 0.76], (1 - smooth(0.95, 1.5, d)) * 0.6);
          mix(storm, 1 - smooth(0.7, 1.05, d));
        }
      }
      const to = (row * width + col) * 4;
      for (let ch = 0; ch < 3; ch++) bytes[to + ch] = Math.min(color[ch], 255);
      bytes[to + 3] = 255;
    }
    if (row % ROWS_PER_STEP === ROWS_PER_STEP - 1) yield;
  }
  return makeTexture(bytes, width, height);
}

/** O textură dintr-un singur pixel: planeta are culoarea ei și înainte să-i fie gata suprafața. */
export function flatTexture(css: string): Texture {
  const [r, g, b] = parseColor(css);
  return makeTexture(new Uint8Array([r * 255, g * 255, b * 255, 255]), 1, 1);
}

/** Benzile unui inel, de la marginea dinăuntru (stânga) la cea din afară. */
export function ringBands(look: NonNullable<BodyLook['ring']>, seed: number): Texture {
  const width = 256;
  const bytes = new Uint8Array(width * 4);
  const [bright, dim] = look.colors.map(parseColor);
  for (let i = 0; i < width; i++) {
    const t = (i + 0.5) / width;
    const band = noise3(t * 9, seed, 0.5) * 0.65 + noise3(t * 38, seed, 3.5) * 0.35;
    const gap = Math.abs(t - 0.64) < 0.03 ? 0.08 : 1;
    const edge = smooth(0, 0.05, t) * (1 - smooth(0.94, 1, t));
    for (let ch = 0; ch < 3; ch++) bytes[i * 4 + ch] = (dim[ch] + (bright[ch] - dim[ch]) * band) * 255;
    bytes[i * 4 + 3] = 255 * edge * gap * (0.35 + 0.65 * smooth(0.25, 0.6, band));
  }
  return makeTexture(bytes, width, 1);
}

/** Lumina din jurul unei planete: tare la marginea discului (`HALO_LIMB` din rază), stinsă spre exterior. */
export const HALO_LIMB = 0.68;
export function haloTexture(): Texture {
  const size = 128;
  const bytes = new Uint8Array(size * size * 4).fill(255);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (x + 0.5) / size - 0.5;
      const dy = (y + 0.5) / size - 0.5;
      const r = Math.sqrt(dx * dx + dy * dy) * 2;
      const out = Math.max(1 - (r - HALO_LIMB) / (1 - HALO_LIMB), 0);
      bytes[(y * size + x) * 4 + 3] = r < HALO_LIMB ? 255 * smooth(0.5, HALO_LIMB, r) : 255 * out * out;
    }
  }
  return makeTexture(bytes, size, size, false);
}

// ---------- nebuloasa și galaxia ----------

/** Un nor alb pe transparent, pe care fiecare sector îl colorează: ceață (`soft`) sau fuioare (`wisps`). */
export function* cloudJob(shape: 'soft' | 'wisps'): Job<Texture> {
  const size = CLOUD_SIZE;
  const bytes = new Uint8Array(size * size * 4).fill(255);
  const seed = shape === 'soft' ? 3.1 : 40.7;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (x + 0.5) / size - 0.5;
      const v = (y + 0.5) / size - 0.5;
      const bend = noise3(u * 3 + seed, v * 3, 9.2) - 0.5;
      // Marginea norului e neregulată: raza se îndoaie și ea.
      const r = Math.sqrt(u * u + v * v * 1.5) * 2 + bend * 0.5;
      const fade = 1 - smooth(0.12, 0.92, r);
      let density = 0;
      if (fade > 0) {
        const body = fbm(u * 4 + bend * 1.4 + seed, v * 4 - bend * 1.4, seed, 4);
        if (shape === 'soft') density = smooth(0.25, 0.8, body);
        else {
          const ridge = 1 - Math.abs(body * 2 - 1);
          density = 0.3 * smooth(0.35, 0.75, body) + 0.85 * smooth(0.62, 1, ridge) ** 2;
        }
      }
      bytes[(y * size + x) * 4 + 3] = 255 * Math.min(density * fade, 1);
    }
    if (y % ROWS_PER_STEP === ROWS_PER_STEP - 1) yield;
  }
  return makeTexture(bytes, size, size, false);
}

/** Galaxia văzută de la marginea ei: un miez luminos și două brațe în spirală. */
export function* galaxyJob(look: NonNullable<SectorLook['galaxy']>): Job<Texture> {
  const size = GALAXY_SIZE;
  const bytes = new Uint8Array(size * size * 4);
  const core = parseColor(look.core);
  const arms = parseColor(look.arms);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = ((x + 0.5) / size - 0.5) * 2;
      const v = ((y + 0.5) / size - 0.5) * 2;
      const r = Math.sqrt(u * u + v * v);
      const to = (y * size + x) * 4;
      if (r >= 1) continue;
      const wave = Math.cos(2 * Math.atan2(v, u) - 7.5 * Math.log(r + 0.06));
      const dust = fbm(u * 7 + 3, v * 7, 5.5, 3);
      const arm = smooth(-0.35, 1, wave) * Math.exp(-r * 1.7) * (0.45 + dust);
      const center = Math.exp(-r * 9);
      const light = (arm * 0.95 + center * 1.3 + Math.exp(-r * 3.4) * 0.3) * (1 - smooth(0.72, 1, r));
      const warm = Math.min(center * 1.6 + 0.12, 1);
      for (let ch = 0; ch < 3; ch++) bytes[to + ch] = (arms[ch] + (core[ch] - arms[ch]) * warm) * 255;
      bytes[to + 3] = 255 * Math.min(light, 1);
    }
    if (y % ROWS_PER_STEP === ROWS_PER_STEP - 1) yield;
  }
  return makeTexture(bytes, size, size);
}
