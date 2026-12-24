// Copacul-lume pe cer: o planetă mică din care cresc, lăstar cu lăstar, rădăcinile, trunchiul, crengile, frunzele,
// mugurii, florile și coroana. Regulile sunt în src/game/worldTree.ts, iar panoul în src/ui/TreePanel.tsx.
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  Points,
  PointsMaterial,
  Sprite,
  SpriteMaterial,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { SHOOTS_PER_PART } from '../data/balance';
import type { GameState } from '../game/engine';
import { isBloomOpen, isTreeDone, partsAt, SHOOTS } from '../game/worldTree';
import { ball, gem, petal, solid, squash, strut } from './parts';
import { softDisc } from './textures';

type Spot = [number, number, number];

const BARK = solid('#a5733f');
const BARK2 = solid('#7c5230');
const GREEN = solid('#5fb53f');
const GREEN2 = solid('#86cf4c');
const LIME = solid('#bfe868');
const PINK = solid('#ff9cc4');
const PETAL = solid('#ffd3e4');
const GOLD = solid('#ffcf4d');
const HOT = solid('#fff3c0');
const SEA = solid('#2f9a94');
const LAND = solid('#6fae4c');

/** Mijlocul și raza planetei mici din care crește copacul (unități de cer; o planetă mare are cam 18). */
const GLOBE_Y = -18;
const GLOBE_R = 7;
const TRUNK_FROM = -11.6;
const TRUNK_TO = 4.5;
/** Cât se vede din construcție, cu tot cu partea la care se lucrează: mijlocul ei și cât de aproape e adusă. */
const FRAMES: readonly (readonly [middle: number, scale: number])[] = [
  [-18, 2.2],
  [-11, 1.42],
  [-6, 1.18],
  [-5, 1.04],
  [-5, 1.04],
  [-5, 1.04],
  [-1, 0.92],
];
const FLASH_SECONDS = 1.8;
const MOTES = 44;
const PETALS = 60;

const turn = (i: number) => i * 2.399 + 0.4;
/** Vârful unei crengi: în jurul trunchiului, puțin turtit spre privitor, ca să se vadă toate. */
const boughEnd = (i: number): Spot => {
  const reach = 9.5 + (i % 3) * 2.2;
  return [Math.cos(turn(i)) * reach, 9.5 + ((i * 3) % 8) * 1.15, Math.sin(turn(i)) * reach * 0.6];
};
const mix = (a: Spot, b: Spot, p: number): Spot => [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p, a[2] + (b[2] - a[2]) * p];

/** Trunchiul: trei fire groase, răsucite unul în jurul altuia. */
const strand = (k: number, p: number): Spot => {
  const y = TRUNK_FROM + (TRUNK_TO - TRUNK_FROM) * p;
  const angle = k * 2.094 + p * 4.4;
  const r = 1.75 - 1.05 * p + 1.3 * Math.max(0.16 - p, 0) * 6;
  return [Math.cos(angle) * r, y, Math.sin(angle) * r];
};

/** Bucățile fiecărui lăstar, pe părți: ce e mat (`solid`) și ce luminează. */
const GROW: readonly ((i: number) => { matte: Mesh[]; lit: Mesh[] })[] = [
  // Rădăcinile: îmbrățișează planeta și atârnă sub ea.
  (i) => {
    const angle = (i / SHOOTS_PER_PART) * Math.PI * 2 + 0.25;
    const at = (n: number): Spot => {
      const down = 0.12 + n * 0.4;
      const around = angle + 0.22 * Math.sin(n * 1.7 + i);
      const r = GLOBE_R + 0.5 + (n > 5 ? (n - 5) * 0.8 : 0);
      return [Math.cos(around) * Math.sin(down) * r, GLOBE_Y + Math.cos(down) * r, Math.sin(around) * Math.sin(down) * r];
    };
    const reach = 6 + (i % 3);
    return {
      matte: Array.from({ length: reach }, (_, n) => strut(i % 2 ? BARK : BARK2, 1.15 - n * 0.13, at(n), at(n + 1), 1.02 - n * 0.13, 6)),
      lit: [ball(HOT, 0.34, ...at(reach), 0)],
    };
  },
  // Trunchiul: câte o optime din înălțimea lui.
  (i) => ({
    matte: [0, 1, 2].flatMap((k) => [0, 0.5].map((half) => strut(k === 1 ? BARK2 : BARK, 1.62 - (i + half) * 0.1, strand(k, (i + half) / 8), strand(k, (i + half + 0.5) / 8), 1.57 - (i + half) * 0.1, 7))),
    lit: [ball(HOT, 0.26, ...mix(strand(i % 3, (i + 0.5) / 8), [0, TRUNK_FROM + ((TRUNK_TO - TRUNK_FROM) * (i + 0.5)) / 8, 3.2], 0.55), 0)],
  }),
  // Crengile, cu câte două rămurele.
  (i) => {
    const from: Spot = [0, TRUNK_TO - 3.4 + (i % 4) * 0.9, 0];
    const end = boughEnd(i);
    const middle: Spot = [end[0] * 0.52, from[1] + (end[1] - from[1]) * 0.36, end[2] * 0.5];
    return {
      matte: [
        strut(BARK, 0.95, from, middle, 0.66, 7),
        strut(BARK, 0.66, middle, end, 0.26, 6),
        strut(BARK2, 0.36, mix(middle, end, 0.35), [end[0] * 0.62, end[1] + 2.4, end[2] * 0.7 + 1], 0.12, 5),
        strut(BARK2, 0.32, mix(middle, end, 0.6), [end[0] * 1.06, end[1] - 2.2, end[2] + 1.2], 0.1, 5),
      ],
      lit: [ball(HOT, 0.28, ...end, 0)],
    };
  },
  // Frunzișul: un nor de frunze la vârful fiecărei crengi și unul spre mijloc.
  (i) => {
    const [x, y, z] = boughEnd(i);
    const colors = [GREEN, GREEN2, LIME];
    return {
      matte: [
        squash(ball(colors[i % 3], 4.1, x * 0.94, y + 1.4, z, 1), 0.74),
        squash(ball(colors[(i + 1) % 3], 2.7, x * 1.18, y + 0.2, z + 1.4, 1), 0.78),
        squash(ball(colors[(i + 2) % 3], 3, x * 0.68, y + 3.6, z + 0.8, 1), 0.78),
        squash(ball(colors[(i + 1) % 3], 3.6, x * 0.36, 13.2 + (i % 3) * 2, z * 0.5, 1), 0.8),
      ],
      lit: [],
    };
  },
  // Mugurii, pe fața dinspre privitor.
  (i) => {
    const [x, y, z] = boughEnd(i);
    const spots: Spot[] = [
      [x * 0.9, y + 3.4, z + 3.4],
      [x * 1.2, y + 1.2, z + 3.6],
      [x * 0.5, y + 5, z + 4],
    ];
    return { matte: spots.map(([a, b, c]) => squash(ball(GREEN, 0.5, a, b - 0.5, c, 0), 0.8)), lit: spots.map(([a, b, c]) => squash(ball(PINK, 0.62, a, b + 0.2, c, 1), 1.45)) };
  },
  // Florile: câte două, cu petalele spre privitor.
  (i) => {
    const [x, y, z] = boughEnd(i);
    const flower = (cx: number, cy: number, cz: number, r: number, start: number) =>
      Array.from({ length: 6 }, (_, k) => {
        const a = start + (k / 6) * Math.PI * 2;
        return petal(k % 2 ? PETAL : PINK, [cx, cy, cz], [cx + Math.cos(a) * r, cy + Math.sin(a) * r, cz + 0.5], r * 0.8, 0.12);
      });
    const [a, b]: [Spot, Spot] = [
      [x * 1.02, y + 2.1, z + 4.5],
      [x * 0.62, y + 0.4, z + 4.7],
    ];
    return { matte: [], lit: [...flower(...a, 2.2, i), ...flower(...b, 1.7, i * 0.7), ball(GOLD, 0.62, a[0], a[1], a[2] + 0.5, 1), ball(GOLD, 0.5, b[0], b[1], b[2] + 0.5, 1)] };
  },
  // Coroana de aur: opt frunze ca niște raze, peste vârf.
  (i) => {
    const a = Math.PI / 2 + (i - 3.5) * 0.3;
    const long = 9 + (i % 2 ? 2.6 : 0) + (i === 3 || i === 4 ? 1.6 : 0);
    const at = (r: number, side = 0): Spot => [Math.cos(a + side) * r, 13 + Math.sin(a + side) * r, 1.5];
    return { matte: [strut(BARK, 0.3, at(6.5), at(9), 0.16, 5)], lit: [petal(GOLD, at(7.6), at(long + 2), 2.3, 0.3), petal(HOT, at(8.2), at(long + 1), 0.9, 0.45), gem(HOT, 0.6, 1.6, at(long + 2.8)[0], at(long + 2.8)[1] - 0.8, 1.5)] };
  },
];

/** Lipește piesele într-o singură formă, cu culoarea fiecăreia în vârfuri. */
function painted(meshes: Mesh[]): BufferGeometry | null {
  if (meshes.length === 0) return null;
  return mergeGeometries(
    meshes.map((mesh) => {
      mesh.updateMatrix();
      const geometry = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry;
      geometry.applyMatrix4(mesh.matrix);
      const { r, g, b }: Color = (mesh.material as MeshLambertMaterial).color;
      const count = geometry.getAttribute('position').count;
      const colors = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) colors.set([r, g, b], i * 3);
      return geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
    }),
  );
}

/** Planeta mică: ape și pete de uscat. */
const globe = () => [ball(SEA, GLOBE_R, 0, GLOBE_Y, 0, 2), ...[0, 1, 2, 3, 4, 5, 6].map((i) => ball(LAND, 2.6 + (i % 3) * 0.7, Math.cos(i * 2.2) * 4.7, GLOBE_Y + Math.sin(i * 1.7) * 4.3, Math.sin(i * 2.2) * 4.7, 1))];

export class WorldTree {
  readonly group = new Group();
  /** Tot ce crește; se leagănă puțin în jurul planetei. */
  private readonly plant = new Group();
  private readonly matte = new MeshLambertMaterial({ vertexColors: true, flatShading: true, fog: false, emissive: '#5a7a3a', emissiveIntensity: 0.34 });
  private readonly lit = new MeshBasicMaterial({ vertexColors: true, fog: false, toneMapped: false });
  private readonly ghost = new MeshBasicMaterial({ color: '#c8ff9a', transparent: true, opacity: 0.2, blending: AdditiveBlending, depthWrite: false, fog: false });
  private built: Mesh[] = [];
  private readonly halo: Sprite;
  private readonly heart: Sprite;
  private readonly motes: Points<BufferGeometry, PointsMaterial>;
  private readonly petals: Points<BufferGeometry, PointsMaterial>;
  private shoots = -1;
  private parts = 0;
  private done = false;
  private bloom = false;
  private flash = -10;

  /** `pixel`: câți pixeli are un punct de pe ecran (vezi Sky). */
  constructor(pixel: number) {
    this.group.name = 'world-tree';
    this.group.visible = false;
    const additive = { transparent: true, blending: AdditiveBlending, depthWrite: false, fog: false } as const;
    this.halo = new Sprite(new SpriteMaterial({ ...additive, map: softDisc(), color: '#b8ff7a', opacity: 0.4 }));
    this.heart = new Sprite(new SpriteMaterial({ ...additive, map: softDisc(), color: '#ffe08a', opacity: 0.6 }));
    this.halo.renderOrder = -1;
    const points = (count: number, size: number, color: string) => {
      const geometry = new BufferGeometry();
      geometry.setAttribute('position', new BufferAttribute(new Float32Array(count * 3), 3));
      const mesh = new Points(geometry, new PointsMaterial({ ...additive, size: size * pixel, sizeAttenuation: false, color, map: softDisc(), opacity: 0.95 }));
      mesh.frustumCulled = false;
      return mesh;
    };
    this.motes = points(MOTES, 6, '#ffe58a');
    this.petals = points(PETALS, 7, '#ffb4d4');
    this.group.add(this.halo, this.plant, this.heart, this.motes, this.petals);
  }

  /** Starea jocului: câți lăstari au crescut și partea la care se lucrează. `time` e null la prima așezare. */
  set(state: GameState, time: number | null) {
    const parts = partsAt(state.sector);
    this.group.visible = parts > 0;
    if (parts === 0) return;
    this.bloom = isBloomOpen(state);
    this.done = isTreeDone(state);
    if (state.shoots === this.shoots && parts === this.parts) return;
    if (time !== null && state.shoots > this.shoots) this.flash = time;
    this.shoots = state.shoots;
    this.parts = parts;
    for (const mesh of this.built) {
      this.plant.remove(mesh);
      mesh.geometry.dispose();
    }
    this.built = [];
    const add = (meshes: Mesh[], material: MeshLambertMaterial | MeshBasicMaterial) => {
      const geometry = painted(meshes);
      if (!geometry) return;
      const mesh = new Mesh(geometry, material);
      this.built.push(mesh);
      this.plant.add(mesh);
    };
    const [matte, lit, ghost]: [Mesh[], Mesh[], Mesh[]] = [globe(), [], []];
    for (let shoot = 0; shoot < parts * SHOOTS_PER_PART; shoot++) {
      const pieces = GROW[Math.floor(shoot / SHOOTS_PER_PART)](shoot % SHOOTS_PER_PART);
      if (shoot < state.shoots) {
        matte.push(...pieces.matte);
        lit.push(...pieces.lit);
      } else ghost.push(...pieces.matte, ...pieces.lit);
    }
    add(matte, this.matte);
    add(lit, this.lit);
    // Conturul lăstarilor care lipsesc din partea de acum.
    add(ghost, this.ghost);
    const [middle, scale] = FRAMES[Math.min(parts, FRAMES.length) - 1];
    this.group.scale.setScalar(scale);
    for (const child of this.group.children) child.position.y = -middle;
    this.heart.position.y = this.top() - middle;
    this.halo.position.set(0, 0, -14);
    this.petals.visible = state.shoots > 5 * SHOOTS_PER_PART;
  }

  /** Până unde a crescut copacul. */
  private top() {
    const grown = Math.min(Math.max(this.shoots / SHOOTS_PER_PART - 1, 0), 1);
    return this.parts > 3 ? 12 : TRUNK_FROM + (TRUNK_TO - TRUNK_FROM) * grown;
  }

  update(time: number) {
    if (!this.group.visible) return;
    // La fiecare lăstar nou, copacul tresare și se luminează.
    const since = (time - this.flash) / FLASH_SECONDS;
    const flash = since >= 0 && since < 1 ? (1 - since) ** 2 : 0;
    this.plant.rotation.z = 0.012 * Math.sin(time * 0.6);
    this.plant.rotation.y = 0.16 * Math.sin(time * 0.17);
    this.plant.scale.setScalar(1 + 0.05 * flash * Math.sin(since * 14));
    this.matte.emissiveIntensity = (this.done ? 0.6 : 0.34) + 0.9 * flash;
    this.ghost.opacity = 0.17 + 0.07 * Math.sin(time * 1.8);

    const grown = this.shoots / SHOOTS;
    const beat = Math.sin(time * 1.3);
    const wide = (46 + 26 * grown + (this.done ? 34 : 0)) * (1 + 0.03 * beat);
    this.halo.scale.set(wide, wide, 1);
    const halo = this.halo.material as SpriteMaterial;
    halo.color.set(this.bloom ? '#ffd24a' : this.done ? '#ffe9a0' : '#a8f07a');
    halo.opacity = Math.min(0.3 + 0.2 * grown + (this.bloom ? 0.2 + 0.1 * beat : 0) + 0.4 * flash, 0.95);
    // Inima: punctul până la care a crescut copacul; când floarea de aur e deschisă, pulsează mult mai tare.
    const size = (this.bloom ? 17 + 4 * beat : 7 + 1.2 * beat) + 14 * flash;
    this.heart.scale.set(size, size, 1);
    (this.heart.material as SpriteMaterial).opacity = this.bloom ? 0.95 : 0.4 + 0.5 * flash;

    // Seva: scântei care urcă în spirală din rădăcini până în vârf.
    const motes = this.motes.geometry.getAttribute('position') as BufferAttribute;
    const top = this.top() + 2;
    for (let i = 0; i < MOTES; i++) {
      const p = (time * 0.11 + i / MOTES) % 1;
      const angle = i * 2.4 + p * 7;
      const r = (1 - p) ** 2 * 8 + 2.4 + (this.parts > 2 ? 9 * Math.max(p - 0.55, 0) : 0);
      motes.setXYZ(i, Math.cos(angle) * r, GLOBE_Y - 3 + (top - GLOBE_Y + 3) * p, Math.sin(angle) * r * 0.7 + 2);
    }
    motes.needsUpdate = true;
    if (!this.petals.visible) return;
    const petals = this.petals.geometry.getAttribute('position') as BufferAttribute;
    for (let i = 0; i < PETALS; i++) {
      const p = (time * 0.045 + i * 0.0618) % 1;
      const spread = 7 + (i % 7) * 2.4;
      petals.setXYZ(i, Math.cos(i * 2.4) * spread + 2.5 * Math.sin(time * 0.6 + i) + 9 * p, 15 - 44 * p, Math.sin(i * 2.4) * spread * 0.5 + 6);
    }
    petals.needsUpdate = true;
  }
}

/** Câte părți știe să deseneze scena; trebuie să fie câte are sezonul (vezi testul). */
export const DRAWN_PARTS = GROW.length;
