// Texturile scenei, calculate în JS (raster.ts): solul asteroidului, parcelele, halourile, cerul.
// Sunt aceleași desene ca în versiunea web (acolo pe canvas). Nu e nevoie de fișiere de imagine; prompturile
// pentru grafica finală sunt în docs/art/prompts-3d.md.
//
// Pe telefon, JS rulează pe Hermes, fără JIT: texturile mari (solul, parcelele, conturul luminos) sunt lucrări
// (jobs.ts) care se fac pe bucăți, câteva milisecunde pe cadru. Până sunt gata, scena folosește variante mici,
// calculate pe loc (`groundPreview`, `plotPreview`).
import { Platform } from 'react-native';
import { MirroredRepeatWrapping, RepeatWrapping, type Texture } from 'three';
import { COLONY, makeDecor, WORLD } from '../ui/mapLayout';
import { MAP_ORIGIN } from './asteroid';
import { finish, type Job } from './jobs';
import { clamp01, gradientLut, Linear, lutIndex, makeTexture, parseColor, perimeterAt, Radial, Raster, roundRectDistance, Solid, type Premul, type Stop } from './raster';
import { lookOf } from './sectors';

/** Cât acoperă textura solului în jurul mijlocului coloniei, în pixeli de hartă (în fiecare direcție). */
export const GROUND_SPAN_PX = 1600;

/** Rezoluția texturii solului: pe telefon 1024 (se calculează pe procesorul aplicației), pe web 2048. */
export const GROUND_TEXTURE_SIZE = Platform.OS === 'web' ? 2048 : 1024;

/** Straturile line ale solului (culoarea de bază, petele) se calculează la o rezoluție de atâtea ori mai mică. */
const SMOOTH_DOWNSCALE = 8;
/** Câte rânduri face o lucrare între două pauze (solul are rânduri lungi, deci face mai puține). */
const ROWS_PER_STEP = 24;
const GROUND_ROWS_PER_STEP = 8;

/** O textură care se desenează o singură dată și se refolosește. */
const once = <T,>(make: () => T) => {
  let value: T | undefined;
  return () => (value ??= make());
};

/** Numere pseudo-aleatoare repetabile, ca solul să arate la fel la fiecare pornire. */
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const stops = (...pairs: [number, string][]): Stop[] => pairs.map(([offset, color]) => ({ offset, color }));

// ---------- solul ----------

/**
 * Traseele crăpăturilor (sau ale filoanelor) din solul unui sector: linii frânte, ca șiruri x, y între 0 și 1 pe
 * textură. Ocolesc colonia, ca parcelele și conductele să rămână ușor de citit.
 */
function veinPaths(sector: number, count: number): number[][] {
  const rand = seeded(503 + sector);
  const span = 2 * GROUND_SPAN_PX;
  const margin = 70;
  const inColony = (x: number, y: number) => x > COLONY.x - margin && x < COLONY.x + COLONY.width + margin && y > COLONY.y - margin && y < COLONY.y + COLONY.height + margin;
  const paths: number[][] = [];
  const walk = (x: number, y: number, heading: number, steps: number, branches: boolean) => {
    const path: number[] = [];
    for (let i = 0; i < steps && !inColony(x, y); i++) {
      path.push((x - MAP_ORIGIN[0]) / span + 0.5, (y - MAP_ORIGIN[1]) / span + 0.5);
      heading += (rand() - 0.5) * 1.3;
      const step = 26 + rand() * 34;
      x += Math.cos(heading) * step;
      y += Math.sin(heading) * step;
      if (branches && rand() < 0.16) walk(x, y, heading + (rand() < 0.5 ? 1 : -1) * (0.7 + rand() * 0.5), 3 + Math.floor(rand() * 5), false);
    }
    if (path.length >= 6) paths.push(path);
  };
  for (let i = 0; i < count; i++) {
    const angle = rand() * Math.PI * 2;
    const distance = 260 + rand() * 1200;
    walk(MAP_ORIGIN[0] + Math.cos(angle) * distance, MAP_ORIGIN[1] + Math.sin(angle) * distance, rand() * Math.PI * 2, 9 + Math.floor(rand() * 10), true);
  }
  return paths;
}

/**
 * Culoarea de bază a solului și petele mari de praf, desenate la rezoluția `small` pentru o textură de `size`.
 * Întoarce și generatorul de numere, ca restul solului să continue același șir. Ca lucrare, cedează între pete.
 */
function* smoothGroundJob(sector: number, size: number, small: number): Job<{ smooth: Raster; rand: () => number; dust: string }> {
  const { light, dark, dust, stains, veins } = lookOf(sector).ground;
  const rand = seeded(41 + sector);
  const k = small / size;
  const smooth = new Raster(small, small);
  smooth.fillRect(0, 0, small, small, new Radial(small / 2, small / 2, small * 0.05, small / 2, small / 2, small * 0.7, stops([0, light], [1, dark])));
  for (let i = 0; i < 70; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = size * (0.03 + rand() * 0.09);
    const lightPatch = rand() < 0.5;
    const paint = new Radial(x * k, y * k, 0, x * k, y * k, r * k, lightPatch ? stops([0, `${dust}2e`], [1, `${dust}00`]) : stops([0, 'rgba(4,3,8,0.32)'], [1, 'rgba(4,3,8,0)']));
    smooth.fillRect((x - r) * k, (y - r) * k, 2 * r * k, 2 * r * k, paint);
    if (i % 10 === 9) yield;
  }
  // Ce e propriu sectorului (chiciura, rugina, lumina crăpăturilor), din alt șir de numere.
  const own = seeded(977 + sector);
  const blot = (x: number, y: number, r: number, color: string, alpha: string) =>
    smooth.fillRect((x - r) * k, (y - r) * k, 2 * r * k, 2 * r * k, new Radial(x * k, y * k, 0, x * k, y * k, r * k, stops([0, `${color}${alpha}`], [1, `${color}00`])));
  if (stains) {
    for (let i = 0; i < stains.count; i++) {
      // Fiecare pată e un grup de câteva cercuri, ca marginea ei să nu fie rotundă.
      const x = own() * size;
      const y = own() * size;
      const r = size * (0.012 + own() * 0.035);
      for (let part = 0; part < 4; part++) blot(x + (own() - 0.5) * 2.4 * r, y + (own() - 0.5) * 2.4 * r, r * (0.5 + own() * 0.8), stains.color, '3a');
      if (i % 10 === 9) yield;
    }
  }
  if (veins) {
    const paths = veinPaths(sector, veins.count);
    for (let i = 0; i < paths.length; i++) {
      const path = paths[i];
      for (let p = 0; p < path.length; p += 2) blot(path[p] * size, path[p + 1] * size, size * 0.013, veins.glow, '38');
      if (i % 8 === 7) yield;
    }
  }
  return { smooth, rand, dust };
}

/** Solul la rezoluție mică, fără granulație și cratere: se vede cât se calculează solul întreg. */
export function groundPreview(sector: number): Texture {
  return mirrored(finish(smoothGroundJob(sector, GROUND_TEXTURE_SIZE, 96)).smooth.toTexture());
}

/** Dincolo de margine, solul continuă în oglindă: camera se poate depărta până se vede tot asteroidul. */
function mirrored(map: Texture): Texture {
  map.wrapS = map.wrapT = MirroredRepeatWrapping;
  return map;
}

/**
 * Solul asteroidului: rocă rece, praf, cratere mici cu marginea luminată de soare și pietriș.
 * Acoperă harta plană în jurul coloniei; mai departe se repetă în oglindă (aceeași rocă).
 * Se desenează direct în octeții texturii (solul e opac).
 */
export function* groundJob(sector: number, size = GROUND_TEXTURE_SIZE): Job<Texture> {
  const scale = size / (2 * GROUND_SPAN_PX);
  const px = (x: number) => (x - MAP_ORIGIN[0] + GROUND_SPAN_PX) * scale;
  const py = (y: number) => (y - MAP_ORIGIN[1] + GROUND_SPAN_PX) * scale;
  const { smooth, rand, dust } = yield* smoothGroundJob(sector, size, Math.round(size / SMOOTH_DOWNSCALE));

  // Straturile line, mărite (biliniar), plus granulația rocii: zgomot fin, pixel cu pixel.
  const bytes = new Uint8Array(size * size * 4);
  const src = smooth.data;
  const sw = smooth.width;
  const ratio = sw / size;
  const max = sw - 1;
  let noise = 12345 + sector;
  for (let y0 = 0; y0 < size; y0 += GROUND_ROWS_PER_STEP) {
    const y1 = Math.min(y0 + GROUND_ROWS_PER_STEP, size);
    for (let y = y0; y < y1; y++) {
      let fy = (y + 0.5) * ratio - 0.5;
      fy = fy < 0 ? 0 : fy > max ? max : fy;
      const ya = fy | 0;
      const ty = fy - ya;
      const rowA = ya * sw;
      const rowB = (ya < max ? ya + 1 : max) * sw;
      let to = (size - 1 - y) * size * 4;
      for (let x = 0; x < size; x++, to += 4) {
        let fx = (x + 0.5) * ratio - 0.5;
        fx = fx < 0 ? 0 : fx > max ? max : fx;
        const xa = fx | 0;
        const tx = fx - xa;
        const xb = xa < max ? xa + 1 : max;
        const a = (rowA + xa) * 4;
        const b = (rowA + xb) * 4;
        const c = (rowB + xa) * 4;
        const e = (rowB + xb) * 4;
        noise = (Math.imul(noise, 1103515245) + 12345) & 0x7fffffff;
        const add = ((noise >> 16) & 0xff) * (26 / 255) - 13;
        for (let ch = 0; ch < 3; ch++) {
          const top = src[a + ch] + (src[b + ch] - src[a + ch]) * tx;
          const v = (top + (src[c + ch] + (src[e + ch] - src[c + ch]) * tx - top) * ty) * 255 + (ch === 2 ? add * 1.1 : add) + 0.5;
          bytes[to + ch] = v < 0 ? 0 : v > 255 ? 255 : v;
        }
        bytes[to + 3] = 255;
      }
    }
    yield;
  }

  // Craterele: din decorul hărții, plus altele în tot solul din jur.
  const raster = Raster.opaque(size, size, bytes);
  const { rim: rimColor, craterFill, veins } = lookOf(sector).ground;
  const rim = new Solid(rimColor);
  const shade = new Solid('rgba(0,0,0,0.35)');
  const bowlStops = craterFill
    ? stops([0, `${craterFill}c8`], [0.5, `${craterFill}78`], [0.8, 'rgba(14,12,20,0.5)'], [1, 'rgba(14,12,20,0)'])
    : stops([0, 'rgba(6,5,10,0.85)'], [0.75, 'rgba(14,12,20,0.55)'], [1, 'rgba(14,12,20,0)']);
  const crater = (x: number, y: number, r: number) => {
    raster.fillCircle(x, y, r, new Radial(x + r * 0.15, y + r * 0.15, r * 0.1, x, y, r, bowlStops));
    // Marginea dinspre soare e luminată.
    const lineWidth = Math.max(1, r * 0.12);
    raster.strokeArc(x, y, r * 0.92, Math.PI * 0.95, Math.PI * 1.75, lineWidth, rim);
    raster.strokeArc(x, y, r * 0.92, Math.PI * 1.95, Math.PI * 0.75, lineWidth, shade);
  };
  const { spots } = makeDecor();
  let count = 0;
  for (const spot of spots) {
    if (spot.pick < 0.62) crater(px(spot.x), py(spot.y), spot.r * scale * 1.3);
    if (++count % 20 === 0) yield;
  }
  for (let i = 0; i < 320; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const inside = x > px(0) && x < px(WORLD.width) && y > py(0) && y < py(WORLD.height);
    if (inside && rand() < 0.7) continue;
    crater(x, y, (4 + rand() ** 2 * 40) * (size / 2048));
    if (i % 20 === 0) yield;
  }

  // Crăpăturile aprinse sau filoanele de aur: linia, apoi miezul mai subțire și mai luminos.
  if (veins) {
    const line = new Solid(veins.line);
    const core = new Solid(veins.core);
    for (const path of veinPaths(sector, veins.count)) {
      const scaled = path.map((v) => v * size);
      raster.strokePolyline(scaled, Math.max(size / 460, 1.6), line);
      raster.strokePolyline(scaled, Math.max(size / 1300, 0.8), core);
      yield;
    }
  }

  // Pietriș mărunt.
  const gravel = new Solid(`${dust}55`);
  for (let i = 0; i < 9000; i++) {
    const r = 0.4 + rand() * 1.3;
    raster.fillCircle(rand() * size, rand() * size, r * (size / 2048), gravel);
    if (i % 1500 === 1499) yield;
  }
  return mirrored(makeTexture(bytes, size, size));
}

/** Solul întreg, dintr-o dată. */
export const groundTexture = (sector: number, size = GROUND_TEXTURE_SIZE): Texture => finish(groundJob(sector, size));

// ---------- parcelele ----------

/** Peste culoarea premultiplicată `acc`, o culoare premultiplicată `c` acoperită în proporția `cover`. */
function over(acc: Premul, c: Premul | Float32Array, cover: number, offset = 0) {
  const a = c[offset + 3] * cover;
  if (a <= 0) return;
  const keep = 1 - a;
  acc[0] = c[offset] * cover + acc[0] * keep;
  acc[1] = c[offset + 1] * cover + acc[1] * keep;
  acc[2] = c[offset + 2] * cover + acc[2] * keep;
  acc[3] = a + acc[3] * keep;
}

/**
 * Straturile comune ale parcelelor de o formă (`aspect` = înălțime / lățime), fără lumina clădirii: cât din
 * pixel acoperă placa, unde cade pixelul în lumina din mijloc și stratul de deasupra (luciul, muchia,
 * șanțul și marginea întreruptă), premultiplicat. Lumina fiecărei clădiri se pune apoi între ele (`plotJob`).
 */
interface PlotLayers {
  width: number;
  height: number;
  fill: Float32Array;
  pool: Uint16Array;
  top: Float32Array;
}

function* plotLayersJob(aspect: number, width: number): Job<PlotLayers> {
  const height = Math.round(width * aspect);
  const s = width / 256;
  const r = 26 * s;
  const cx = width / 2;
  const cy = height / 2;
  const hw = width / 2 - 4 * s;
  const hh = height / 2 - 4 * s;
  const innerHw = width / 2 - 10 * s;
  const innerHh = height / 2 - 10 * s;
  const dash = { x: width * 0.14, y: height * 0.14, w: width * 0.72, h: height * 0.72, r: r - 10 * s };
  const edge = parseColor('#3a4466');
  const groove = parseColor('#11151f');
  const dashColor = parseColor('rgba(255,255,255,0.14)');
  const sheen = gradientLut(stops([0, 'rgba(255,255,255,0.10)'], [0.5, 'rgba(255,255,255,0)']));
  const sheenK = 1 / (width * width + height * height);
  const poolK = 1 / (Math.min(width, height) * 0.62);
  const dashOn = 9 * s;
  const dashPeriod = 18 * s;
  const count = width * height;
  const layers: PlotLayers = { width, height, fill: new Float32Array(count), pool: new Uint16Array(count), top: new Float32Array(count * 4) };
  const acc: Premul = [0, 0, 0, 0];
  for (let y = 0; y < height; y++) {
    const fy = y + 0.5;
    for (let x = 0; x < width; x++) {
      const fx = x + 0.5;
      const i = y * width + x;
      acc[0] = acc[1] = acc[2] = acc[3] = 0;
      const d1 = roundRectDistance(fx, fy, cx, cy, hw, hh, r);
      if (d1 > 4 * s) continue;
      const fill = clamp01(0.5 - d1);
      layers.fill[i] = fill;
      if (fill > 0) {
        const dx = fx - cx;
        const dy = fy - cy;
        layers.pool[i] = lutIndex(Math.sqrt(dx * dx + dy * dy) * poolK);
        over(acc, sheen, fill, lutIndex((fx * width + fy * height) * sheenK));
      }
      // Muchia plăcii (6), șanțul din interior (2) și marginea întreruptă (2).
      over(acc, edge, clamp01(3 * s - (d1 < 0 ? -d1 : d1) + 0.5));
      if (d1 > -8 * s) {
        const d2 = roundRectDistance(fx, fy, cx, cy, innerHw, innerHh, r - 6 * s);
        over(acc, groove, clamp01(s - (d2 < 0 ? -d2 : d2) + 0.5));
      }
      const d3 = roundRectDistance(fx, fy, dash.x + dash.w / 2, dash.y + dash.h / 2, dash.w / 2, dash.h / 2, dash.r);
      const c3 = clamp01(s - (d3 < 0 ? -d3 : d3) + 0.5);
      if (c3 > 0 && perimeterAt(fx, fy, dash.x, dash.y, dash.w, dash.h, dash.r) % dashPeriod < dashOn) over(acc, dashColor, c3);
      layers.top.set(acc, i * 4);
    }
    if (y % ROWS_PER_STEP === ROWS_PER_STEP - 1) yield;
  }
  return layers;
}

/** Straturile comune, câte unul pe formă și mărime, calculate o singură dată (prima parcelă de forma lor le face). */
const plotLayers = new Map<string, PlotLayers>();

function* sharedPlotLayers(aspect: number, width: number): Job<PlotLayers> {
  const key = `${aspect}|${width}`;
  let layers = plotLayers.get(key);
  if (!layers) {
    layers = yield* plotLayersJob(aspect, width);
    plotLayers.set(key, layers);
  }
  return layers;
}

/**
 * Parcela unei clădiri: placă de metal cu muchie, o margine întreruptă în interior și lumina clădirii în mijloc.
 * `aspect` = înălțime / lățime (1 pentru pătrat); `light` = null desenează placa fără lumină (varianta mică).
 */
export function* plotJob(light: string | null, aspect: number, width = 256): Job<Texture> {
  const { height, fill, pool, top } = yield* sharedPlotLayers(aspect, width);
  const base = parseColor('#20263b');
  const lut = light ? gradientLut(stops([0, `${light}88`], [1, `${light}00`])) : null;
  const bytes = new Uint8Array(width * height * 4);
  const acc: Premul = [0, 0, 0, 0];
  for (let y = 0; y < height; y++) {
    let to = (height - 1 - y) * width * 4;
    for (let x = 0; x < width; x++, to += 4) {
      const i = y * width + x;
      const f = fill[i];
      acc[0] = acc[1] = acc[2] = acc[3] = 0;
      if (f > 0) {
        over(acc, base, f);
        if (lut) over(acc, lut, f, pool[i]);
      }
      // Stratul de deasupra (luciul și marginile), peste placă și lumină.
      const t = i * 4;
      const ta = top[t + 3];
      const keep = 1 - ta;
      const r = top[t] + acc[0] * keep;
      const g = top[t + 1] + acc[1] * keep;
      const b = top[t + 2] + acc[2] * keep;
      const a = ta + acc[3] * keep;
      if (a > 0) {
        const k = 255 / a;
        bytes[to] = Math.min(r * k + 0.5, 255);
        bytes[to + 1] = Math.min(g * k + 0.5, 255);
        bytes[to + 2] = Math.min(b * k + 0.5, 255);
        bytes[to + 3] = a * 255 + 0.5;
      }
    }
    if (y % (ROWS_PER_STEP * 2) === ROWS_PER_STEP * 2 - 1) yield;
  }
  return makeTexture(bytes, width, height);
}

export const plotTexture = (light: string, aspect: number): Texture => finish(plotJob(light, aspect));

const plotPreviews = new Map<number, Texture>();

/** Placa fără lumină, mică (64 de pixeli), câte una pe formă: până se calculează parcela întreagă. */
export function plotPreview(aspect: number): Texture {
  let texture = plotPreviews.get(aspect);
  if (!texture) {
    texture = finish(plotJob(null, aspect, 64));
    plotPreviews.set(aspect, texture);
  }
  return texture;
}

/** Conturul luminos al unei parcele (alb, se colorează din material): pentru glow și selecție. */
export function* outlineJob(aspect: number): Job<Texture> {
  const width = 256;
  const height = Math.round(256 * aspect);
  const raster = new Raster(width, height);
  for (let y0 = 0; y0 < height; y0 += ROWS_PER_STEP) {
    raster.glowRoundRectRows(22, 22, width - 44, height - 44, 30, 7, 18, '#ffffff', 2, y0, Math.min(y0 + ROWS_PER_STEP, height));
    yield;
  }
  return raster.toTexture();
}

export const outlineTexture = (aspect: number): Texture => finish(outlineJob(aspect));

// ---------- luminile ----------

/** Un disc moale, alb în mijloc și transparent la margine: umbre, halouri, lumini. */
export const softDisc = once((): Texture => {
  const raster = new Raster(128, 128);
  raster.fillRect(0, 0, 128, 128, new Radial(64, 64, 0, 64, 64, 64, stops([0, 'rgba(255,255,255,1)'], [0.45, 'rgba(255,255,255,0.55)'], [1, 'rgba(255,255,255,0)'])));
  return raster.toTexture(false);
});

/** Un inel subțire și moale, pentru unda de șoc și inelele de pe sol. */
export const ringTexture = once((): Texture => {
  const raster = new Raster(256, 256);
  raster.fillCircle(128, 128, 128, new Radial(128, 128, 60, 128, 128, 128, stops([0, 'rgba(255,255,255,0)'], [0.72, 'rgba(255,255,255,0)'], [0.86, 'rgba(255,255,255,1)'], [1, 'rgba(255,255,255,0)'])));
  return raster.toTexture(false);
});

/** O rază verticală de lumină: plină jos, stinsă sus. */
export const beamTexture = once((): Texture => {
  const raster = new Raster(16, 128);
  raster.fillRect(0, 0, 16, 128, new Linear(0, 128, 0, 0, stops([0, 'rgba(255,255,255,0.9)'], [1, 'rgba(255,255,255,0)'])));
  return raster.toTexture(false);
});

/** Vinele încinse ale meteoriților (harta de emisie): crăpături portocalii pe negru. */
export const veinTexture = once((): Texture => {
  const raster = new Raster(256, 256);
  raster.fillRect(0, 0, 256, 256, new Solid('#000000'));
  const rand = seeded(7);
  const glow = new Solid('rgba(255,140,50,0.55)');
  const hot = new Solid('#ffd08a');
  for (let i = 0; i < 14; i++) {
    let x = rand() * 256;
    let y = rand() * 256;
    const points = [x, y];
    for (let j = 0; j < 5; j++) {
      x += (rand() - 0.5) * 70;
      y += (rand() - 0.5) * 70;
      points.push(x, y);
    }
    raster.strokePolyline(points, 9, glow);
    raster.strokePolyline(points, 3, hot);
  }
  const map = raster.toTexture();
  map.wrapS = map.wrapT = RepeatWrapping;
  return map;
});

/** Vârtejul din mijlocul portalului. */
export const swirlTexture = once((): Texture => {
  const size = 256;
  const c = size / 2;
  const raster = new Raster(size, size);
  raster.fillCircle(c, c, c, new Radial(c, c, 0, c, c, c, stops([0, '#ffffff'], [0.2, '#c8f6ff'], [0.55, '#6d7dff'], [0.85, '#2b1a66'], [1, 'rgba(43,26,102,0)'])));
  const arm = new Solid('rgba(235,252,255,0.55)');
  for (let a = 0; a < 4; a++) {
    const points: number[] = [];
    for (let t = 0; t <= 1; t += 0.02) {
      const angle = a * (Math.PI / 2) + t * Math.PI * 2.2;
      const r = t * c * 0.95;
      points.push(c + Math.cos(angle) * r, c + Math.sin(angle) * r);
    }
    raster.strokePolyline(points, 7, arm);
  }
  return raster.toTexture();
});

// ---------- cerul ----------
