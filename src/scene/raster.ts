// Un desenator 2D mic, în JS, pentru texturile scenei: în React Native nu există <canvas>, așa că texturile
// din versiunea web (desenate pe canvas) se calculează aici, pixel cu pixel, și ajung în Three.js ca DataTexture.
// Știe exact ce folosesc texturile: dreptunghiuri, cercuri, dreptunghiuri rotunjite (pline, conturate, punctate),
// arce, linii frânte, gradiente liniare și radiale, compunerea obișnuită și cea aditivă („lighter”), plus o
// strălucire moale (shadowBlur). Buclele sunt scrise simplu, fără alocări și fără Math.hypot, ca să meargă
// repede și pe Hermes (care nu are JIT). Trecerile mari pe toată imaginea lucrează pe intervale de rânduri,
// ca să se poată împărți pe mai multe cadre (vezi jobs.ts).
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RGBAFormat, SRGBColorSpace, UnsignedByteType } from 'three';

/** Culoare cu alfa premultiplicat, 0..1. */
export type Premul = [number, number, number, number];

/** Citește o culoare CSS: #rgb, #rrggbb, #rrggbbaa, rgb(...) sau rgba(...). Întoarce culoarea premultiplicată. */
export function parseColor(css: string): Premul {
  const value = css.trim();
  let r = 0;
  let g = 0;
  let b = 0;
  let a = 1;
  if (value.startsWith('#')) {
    const hex = value.slice(1);
    const full = hex.length === 3 || hex.length === 4 ? hex.split('').map((c) => c + c).join('') : hex;
    r = parseInt(full.slice(0, 2), 16) / 255;
    g = parseInt(full.slice(2, 4), 16) / 255;
    b = parseInt(full.slice(4, 6), 16) / 255;
    if (full.length >= 8) a = parseInt(full.slice(6, 8), 16) / 255;
  } else {
    const parts = value
      .slice(value.indexOf('(') + 1, value.lastIndexOf(')'))
      .split(/[\s,/]+/)
      .filter(Boolean)
      .map(Number);
    r = parts[0] / 255;
    g = parts[1] / 255;
    b = parts[2] / 255;
    if (parts.length > 3) a = parts[3];
  }
  return [r * a, g * a, b * a, a];
}

export interface Stop {
  offset: number;
  color: string;
}

/**
 * Ce culoare are un pixel: o culoare plină (`solid`, citită o singură dată de desenator) sau un gradient,
 * care scrie culoarea premultiplicată în `out`.
 */
export interface Paint {
  readonly solid: Premul | null;
  at(x: number, y: number, out: Float32Array): void;
}

export class Solid implements Paint {
  readonly solid: Premul;
  constructor(color: string) {
    this.solid = parseColor(color);
  }
  at(_x: number, _y: number, out: Float32Array) {
    out[0] = this.solid[0];
    out[1] = this.solid[1];
    out[2] = this.solid[2];
    out[3] = this.solid[3];
  }
}

/** Culorile gradientului, precalculate pe 256 de trepte (interpolate premultiplicat, ca pe canvas). */
const LUT_SIZE = 256;
const LUT_MAX = LUT_SIZE - 1;
export function gradientLut(stops: readonly Stop[]): Float32Array {
  const parsed = stops.map((stop) => ({ offset: stop.offset, c: parseColor(stop.color) }));
  const lut = new Float32Array(LUT_SIZE * 4);
  for (let i = 0; i < LUT_SIZE; i++) {
    const t = i / LUT_MAX;
    let k = 0;
    while (k < parsed.length - 1 && parsed[k + 1].offset < t) k++;
    const a = parsed[k];
    const b = parsed[Math.min(k + 1, parsed.length - 1)];
    const span = b.offset - a.offset;
    const f = t <= a.offset ? 0 : t >= b.offset ? 1 : span > 0 ? (t - a.offset) / span : 1;
    for (let j = 0; j < 4; j++) lut[i * 4 + j] = a.c[j] + (b.c[j] - a.c[j]) * f;
  }
  return lut;
}

/** Indicele în tabelul gradientului pentru t (0..1, capetele se repetă). */
export const lutIndex = (t: number) => (t <= 0 ? 0 : t >= 1 ? LUT_MAX * 4 : ((t * LUT_MAX + 0.5) | 0) * 4);

function lookup(lut: Float32Array, t: number, out: Float32Array) {
  const i = lutIndex(t);
  out[0] = lut[i];
  out[1] = lut[i + 1];
  out[2] = lut[i + 2];
  out[3] = lut[i + 3];
}

/** Gradient liniar între două puncte; dincolo de capete, culoarea capătului. */
export class Linear implements Paint {
  readonly solid = null;
  private readonly lut: Float32Array;
  private readonly kx: number;
  private readonly ky: number;
  private readonly k0: number;
  constructor(x0: number, y0: number, x1: number, y1: number, stops: readonly Stop[]) {
    this.lut = gradientLut(stops);
    const dx = x1 - x0;
    const dy = y1 - y0;
    const len2 = dx * dx + dy * dy || 1;
    this.kx = dx / len2;
    this.ky = dy / len2;
    this.k0 = -(x0 * dx + y0 * dy) / len2;
  }
  at(x: number, y: number, out: Float32Array) {
    lookup(this.lut, x * this.kx + y * this.ky + this.k0, out);
  }
}

/**
 * Gradient radial între două cercuri (ca `createRadialGradient` pe canvas). Când cercurile au același centru,
 * t = (distanța − r0) / (r1 − r0); altfel se rezolvă ecuația conului dintre ele.
 */
export class Radial implements Paint {
  readonly solid = null;
  private readonly lut: Float32Array;
  private readonly concentric: boolean;
  private readonly inv: number;
  constructor(
    private readonly x0: number,
    private readonly y0: number,
    private readonly r0: number,
    private readonly x1: number,
    private readonly y1: number,
    private readonly r1: number,
    stops: readonly Stop[],
  ) {
    this.lut = gradientLut(stops);
    this.concentric = Math.abs(x0 - x1) < 1e-9 && Math.abs(y0 - y1) < 1e-9;
    this.inv = 1 / (r1 - r0 || 1);
  }
  at(x: number, y: number, out: Float32Array) {
    const px = x - this.x0;
    const py = y - this.y0;
    if (this.concentric) {
      lookup(this.lut, (Math.sqrt(px * px + py * py) - this.r0) * this.inv, out);
      return;
    }
    const cdx = this.x1 - this.x0;
    const cdy = this.y1 - this.y0;
    const dr = this.r1 - this.r0;
    const a = cdx * cdx + cdy * cdy - dr * dr;
    const b = px * cdx + py * cdy + this.r0 * dr;
    const c = px * px + py * py - this.r0 * this.r0;
    let w: number;
    if (Math.abs(a) < 1e-9) w = c / (2 * b);
    else {
      const disc = b * b - a * c;
      if (disc < 0) {
        out[0] = out[1] = out[2] = out[3] = 0;
        return;
      }
      const s = Math.sqrt(disc);
      w = (b + s) / a;
      if (this.r0 + w * dr < 0) w = (b - s) / a;
    }
    lookup(this.lut, w, out);
  }
}

export type Composite = 'source-over' | 'lighter';

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

/** Distanța cu semn până la marginea unui dreptunghi rotunjit (negativă înăuntru). */
export function roundRectDistance(px: number, py: number, cx: number, cy: number, hw: number, hh: number, r: number) {
  const dx = px - cx;
  const dy = py - cy;
  const qx = (dx < 0 ? -dx : dx) - hw + r;
  const qy = (dy < 0 ? -dy : dy) - hh + r;
  const ox = qx > 0 ? qx : 0;
  const oy = qy > 0 ? qy : 0;
  const inner = qx > qy ? qx : qy;
  return Math.sqrt(ox * ox + oy * oy) + (inner < 0 ? inner : 0) - r;
}

/**
 * Cât s-a mers pe conturul unui dreptunghi rotunjit până în dreptul punctului, în sensul în care canvas
 * desenează `roundRect`: de la (x + r, y) spre dreapta, apoi în sensul acelor de ceasornic. Pentru liniile punctate.
 */
export function perimeterAt(px: number, py: number, x: number, y: number, w: number, h: number, r: number) {
  const qx = px - x;
  const qy = py - y;
  const top = w - 2 * r;
  const side = h - 2 * r;
  const corner = (Math.PI / 2) * r;
  const s1 = top;
  const s2 = s1 + corner;
  const s3 = s2 + side;
  const s4 = s3 + corner;
  const s5 = s4 + top;
  const s6 = s5 + corner;
  const s7 = s6 + side;
  if (qx >= r && qx <= w - r) return qy < h / 2 ? qx - r : s4 + (w - r - qx);
  if (qy >= r && qy <= h - r) return qx > w / 2 ? s2 + (qy - r) : s6 + (h - r - qy);
  const cx = qx < w / 2 ? r : w - r;
  const cy = qy < h / 2 ? r : h - r;
  const angle = Math.atan2(qy - cy, qx - cx);
  if (cx > w / 2 && cy < h / 2) return s1 + (angle + Math.PI / 2) * r;
  if (cx > w / 2) return s3 + angle * r;
  if (cy > h / 2) return s5 + (angle - Math.PI / 2) * r;
  return s7 + (angle + Math.PI) * r;
}

/** Aproximarea funcției erf (Abramowitz–Stegun), pentru strălucirea moale. */
function erf(x: number) {
  const sign = x < 0 ? -1 : 1;
  const t = 1 / (1 + 0.3275911 * (x < 0 ? -x : x));
  const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
  return sign * y;
}

/**
 * O imagine RGBA în memorie, cu alfa premultiplicat, pe care se desenează ca pe un canvas (y crește în jos).
 * Varianta `Raster.opaque` desenează direct în octeții texturii (rândurile deja întoarse), pentru imaginile
 * opace mari (solul): fără o a doua copie în virgulă mobilă și fără conversia de la final.
 */
export class Raster {
  readonly data: Float32Array;
  /** Doar în varianta opacă: octeții texturii, cu rândul 0 jos. */
  readonly bytes: Uint8Array | null;
  private readonly color = new Float32Array(4);
  private coverage: Float32Array | null = null;

  constructor(
    readonly width: number,
    readonly height: number,
    bytes: Uint8Array | null = null,
  ) {
    this.bytes = bytes;
    this.data = new Float32Array(bytes ? 0 : width * height * 4);
  }

  /** O imagine opacă, desenată direct în `bytes` (RGBA, rândul 0 jos), care trebuie să fie deja plină. */
  static opaque(width: number, height: number, bytes: Uint8Array) {
    return new Raster(width, height, bytes);
  }

  /** Pregătește culoarea unei vopsele pline (o dată pe formă); întoarce true dacă vopseaua e un gradient. */
  private begin(paint: Paint): boolean {
    const solid = paint.solid;
    if (!solid) return true;
    this.color[0] = solid[0];
    this.color[1] = solid[1];
    this.color[2] = solid[2];
    this.color[3] = solid[3];
    return false;
  }

  /** Amestecă în pixelul `i` culoarea din `this.color`, acoperită în proporția `cover`. */
  private put(i: number, cover: number, op: Composite) {
    const c = this.color;
    const a = c[3] * cover;
    const bytes = this.bytes;
    if (bytes) {
      // Imagine opacă: culoarea se amestecă direct în octeți, pe rândul întors.
      if (a <= 0) return;
      const pixel = i >> 2;
      const y = (pixel / this.width) | 0;
      const j = ((this.height - 1 - y) * this.width + pixel - y * this.width) * 4;
      const keep = 1 - a;
      const k = cover * 255;
      bytes[j] = c[0] * k + bytes[j] * keep + 0.5;
      bytes[j + 1] = c[1] * k + bytes[j + 1] * keep + 0.5;
      bytes[j + 2] = c[2] * k + bytes[j + 2] * keep + 0.5;
      return;
    }
    const d = this.data;
    if (op === 'lighter') {
      const r = d[i] + c[0] * cover;
      const g = d[i + 1] + c[1] * cover;
      const b = d[i + 2] + c[2] * cover;
      const s = d[i + 3] + a;
      d[i] = r > 1 ? 1 : r;
      d[i + 1] = g > 1 ? 1 : g;
      d[i + 2] = b > 1 ? 1 : b;
      d[i + 3] = s > 1 ? 1 : s;
      return;
    }
    if (a <= 0) return;
    const keep = 1 - a;
    d[i] = c[0] * cover + d[i] * keep;
    d[i + 1] = c[1] * cover + d[i + 1] * keep;
    d[i + 2] = c[2] * cover + d[i + 2] * keep;
    d[i + 3] = a + d[i + 3] * keep;
  }

  /** Un dreptunghi plin; marginile fracționare se acoperă parțial. */
  fillRect(x: number, y: number, w: number, h: number, paint: Paint, op: Composite = 'source-over') {
    const gradient = this.begin(paint);
    const left = Math.max(0, Math.floor(x));
    const top = Math.max(0, Math.floor(y));
    const right = Math.min(this.width, Math.ceil(x + w));
    const bottom = Math.min(this.height, Math.ceil(y + h));
    for (let py = top; py < bottom; py++) {
      const cy = clamp01(Math.min(py + 1, y + h) - Math.max(py, y));
      for (let px = left; px < right; px++) {
        const cx = px === left || px === right - 1 ? clamp01(Math.min(px + 1, x + w) - Math.max(px, x)) : 1;
        const cover = cy * cx;
        if (cover <= 0) continue;
        if (gradient) paint.at(px + 0.5, py + 0.5, this.color);
        this.put((py * this.width + px) * 4, cover, op);
      }
    }
  }

  /** Un cerc plin. Cercurile mai mici de un pixel se desenează ca un singur pixel, pe măsura ariei lor. */
  fillCircle(cx: number, cy: number, r: number, paint: Paint, op: Composite = 'source-over') {
    const gradient = this.begin(paint);
    if (r < 0.75) {
      const px = Math.floor(cx);
      const py = Math.floor(cy);
      if (px < 0 || py < 0 || px >= this.width || py >= this.height) return;
      if (gradient) paint.at(cx, cy, this.color);
      this.put((py * this.width + px) * 4, Math.min(Math.PI * r * r, 1), op);
      return;
    }
    const left = Math.max(0, Math.floor(cx - r - 1));
    const top = Math.max(0, Math.floor(cy - r - 1));
    const right = Math.min(this.width, Math.ceil(cx + r + 1));
    const bottom = Math.min(this.height, Math.ceil(cy + r + 1));
    const outer = (r + 0.5) * (r + 0.5);
    for (let py = top; py < bottom; py++) {
      const dy = py + 0.5 - cy;
      for (let px = left; px < right; px++) {
        const dx = px + 0.5 - cx;
        const d2 = dx * dx + dy * dy;
        if (d2 >= outer) continue;
        const cover = clamp01(r - Math.sqrt(d2) + 0.5);
        if (gradient) paint.at(px + 0.5, py + 0.5, this.color);
        this.put((py * this.width + px) * 4, cover, op);
      }
    }
  }

  /** Un arc de cerc, desenat în sensul acelor de ceasornic de la unghiul `from` la `to` (radiani), cu capete drepte. */
  strokeArc(cx: number, cy: number, radius: number, from: number, to: number, lineWidth: number, paint: Paint) {
    const gradient = this.begin(paint);
    const TAU = Math.PI * 2;
    const start = ((from % TAU) + TAU) % TAU;
    let sweep = to - from;
    if (sweep < 0) sweep = (sweep % TAU) + TAU;
    if (sweep > TAU) sweep = TAU;
    const half = lineWidth / 2;
    const reach = radius + half + 1;
    const left = Math.max(0, Math.floor(cx - reach));
    const top = Math.max(0, Math.floor(cy - reach));
    const right = Math.min(this.width, Math.ceil(cx + reach));
    const bottom = Math.min(this.height, Math.ceil(cy + reach));
    for (let py = top; py < bottom; py++) {
      const dy = py + 0.5 - cy;
      for (let px = left; px < right; px++) {
        const dx = px + 0.5 - cx;
        const off = Math.sqrt(dx * dx + dy * dy) - radius;
        const cover = clamp01(half - (off < 0 ? -off : off) + 0.5);
        if (cover <= 0) continue;
        let angle = Math.atan2(dy, dx) - start;
        if (angle < 0) angle += TAU;
        if (angle < 0) angle += TAU;
        if (angle > sweep) continue;
        if (gradient) paint.at(px + 0.5, py + 0.5, this.color);
        this.put((py * this.width + px) * 4, cover, 'source-over');
      }
    }
  }

  /**
   * O linie frântă, cu capete și îmbinări rotunde. Acoperirea se strânge întâi pe segmente (maximul lor), apoi
   * se pictează o singură dată, ca locurile unde se suprapun segmentele să nu se întărească.
   */
  strokePolyline(points: readonly number[], lineWidth: number, paint: Paint) {
    const count = points.length / 2;
    if (count < 1) return;
    const gradient = this.begin(paint);
    const half = lineWidth / 2;
    this.coverage ??= new Float32Array(this.width * this.height);
    const cover = this.coverage;
    let minX = this.width;
    let minY = this.height;
    let maxX = 0;
    let maxY = 0;
    for (let s = 0; s < Math.max(count - 1, 1); s++) {
      const ax = points[s * 2];
      const ay = points[s * 2 + 1];
      const bx = count > 1 ? points[s * 2 + 2] : ax;
      const by = count > 1 ? points[s * 2 + 3] : ay;
      const left = Math.max(0, Math.floor(Math.min(ax, bx) - half - 1));
      const top = Math.max(0, Math.floor(Math.min(ay, by) - half - 1));
      const right = Math.min(this.width, Math.ceil(Math.max(ax, bx) + half + 1));
      const bottom = Math.min(this.height, Math.ceil(Math.max(ay, by) + half + 1));
      if (left < minX) minX = left;
      if (top < minY) minY = top;
      if (right > maxX) maxX = right;
      if (bottom > maxY) maxY = bottom;
      const vx = bx - ax;
      const vy = by - ay;
      const len2 = vx * vx + vy * vy;
      for (let py = top; py < bottom; py++) {
        const qy = py + 0.5 - ay;
        for (let px = left; px < right; px++) {
          const qx = px + 0.5 - ax;
          const t = len2 > 0 ? clamp01((qx * vx + qy * vy) / len2) : 0;
          const ex = qx - vx * t;
          const ey = qy - vy * t;
          const c = clamp01(half - Math.sqrt(ex * ex + ey * ey) + 0.5);
          const i = py * this.width + px;
          if (c > cover[i]) cover[i] = c;
        }
      }
    }
    for (let py = minY; py < maxY; py++) {
      for (let px = minX; px < maxX; px++) {
        const i = py * this.width + px;
        const c = cover[i];
        if (c <= 0) continue;
        cover[i] = 0;
        if (gradient) paint.at(px + 0.5, py + 0.5, this.color);
        this.put(i * 4, c, 'source-over');
      }
    }
  }

  /**
   * O linie albă moale în jurul unui dreptunghi rotunjit, ca un contur cu `shadowBlur` pe canvas: linia
   * plină de grosime `lineWidth` și, sub ea, umbra ei estompată. `passes` = de câte ori s-a desenat conturul.
   * Lucrează pe rândurile [y0, y1).
   */
  glowRoundRectRows(x: number, y: number, w: number, h: number, r: number, lineWidth: number, blur: number, color: string, passes: number, y0: number, y1: number) {
    const radius = Math.min(r, w / 2, h / 2);
    const half = lineWidth / 2;
    const sigma = blur / 2;
    const reach = half + sigma * 3;
    const base = parseColor(color);
    this.color.set(base);
    const scale = 1 / (sigma * Math.SQRT2);
    const left = Math.max(0, Math.floor(x - reach));
    const right = Math.min(this.width, Math.ceil(x + w + reach));
    const top = Math.max(y0, Math.floor(y - reach));
    const bottom = Math.min(y1, Math.ceil(y + h + reach));
    const cx = x + w / 2;
    const cy = y + h / 2;
    // Dincolo de atâta, umbra e practic zero: pixelii din interiorul plăcii se sar repede.
    const cut = half + sigma * 3;
    for (let py = top; py < bottom; py++) {
      for (let px = left; px < right; px++) {
        const sd = roundRectDistance(px + 0.5, py + 0.5, cx, cy, w / 2, h / 2, radius);
        const d = sd < 0 ? -sd : sd;
        if (d > cut) continue;
        const shadow = 0.5 * (erf((d + half) * scale) - erf((d - half) * scale));
        const line = clamp01(half - d + 0.5);
        let alpha = 0;
        for (let k = 0; k < passes; k++) {
          alpha = shadow + alpha * (1 - shadow);
          alpha = line + alpha * (1 - line);
        }
        if (alpha <= 0.001) continue;
        this.put((py * this.width + px) * 4, alpha, 'source-over');
      }
    }
  }

  /** Copia mărită a unei imagini mai mici (interpolare biliniară), pe rândurile [y0, y1). Pentru straturile line. */
  upscaleRows(source: Raster, y0: number, y1: number) {
    const sx = source.width / this.width;
    const sy = source.height / this.height;
    const src = source.data;
    const sw = source.width;
    const d = this.data;
    const maxX = sw - 1;
    const maxY = source.height - 1;
    for (let py = y0; py < y1; py++) {
      let fy = (py + 0.5) * sy - 0.5;
      fy = fy < 0 ? 0 : fy > maxY ? maxY : fy;
      const ya = fy | 0;
      const yb = ya < maxY ? ya + 1 : maxY;
      const ty = fy - ya;
      const rowA = ya * sw;
      const rowB = yb * sw;
      let i = py * this.width * 4;
      for (let px = 0; px < this.width; px++, i += 4) {
        let fx = (px + 0.5) * sx - 0.5;
        fx = fx < 0 ? 0 : fx > maxX ? maxX : fx;
        const xa = fx | 0;
        const xb = xa < maxX ? xa + 1 : maxX;
        const tx = fx - xa;
        const a = (rowA + xa) * 4;
        const b = (rowA + xb) * 4;
        const c = (rowB + xa) * 4;
        const e = (rowB + xb) * 4;
        const w00 = (1 - tx) * (1 - ty);
        const w10 = tx * (1 - ty);
        const w01 = (1 - tx) * ty;
        const w11 = tx * ty;
        d[i] = src[a] * w00 + src[b] * w10 + src[c] * w01 + src[e] * w11;
        d[i + 1] = src[a + 1] * w00 + src[b + 1] * w10 + src[c + 1] * w01 + src[e + 1] * w11;
        d[i + 2] = src[a + 2] * w00 + src[b + 2] * w10 + src[c + 2] * w01 + src[e + 2] * w11;
        d[i + 3] = src[a + 3] * w00 + src[b + 3] * w10 + src[c + 3] * w01 + src[e + 3] * w11;
      }
    }
  }

  /**
   * Scrie rândurile [y0, y1) în `bytes`: alfa ne-premultiplicat, pe 8 biți, cu rândurile întoarse (pe canvas
   * rândul 0 e sus, iar într-o DataTexture e jos).
   */
  toBytes(bytes: Uint8Array, y0 = 0, y1 = this.height) {
    const { width, height } = this;
    const d = this.data;
    for (let y = y0; y < y1; y++) {
      let from = y * width * 4;
      let to = (height - 1 - y) * width * 4;
      for (let x = 0; x < width; x++, from += 4, to += 4) {
        const a = d[from + 3];
        if (a >= 0.999) {
          bytes[to] = d[from] * 255 + 0.5;
          bytes[to + 1] = d[from + 1] * 255 + 0.5;
          bytes[to + 2] = d[from + 2] * 255 + 0.5;
          bytes[to + 3] = 255;
        } else if (a > 0) {
          const k = 255 / a;
          const r = d[from] * k + 0.5;
          const g = d[from + 1] * k + 0.5;
          const b = d[from + 2] * k + 0.5;
          bytes[to] = r > 255 ? 255 : r;
          bytes[to + 1] = g > 255 ? 255 : g;
          bytes[to + 2] = b > 255 ? 255 : b;
          bytes[to + 3] = a * 255 + 0.5;
        } else {
          bytes[to] = bytes[to + 1] = bytes[to + 2] = bytes[to + 3] = 0;
        }
      }
    }
  }

  toTexture(srgb = true): DataTexture {
    const bytes = new Uint8Array(this.width * this.height * 4);
    this.toBytes(bytes);
    return makeTexture(bytes, this.width, this.height, srgb);
  }
}

/** O DataTexture din octeți RGBA (rândul 0 jos), cu filtrare și mipmap-uri, ca o textură de canvas. */
export function makeTexture(bytes: Uint8Array, width: number, height: number, srgb = true): DataTexture {
  const texture = new DataTexture(bytes, width, height, RGBAFormat, UnsignedByteType);
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  if (srgb) texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}
