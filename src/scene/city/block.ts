// Uneltele cu care se construiesc orașele: o bucată strânge pereții (solizi) și luminile (ferestre, felinare), iar la
// final se lipesc în două geometrii, ca tot cartierul să se deseneze din două mișcări. Fața clădirilor e spre +Z.
import { BufferGeometry, Color, EdgesGeometry, Float32BufferAttribute, Matrix4, Quaternion, Vector3, type Mesh } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { ball, box, cone, dome, gem, hoop, solid, tinted, tube } from '../parts';

export interface CityLook {
  /** Culorile pereților și ale acoperișurilor. */
  walls: readonly string[];
  roofs: readonly string[];
  /** Parcela și marginile. */
  trim: string;
  /** Culorile ferestrelor. */
  lights: readonly string[];
  /** Conturul bucăților stinse și lumina aprinderii. */
  glow: string;
  /** Casa (cam 0,35 lățime), clădirea mare (0,7) și turnul (până la 2,1 înălțime). */
  small: (b: Block) => void;
  mid: (b: Block) => void;
  tall: (b: Block) => void;
  /** Monumentul (până la 2,8 înălțime). Întoarce, dacă are, partea care se mișcă. */
  landmark: (b: Block) => Moving | void;
}

/** Partea vie a monumentului: piesele ei, locul și ce face în timp. */
export interface Moving {
  body?: Mesh[];
  lights?: Mesh[];
  at: readonly [number, number, number];
  animate: (part: { rotation: { x: number; y: number; z: number }; position: { y: number }; scale: { setScalar(value: number): unknown } }, time: number) => void;
}

export interface WindowOptions {
  rows?: number;
  cols?: number;
  /** Câte dintre ferestre sunt aprinse (0 … 1). */
  lit?: number;
  color?: string;
  /** Cât din rând și din coloană ocupă o fereastră. */
  fill?: number;
}

/** Un panou: mijlocul, direcția spre dreapta și în sus (jumătăți de latură) și culoarea. */
interface Pane {
  at: Vector3;
  right: Vector3;
  up: Vector3;
  color: string;
}

const UP = new Vector3(0, 1, 0);

/** Toate panourile, într-o singură geometrie cu culorile în vârfuri. */
function paneGeometry(panes: readonly Pane[]): BufferGeometry {
  const at = new Float32Array(panes.length * 18);
  const colors = new Float32Array(panes.length * 18);
  const color = new Color();
  const p = new Vector3();
  panes.forEach((pane, i) => {
    color.set(pane.color);
    [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, -1],
      [1, 1],
      [-1, 1],
    ].forEach(([r, u], k) => {
      p.copy(pane.at).addScaledVector(pane.right, r).addScaledVector(pane.up, u);
      at.set([p.x, p.y, p.z], i * 18 + k * 3);
      colors.set([color.r, color.g, color.b], i * 18 + k * 3);
    });
  });
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(at, 3));
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
  return geometry;
}

export class Block {
  private readonly body: Mesh[] = [];
  private readonly lights: Mesh[] = [];
  private readonly panes: Pane[] = [];
  private readonly place = new Matrix4();

  constructor(
    readonly look: CityLook,
    readonly rand: () => number,
  ) {}

  pick = <T>(list: readonly T[]): T => list[Math.min(Math.floor(this.rand() * list.length), list.length - 1)];
  between = (from: number, to: number) => from + this.rand() * (to - from);
  wall = () => this.pick(this.look.walls);
  roof = () => this.pick(this.look.roofs);
  light = () => this.pick(this.look.lights);

  /** Construiește ceva în alt loc al parcelei: ce adaugă `build` se mută, se întoarce și se mărește odată. */
  at(x: number, y: number, z: number, turn: number, size: number, build: (b: Block) => void) {
    const before = this.place.clone();
    this.place.multiply(new Matrix4().compose(new Vector3(x, y, z), new Quaternion().setFromAxisAngle(UP, turn), new Vector3(size, size, size)));
    build(this);
    this.place.copy(before);
  }

  private settle(mesh: Mesh): Mesh {
    mesh.updateMatrix();
    mesh.matrix.premultiply(this.place).decompose(mesh.position, mesh.quaternion, mesh.scale);
    return mesh;
  }

  /** Piese solide (făcute cu uneltele din parts.ts). */
  add(...meshes: Mesh[]) {
    for (const mesh of meshes) this.body.push(this.settle(mesh));
  }

  /** Piese care luminează. */
  shine(...meshes: Mesh[]) {
    for (const mesh of meshes) this.lights.push(this.settle(mesh));
  }

  // ---------- formele cele mai folosite ----------

  box = (color: string, w: number, h: number, d: number, x = 0, y = 0, z = 0) => this.add(box(solid(color), w, h, d, x, y, z));
  tube = (color: string, top: number, bottom: number, h: number, x = 0, y = 0, z = 0, sides = 10) => this.add(tube(solid(color), top, bottom, h, x, y, z, sides));
  cone = (color: string, r: number, h: number, x = 0, y = 0, z = 0, sides = 8) => this.add(cone(solid(color), r, h, x, y, z, sides));
  dome = (color: string, r: number, x = 0, y = 0, z = 0) => this.add(dome(solid(color), r, x, y, z));
  ball = (color: string, r: number, x = 0, y = 0, z = 0) => this.add(ball(solid(color), r, x, y, z));
  gem = (color: string, r: number, h: number, x = 0, y = 0, z = 0) => this.add(gem(solid(color), r, h, x, y, z));
  hoop = (color: string, r: number, thick: number, x = 0, y = 0, z = 0, sides = 14) => this.add(hoop(solid(color), r, thick, x, y, z, sides));
  /** Un felinar: o bilă aprinsă. */
  lamp = (r: number, x = 0, y = 0, z = 0, color = this.light()) => this.shine(ball(solid(color), r, x, y, z, 0));
  /** Un inel aprins, culcat. */
  halo = (r: number, thick: number, x = 0, y = 0, z = 0, color = this.light()) => this.shine(hoop(solid(color), r, thick, x, y, z, 16));
  /** O dungă aprinsă. */
  strip = (w: number, h: number, d: number, x = 0, y = 0, z = 0, color = this.light()) => this.shine(box(solid(color), w, h, d, x, y, z));

  /** Un panou aprins, cu fața spre `turn` (0 = +Z), de exemplu o ușă; `y` e baza lui. */
  pane(w: number, h: number, x: number, y: number, z: number, turn = 0, color = this.light()) {
    const out = new Vector3(Math.sin(turn), 0, Math.cos(turn));
    const right = new Vector3(out.z, 0, -out.x);
    this.addPane({ at: new Vector3(x, y + h / 2, z).addScaledVector(out, 0.008), right: right.multiplyScalar(w / 2), up: new Vector3(0, h / 2, 0), color });
  }

  private addPane({ at, right, up, color }: Pane) {
    const turn = new Matrix4().extractRotation(this.place);
    const size = new Vector3().setFromMatrixColumn(this.place, 0).length();
    this.panes.push({ at: at.applyMatrix4(this.place), right: right.applyMatrix4(turn).multiplyScalar(size), up: up.applyMatrix4(turn).multiplyScalar(size), color });
  }

  /** Ferestrele de pe cele patru fețe ale unei cutii. */
  windows(w: number, h: number, d: number, x = 0, y = 0, z = 0, { rows = Math.max(1, Math.round(h / 0.17)), cols, lit = 0.72, color, fill = 0.55 }: WindowOptions = {}) {
    for (let side = 0; side < 4; side++) {
      const turn = (side * Math.PI) / 2;
      const wide = side % 2 ? d : w;
      const deep = (side % 2 ? w : d) / 2;
      const across = cols ?? Math.max(1, Math.round(wide / 0.13));
      for (let row = 0; row < rows; row++)
        for (let col = 0; col < across; col++) {
          if (this.rand() > lit) continue;
          const along = ((col + 0.5) / across - 0.5) * wide * 0.92;
          this.pane((wide / across) * fill, (h / rows) * fill, x + Math.sin(turn) * deep + Math.cos(turn) * along, y + (h * (row + (1 - fill) / 2)) / rows, z + Math.cos(turn) * deep - Math.sin(turn) * along, turn, color ?? this.light());
        }
    }
  }

  /** Ferestrele de jur împrejurul unui turn rotund, de la raza de jos la cea de sus. */
  ringWindows(top: number, bottom: number, h: number, x = 0, y = 0, z = 0, { rows = Math.max(1, Math.round(h / 0.2)), cols = 7, lit = 0.75, color, fill = 0.5 }: WindowOptions = {}) {
    for (let row = 0; row < rows; row++) {
      const r = bottom + (top - bottom) * ((row + 0.5) / rows);
      const start = (row % 2) * (Math.PI / cols);
      for (let col = 0; col < cols; col++) {
        if (this.rand() > lit) continue;
        const angle = start + (col / cols) * Math.PI * 2;
        this.pane(((r * Math.PI * 2) / cols) * fill, (h / rows) * fill, x + Math.sin(angle) * r, y + (h * (row + (1 - fill) / 2)) / rows, z + Math.cos(angle) * r, angle, color ?? this.light());
      }
    }
  }

  /** O clădire dreaptă, cu ferestre. */
  tower(color: string, w: number, h: number, d: number, x = 0, y = 0, z = 0, windows?: WindowOptions) {
    this.box(color, w, h, d, x, y, z);
    this.windows(w, h, d, x, y, z, windows);
  }

  /** Un turn rotund, cu ferestre. */
  drum(color: string, top: number, bottom: number, h: number, x = 0, y = 0, z = 0, windows?: WindowOptions, sides = 10) {
    this.tube(color, top, bottom, h, x, y, z, sides);
    this.ringWindows(top + 0.006, bottom + 0.006, h, x, y, z, windows);
  }

  // ---------- rezultatul ----------

  /** Pereții, luminile și muchiile, gata de desenat. */
  build(): { body: BufferGeometry; lights: BufferGeometry; edges: BufferGeometry } {
    const body = tinted(this.body);
    const parts: BufferGeometry[] = [];
    if (this.lights.length > 0) {
      const lamps = tinted(this.lights);
      lamps.deleteAttribute('uv');
      lamps.deleteAttribute('normal');
      parts.push(lamps);
    }
    if (this.panes.length > 0) parts.push(paneGeometry(this.panes));
    const lights = parts.length === 1 ? parts[0] : mergeGeometries(parts);
    return { body, lights, edges: new EdgesGeometry(body, 38) };
  }
}
