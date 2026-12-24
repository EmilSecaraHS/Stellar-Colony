// Genesis Engine pe cer: steaua care se naște, inelele construite până acum, segment cu segment, și lumile terminate,
// care îi trimit lumină. Regulile sunt în src/game/genesis.ts, iar panoul în src/ui/GenesisPanel.tsx.
import {
  AdditiveBlending,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  ConeGeometry,
  Float32BufferAttribute,
  Group,
  IcosahedronGeometry,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  Points,
  PointsMaterial,
  Sprite,
  SpriteMaterial,
  TorusGeometry,
  Vector3,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { SEGMENTS_PER_RING } from '../data/balance';
import { LEVELS } from '../data/config';
import type { GameState } from '../game/engine';
import { isGenesisDone, outpostCount, RINGS, ringsAt, SEGMENTS } from '../game/genesis';
import { lookOf, RING_COLORS } from './sectors';
import { softDisc } from './textures';

/** Raza inelului dinăuntru și distanța dintre inele (unități de cer; o planetă mare are cam 18). */
const FIRST_RADIUS = 9;
const RING_STEP = 3.9;
const SPAN = (Math.PI * 2) / SEGMENTS_PER_RING;
/** Cât rămâne liber între două segmente (radiani). */
const GAP = 0.09;
/** Înclinarea fiecărui inel față de privitor, ca într-un astrolab. */
const TILTS: readonly (readonly [number, number])[] = [
  [1.02, 0.35],
  [-0.92, 0.5],
  [1.18, -0.42],
  [-1.08, -0.3],
  [1.24, 0.12],
  [-1.2, 0.28],
];
/** Câte scântei trimite odată fiecare lume. */
const MOTES = 5;
const FLASH_SECONDS = 1.8;
/** Cu puține inele, construcția e adusă mai aproape, ca să se vadă bine de la început. */
const closer = (rings: number) => Math.max(1.75 - 0.17 * rings, 0.8);

const WARM = new Color('#ff9a4d');
const HOT = new Color('#fffdf4');

/** Un segment: arcul de metal, o placă la mijloc și capetele lui, colorate în vârfuri. */
function segmentGeometry(radius: number, index: number, css: string): BufferGeometry {
  const from = index * SPAN + GAP / 2;
  const middle = from + (SPAN - GAP) / 2;
  const clamp = (angle: number, w: number, h: number, d: number) => new BoxGeometry(w, h, d).toNonIndexed().translate(radius, 0, 0).rotateZ(angle);
  const pieces: [BufferGeometry, string][] = [
    [new TorusGeometry(radius, 0.62, 5, 9, SPAN - GAP).toNonIndexed().rotateZ(from), css],
    [clamp(middle, 2.1, 2.6, 1.9), '#ffffff'],
    [clamp(from + 0.05, 1.7, 0.7, 1.7), '#ffffff'],
    [clamp(from + SPAN - GAP - 0.05, 1.7, 0.7, 1.7), '#ffffff'],
  ];
  const tint = new Color(css);
  return mergeGeometries(
    pieces.map(([geometry, color], i) => {
      const { r, g, b } = i === 0 ? tint : new Color(color).lerp(tint, 0.35);
      const count = geometry.getAttribute('position').count;
      const colors = new Float32Array(count * 3);
      for (let k = 0; k < count; k++) colors.set([r, g, b], k * 3);
      return geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
    }),
  );
}

interface Ring {
  /** Înclinarea stă pe grupul din afară, iar rotirea în jurul axei lui, pe cel dinăuntru. */
  tilt: Group;
  spin: Group;
  metal: MeshLambertMaterial;
  mesh: Mesh | null;
  /** Conturul segmentelor care lipsesc. */
  ghost: Mesh;
  built: number;
}

export class GenesisEngine {
  readonly group = new Group();
  private readonly rings: Ring[];
  private readonly core: Mesh<IcosahedronGeometry, MeshBasicMaterial>;
  private readonly halo: Sprite;
  private readonly glow: Sprite;
  /** Razele stelei aprinse. */
  private readonly rays: Mesh<BufferGeometry, MeshBasicMaterial>;
  private readonly worlds: Points<BufferGeometry, PointsMaterial>;
  private readonly motes: Points<BufferGeometry, PointsMaterial>;
  private worldCount = 0;
  private segments = 0;
  private lit = false;
  private ringsOpen = 0;
  private flash = -10;
  private readonly at = new Vector3();

  /** `pixel`: câți pixeli are un punct de pe ecran (vezi Sky). */
  constructor(pixel: number) {
    this.group.name = 'genesis';
    this.group.visible = false;
    const additive = { transparent: true, blending: AdditiveBlending, depthWrite: false, fog: false } as const;
    this.core = new Mesh(new IcosahedronGeometry(1, 3), new MeshBasicMaterial({ fog: false, toneMapped: false }));
    this.halo = new Sprite(new SpriteMaterial({ ...additive, map: softDisc() }));
    this.glow = new Sprite(new SpriteMaterial({ ...additive, map: softDisc() }));
    const spikes = Array.from({ length: 12 }, (_, i) => {
      const length = i % 2 ? 26 : 40;
      return new ConeGeometry(i % 2 ? 0.8 : 1.3, length, 4).translate(0, length / 2 + 4, 0).rotateZ((i / 12) * Math.PI * 2);
    });
    this.rays = new Mesh(mergeGeometries(spikes), new MeshBasicMaterial({ ...additive, color: '#ffe9b0', opacity: 0.5, toneMapped: false }));
    this.group.add(this.core, this.halo, this.glow, this.rays);

    this.rings = Array.from({ length: RINGS }, (_, i) => {
      const [x, y] = TILTS[i % TILTS.length];
      const css = RING_COLORS[i % RING_COLORS.length][0];
      const tilt = new Group();
      tilt.rotation.set(x, y, 0);
      const spin = new Group();
      const ghost = new Mesh(new TorusGeometry(this.radius(i), 0.16, 4, 64), new MeshBasicMaterial({ ...additive, color: i === 3 ? '#ffffff' : css, opacity: 0.4 }));
      spin.add(ghost);
      tilt.add(spin);
      this.group.add(tilt);
      const metal = new MeshLambertMaterial({ vertexColors: true, flatShading: true, fog: false, emissive: i === 3 ? '#8a94b8' : css });
      return { tilt, spin, metal, mesh: null, ghost, built: 0 };
    });

    const points = (count: number, size: number, opacity: number) => {
      const geometry = new BufferGeometry();
      geometry.setAttribute('position', new BufferAttribute(new Float32Array(count * 3), 3));
      geometry.setAttribute('color', new BufferAttribute(new Float32Array(count * 3), 3));
      const mesh = new Points(geometry, new PointsMaterial({ ...additive, size: size * pixel, sizeAttenuation: false, vertexColors: true, map: softDisc(), opacity }));
      mesh.frustumCulled = false;
      this.group.add(mesh);
      return mesh;
    };
    this.worlds = points(LEVELS.length, 15, 1);
    this.motes = points(LEVELS.length * MOTES, 5, 0.9);
    // Fiecare lume are culoarea planetei ei.
    const color = new Color();
    for (let world = 0; world < LEVELS.length; world++) {
      color.set(lookOf(world).bodies[0].halo);
      this.worlds.geometry.getAttribute('color').setXYZ(world, color.r, color.g, color.b);
      for (let k = 0; k < MOTES; k++) this.motes.geometry.getAttribute('color').setXYZ(world * MOTES + k, color.r, color.g, color.b);
    }
  }

  private readonly radius = (ring: number) => FIRST_RADIUS + ring * RING_STEP;

  /** Starea jocului: câte inele se văd, câte segmente au și câte lumi lucrează. `time` e null la prima așezare. */
  set(state: GameState, time: number | null) {
    const open = ringsAt(state.sector);
    this.group.visible = open > 0;
    if (open === 0) return;
    const forged = time !== null && state.segments > this.segments;
    this.segments = state.segments;
    this.lit = isGenesisDone(state);
    this.ringsOpen = open;
    this.group.scale.setScalar(closer(open));
    this.worldCount = outpostCount(state);
    this.worlds.geometry.setDrawRange(0, this.worldCount);
    this.motes.geometry.setDrawRange(0, this.worldCount * MOTES);
    if (forged) this.flash = time;
    this.rings.forEach((ring, i) => {
      ring.tilt.visible = i < open;
      const built = Math.min(Math.max(state.segments - i * SEGMENTS_PER_RING, 0), SEGMENTS_PER_RING);
      ring.ghost.visible = built < SEGMENTS_PER_RING;
      if (built === ring.built) return;
      ring.built = built;
      if (ring.mesh) {
        ring.spin.remove(ring.mesh);
        ring.mesh.geometry.dispose();
        ring.mesh = null;
      }
      if (built === 0) return;
      const colors = RING_COLORS[i % RING_COLORS.length];
      ring.mesh = new Mesh(mergeGeometries(Array.from({ length: built }, (_, k) => segmentGeometry(this.radius(i), k, colors[k % colors.length]))), ring.metal);
      ring.spin.add(ring.mesh);
    });
    this.rays.visible = this.lit;
  }

  update(time: number) {
    if (!this.group.visible) return;
    // La fiecare segment nou, inelul lui se încinge și steaua tresare.
    const since = (time - this.flash) / FLASH_SECONDS;
    const flash = since >= 0 && since < 1 ? (1 - since) ** 2 : 0;
    const active = Math.min(Math.ceil(this.segments / SEGMENTS_PER_RING), RINGS) - 1;
    this.rings.forEach((ring, i) => {
      ring.spin.rotation.z = time * (i % 2 ? -0.09 : 0.11) * (this.lit ? 2.2 : 1);
      ring.metal.emissiveIntensity = (this.lit ? 0.6 : 0.32) + (i === active ? 1.4 * flash : 0);
      if (ring.ghost.visible) (ring.ghost.material as MeshBasicMaterial).opacity = 0.32 + 0.14 * Math.sin(time * 2);
    });

    // Steaua: o scânteie la început, tot mai mare și mai albă cu fiecare segment; la final, se aprinde.
    const grown = this.segments / SEGMENTS;
    const beat = Math.sin(time * 1.7);
    const size = (this.lit ? 8 : 1.7 + 3.4 * grown) * (1 + 0.035 * beat + 0.35 * flash);
    this.core.scale.setScalar(size);
    this.core.material.color.copy(WARM).lerp(HOT, this.lit ? 1 : 0.25 + 0.6 * grown);
    const wide = size * (this.lit ? 9.5 : 6.5) * (1 + 0.05 * beat);
    this.halo.scale.set(wide, wide, 1);
    (this.halo.material as SpriteMaterial).color.set(this.lit ? '#ffdc8a' : '#ffa45c');
    (this.halo.material as SpriteMaterial).opacity = Math.min(0.55 + 0.3 * grown + flash, 1);
    this.glow.scale.set(size * 3.4, size * 3.4, 1);
    (this.glow.material as SpriteMaterial).color.set(this.lit ? '#ffffff' : '#ffe2b8');
    if (this.lit) {
      this.rays.rotation.z = time * 0.05;
      const spread = Math.min(Math.max(time - this.flash, 0) / 2.5, 1);
      this.rays.scale.setScalar((0.2 + 0.8 * spread) * (1 + 0.04 * beat));
      this.rays.material.opacity = 0.42 + 0.1 * Math.sin(time * 2.3);
    }

    // Lumile se rotesc în jurul ultimului inel, iar scânteile lor cad spiralat spre stea.
    const orbit = this.radius(this.ringsOpen - 1) + 6;
    const worlds = this.worlds.geometry.getAttribute('position') as BufferAttribute;
    const motes = this.motes.geometry.getAttribute('position') as BufferAttribute;
    for (let world = 0; world < this.worldCount; world++) {
      const angle = (world / this.worldCount) * Math.PI * 2 + time * 0.05;
      this.place(angle, orbit);
      worlds.setXYZ(world, this.at.x, this.at.y, this.at.z);
      for (let k = 0; k < MOTES; k++) {
        const p = (time * 0.16 + k / MOTES + world * 0.37) % 1;
        this.place(angle + p * 0.9, orbit * (1 - p) ** 0.8);
        motes.setXYZ(world * MOTES + k, this.at.x, this.at.y, this.at.z);
      }
    }
    worlds.needsUpdate = true;
    motes.needsUpdate = true;
  }

  /** Orbita lumilor: un cerc văzut puțin pieziș. */
  private place(angle: number, radius: number) {
    this.at.set(Math.cos(angle) * radius, Math.sin(angle) * radius * 0.62, Math.sin(angle) * radius * 0.7);
  }
}
