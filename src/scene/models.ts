// Clădirile, ca modele 3D low-poly construite din forme simple. Aici sunt fabricile sectorului 1, nucleul și Antena;
// fabricile celorlalte sectoare sunt în src/scene/factories, câte un fișier pe sector. Prompturile pentru modele
// făcute de un artist sunt în docs/art/prompts-3d.md. Fiecare clădire are două niveluri de detaliu (LOD): modelul
// întreg aproape și o siluetă simplă de departe.
import {
  BoxGeometry,
  CircleGeometry,
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  Group,
  IcosahedronGeometry,
  LOD,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  OctahedronGeometry,
  SphereGeometry,
  TorusGeometry,
  type Material,
  type Object3D,
} from 'three';
import { FACTORIES, type FactoryId } from '../data/balance';
import { LOD_DISTANCE } from '../data/config';
import { ANTENNA, type UnitId } from '../game/engine';
import { LIGHT } from '../ui/factories';
import { CORAL_DEEP } from './factories/coral';
import { CRIMSON } from './factories/crimson';
import { DAWN } from './factories/dawn';
import { FROST } from './factories/frost';
import { GREAT_TREE } from './factories/greatTree';
import { HALLS } from './factories/halls';
import { HOLLOW } from './factories/hollow';
import { IRON } from './factories/iron';
import { JUNGLE } from './factories/jungle';
import { MARSH } from './factories/marsh';
import { NURSERY } from './factories/nursery';
import { POLLEN } from './factories/pollen';
import { PRISM } from './factories/prism';
import { RIM } from './factories/rim';
import { RUINS } from './factories/ruins';
import { VALE } from './factories/vale';
import { VIOLET } from './factories/violet';
import { glow, part, solid, type Builder, type Building } from './parts';
import { swirlTexture } from './textures';

export interface UnitModel {
  /** Modelul, cu cele două niveluri de detaliu. Stă pe sol în (0, 0, 0), cu fața spre +Z. */
  root: LOD;
  /** Înălțimea modelului: aici se agață eticheta și se termină zona de atingere. */
  height: number;
  /** Animațiile clădirii (inele, miez, lumini), pe timp; `level` crește cu stelele. */
  animate: (time: number) => void;
  /** Miezul nucleului: se umple cu stocul din depozit. */
  fill?: Mesh;
}

const STEEL = '#8b94ac';
const DARK = '#3a4157';
const STONE = '#6c6378';
const WHITE = '#c9cfdb';

/** Metalul nucleului și al Antenei, potrivit cu fabricile fiecărui sector. */
interface Metal {
  steel: string;
  dark: string;
  white: string;
}
const METALS: readonly Metal[] = [
  { steel: STEEL, dark: DARK, white: WHITE },
  { steel: '#8fb1c6', dark: '#2b4761', white: '#eaf4fb' },
  { steel: '#a8562e', dark: '#2c2e37', white: '#b1b7c3' },
  { steel: '#cf7d50', dark: '#43252f', white: '#e8294f' },
  { steel: '#e9b54c', dark: '#3a3670', white: '#f3e9d0' },
  { steel: '#f4a6c6', dark: '#6d5590', white: '#fff1de' },
  { steel: '#c78e42', dark: '#51391f', white: '#efdcb2' },
  { steel: '#8698ff', dark: '#1d2872', white: '#e6eaff' },
  { steel: '#8fd4ff', dark: '#6b77ad', white: '#ffffff' },
  { steel: '#f2c04c', dark: '#96763a', white: '#fffaf0' },
  { steel: '#a06cf0', dark: '#38215f', white: '#efe4ff' },
  { steel: '#8a5c34', dark: '#24402a', white: '#fff1d2' },
  { steel: '#ff9f8a', dark: '#1b3f72', white: '#f6f2ff' },
  { steel: '#c87a44', dark: '#4a2c22', white: '#ffeecb' },
  { steel: '#4e9a68', dark: '#143a42', white: '#fff3da' },
  { steel: '#ffb524', dark: '#5a3818', white: '#fff0c2' },
  { steel: '#2fc0b4', dark: '#1c4a60', white: '#fff2e6' },
  { steel: '#a87a44', dark: '#4a3018', white: '#fff6e0' },
];

/** Silueta de departe: o cutie cu culoarea clădirii și o lumină deasupra. */
function farModel(width: number, height: number, depth: number, light: string, dark: string): Group {
  const group = new Group();
  group.add(part(new BoxGeometry(width, height, depth), solid(dark), 0, height / 2, 0));
  group.add(part(new BoxGeometry(width * 0.5, height * 0.18, depth * 0.5), glow(light), 0, height * 0.8, 0));
  return group;
}

function withLod(detail: Object3D, far: Object3D): LOD {
  const lod = new LOD();
  lod.addLevel(detail, 0);
  lod.addLevel(far, LOD_DISTANCE);
  return lod;
}

/** Forja de rocă: cuptor de piatră legat cu fier, gura încinsă, coș. */
const rockForge: Builder = (light) => {
  const g = new Group();
  g.add(part(new CylinderGeometry(0.48, 0.52, 0.12, 12), solid(DARK), 0, 0.06, 0));
  const dome = part(new SphereGeometry(0.42, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), solid(STONE), 0, 0.12, 0);
  dome.scale.y = 0.95;
  g.add(dome);
  const band = part(new TorusGeometry(0.4, 0.035, 4, 18), solid(STEEL), 0, 0.26, 0);
  band.rotation.x = Math.PI / 2;
  g.add(band);
  const mouth = glow(light);
  g.add(part(new BoxGeometry(0.22, 0.22, 0.12), mouth, 0, 0.24, 0.36));
  g.add(part(new BoxGeometry(0.3, 0.06, 0.14), solid(DARK), 0, 0.37, 0.36));
  g.add(part(new CylinderGeometry(0.06, 0.075, 0.5, 8), solid(DARK), 0.2, 0.55, -0.12));
  g.add(part(new CylinderGeometry(0.09, 0.09, 0.05, 8), solid(STEEL), 0.2, 0.81, -0.12));
  g.add(part(new IcosahedronGeometry(0.09, 0), solid(STONE), -0.38, 0.06, 0.28));
  return {
    detail: g,
    height: 0.86,
    animate: (t) => {
      const flicker = 0.75 + 0.25 * Math.sin(t * 9) * Math.sin(t * 3.7);
      mouth.color.set(light).multiplyScalar(flicker + 0.25);
    },
  };
};

/** Topitoria solară: creuzet de aliaj topit, oglinzi albastre pe brațe. */
const solarSmelter: Builder = (light) => {
  const g = new Group();
  g.add(part(new BoxGeometry(0.72, 0.16, 0.72), solid(DARK), 0, 0.08, 0));
  g.add(part(new CylinderGeometry(0.2, 0.15, 0.26, 10), solid(STEEL), 0, 0.29, 0));
  const melt = glow(light);
  g.add(part(new CylinderGeometry(0.17, 0.17, 0.02, 10), melt, 0, 0.43, 0));
  const mirror = solid('#3f86d8', '#2a5fb0', 0.35);
  for (let i = 0; i < 3; i++) {
    const angle = (i / 3) * Math.PI * 2 + Math.PI / 6;
    const arm = new Group();
    arm.position.set(Math.cos(angle) * 0.3, 0.16, Math.sin(angle) * 0.3);
    arm.rotation.y = -angle;
    arm.add(part(new CylinderGeometry(0.018, 0.018, 0.42, 5), solid(STEEL), 0, 0.21, 0));
    const panel = part(new BoxGeometry(0.03, 0.26, 0.34), mirror, 0, 0.48, 0);
    panel.rotation.z = 0.55;
    arm.add(panel);
    g.add(arm);
  }
  const beam = part(new ConeGeometry(0.2, 0.5, 10, 1, true), glow(light, 0.22), 0, 0.68, 0);
  beam.rotation.x = Math.PI;
  g.add(beam);
  return {
    detail: g,
    height: 0.95,
    animate: (t) => {
      (beam.material as MeshBasicMaterial).opacity = 0.16 + 0.1 * Math.sin(t * 2.4);
    },
  };
};

/** Rafinăria ionică: două rezervoare și o coloană cu inele de ioni. */
const ionRefinery: Builder = (light) => {
  const g = new Group();
  g.add(part(new CylinderGeometry(0.48, 0.5, 0.08, 12), solid(DARK), 0, 0.04, 0));
  for (const x of [-0.27, 0.27]) {
    g.add(part(new CylinderGeometry(0.14, 0.14, 0.42, 10), solid(STEEL), x, 0.29, 0.05));
    g.add(part(new SphereGeometry(0.14, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2), solid(STEEL), x, 0.5, 0.05));
  }
  g.add(part(new CylinderGeometry(0.08, 0.11, 1.0, 8), solid(WHITE), 0, 0.54, -0.12));
  const rings: Mesh[] = [];
  for (const [i, y] of [0.36, 0.6, 0.84].entries()) {
    const ring = part(new TorusGeometry(0.17 - i * 0.02, 0.022, 4, 16), glow(light), 0, y, -0.12);
    ring.rotation.x = Math.PI / 2;
    rings.push(ring);
    g.add(ring);
  }
  return {
    detail: g,
    height: 1.08,
    animate: (t) => rings.forEach((ring, i) => ring.scale.setScalar(1 + 0.12 * Math.sin(t * 3 - i * 0.9))),
  };
};

/** Reactorul cu plasmă: dom alb, miez magenta, inel de plasmă. */
const plasmaReactor: Builder = (light) => {
  const g = new Group();
  g.add(part(new CylinderGeometry(0.46, 0.5, 0.12, 14), solid(DARK), 0, 0.06, 0));
  g.add(part(new SphereGeometry(0.36, 12, 7, 0, Math.PI * 2, 0, Math.PI / 2), solid(WHITE), 0, 0.12, 0));
  const core = part(new IcosahedronGeometry(0.12, 1), glow(light), 0, 0.5, 0);
  g.add(core);
  const torus = part(new TorusGeometry(0.47, 0.028, 5, 24), glow(light, 0.85), 0, 0.26, 0);
  torus.rotation.x = Math.PI / 2 - 0.25;
  g.add(torus);
  return {
    detail: g,
    height: 0.7,
    animate: (t) => {
      core.scale.setScalar(1 + 0.15 * Math.sin(t * 4));
      torus.rotation.z = t * 0.8;
    },
  };
};

/** Turnul gravitonic: turn ascuțit, inele care plutesc. */
const gravitonTower: Builder = (light) => {
  const g = new Group();
  g.add(part(new BoxGeometry(0.62, 0.12, 0.62), solid(DARK), 0, 0.06, 0));
  g.add(part(new CylinderGeometry(0.1, 0.25, 1.6, 8), solid('#4b4470'), 0, 0.92, 0));
  const tip = part(new OctahedronGeometry(0.12, 0), glow(light), 0, 1.86, 0);
  g.add(tip);
  const rings: Mesh[] = [];
  for (const [i, y] of [0.55, 1.0, 1.42].entries()) {
    const ring = part(new TorusGeometry(0.34 - i * 0.06, 0.03, 4, 20), glow(light), 0, y, 0);
    ring.rotation.x = Math.PI / 2;
    rings.push(ring);
    g.add(ring);
  }
  return {
    detail: g,
    height: 2.0,
    animate: (t) => {
      rings.forEach((ring, i) => {
        ring.position.y = [0.55, 1.0, 1.42][i] + 0.06 * Math.sin(t * 1.6 + i);
      });
      tip.rotation.y = t;
    },
  };
};

/** Matricea cuantică: un cub-rețea pe un soclu, cu un miez verde care se rotește. */
const quantumMatrix: Builder = (light) => {
  const g = new Group();
  g.add(part(new CylinderGeometry(0.3, 0.4, 0.26, 6), solid(DARK), 0, 0.13, 0));
  const cage = new Group();
  cage.position.y = 0.82;
  const edge = solid(STEEL);
  const s = 0.32;
  for (const a of [-s, s]) {
    for (const b of [-s, s]) {
      cage.add(part(new BoxGeometry(0.04, 2 * s, 0.04), edge, a, 0, b));
      cage.add(part(new BoxGeometry(2 * s, 0.04, 0.04), edge, 0, a, b));
      cage.add(part(new BoxGeometry(0.04, 0.04, 2 * s), edge, a, b, 0));
    }
  }
  cage.rotation.set(0.6, 0.78, 0);
  const core = part(new BoxGeometry(0.26, 0.26, 0.26), glow(light), 0, 0.82, 0);
  g.add(cage, core);
  return {
    detail: g,
    height: 1.32,
    animate: (t) => {
      core.rotation.set(t * 0.9, t * 1.3, 0);
      cage.rotation.y = 0.78 + t * 0.25;
    },
  };
};

/** Inima stelară: o stea captivă într-o cușcă de inele. */
const stellarHeart: Builder = (light) => {
  const g = new Group();
  g.add(part(new CylinderGeometry(0.24, 0.42, 0.36, 8), solid(DARK), 0, 0.18, 0));
  const star = part(new IcosahedronGeometry(0.24, 1), glow(light), 0, 0.95, 0);
  g.add(star);
  const rings: Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const ring = part(new TorusGeometry(0.42, 0.025, 4, 22), solid('#c9a85a', '#6b5520', 0.4), 0, 0.95, 0);
    ring.rotation.set((i * Math.PI) / 3, i * 0.9, 0);
    rings.push(ring);
    g.add(ring);
  }
  for (let i = 0; i < 3; i++) {
    const angle = (i / 3) * Math.PI * 2;
    const strut = part(new CylinderGeometry(0.02, 0.02, 0.55, 4), solid(STEEL), Math.cos(angle) * 0.3, 0.55, Math.sin(angle) * 0.3);
    strut.rotation.z = Math.cos(angle) * 0.35;
    strut.rotation.x = -Math.sin(angle) * 0.35;
    g.add(strut);
  }
  return {
    detail: g,
    height: 1.42,
    animate: (t) => {
      star.scale.setScalar(1 + 0.1 * Math.sin(t * 2.2));
      rings.forEach((ring, i) => (ring.rotation.y = i * 0.9 + t * (0.4 + i * 0.15)));
    },
  };
};

/** Poarta singularității: un inel în picioare, cu orizontul albastru în mijloc. */
const singularityGate: Builder = (light) => {
  const g = new Group();
  g.add(part(new BoxGeometry(0.92, 0.12, 0.42), solid(DARK), 0, 0.06, 0));
  for (const x of [-0.46, 0.46]) g.add(part(new BoxGeometry(0.12, 1.15, 0.2), solid(STEEL), x, 0.62, 0));
  const ring = part(new TorusGeometry(0.44, 0.06, 6, 26), solid(WHITE, '#2a3a66', 0.4), 0, 0.95, 0);
  g.add(ring);
  const horizon = part(new CircleGeometry(0.39, 26), new MeshBasicMaterial({ map: swirlTexture(), color: light, toneMapped: false, side: DoubleSide }), 0, 0.95, 0);
  g.add(horizon);
  return {
    detail: g,
    height: 1.45,
    animate: (t) => {
      horizon.rotation.z = -t * 1.4;
    },
  };
};

/** Nucleul coloniei: turnul care strânge tot, cu miezul de energie vizibil prin sticlă. */
const colonyCore = ({ steel: STEEL, dark: DARK, white: WHITE }: Metal): Building => {
  const g = new Group();
  const light = LIGHT.core;
  g.add(part(new CylinderGeometry(0.5, 0.56, 0.18, 12), solid(DARK), 0, 0.09, 0));
  g.add(part(new CylinderGeometry(0.34, 0.38, 0.22, 12), solid(STEEL), 0, 0.29, 0));
  // Sticla și miezul: miezul crește cu stocul din depozit.
  const fill = part(new CylinderGeometry(0.2, 0.2, 1, 12), glow(light), 0, 0.4, 0);
  fill.geometry.translate(0, 0.5, 0);
  fill.scale.y = 1.15;
  g.add(fill);
  g.add(part(new CylinderGeometry(0.27, 0.27, 1.2, 12, 1, true), new MeshLambertMaterial({ color: '#9fb2d8', transparent: true, opacity: 0.28, side: DoubleSide }), 0, 1.0, 0));
  for (let i = 0; i < 4; i++) {
    const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const fin = part(new BoxGeometry(0.05, 1.0, 0.3), solid(DARK), Math.cos(angle) * 0.34, 0.85, Math.sin(angle) * 0.34);
    fin.rotation.y = -angle;
    g.add(fin);
  }
  g.add(part(new CylinderGeometry(0.31, 0.27, 0.16, 12), solid(STEEL), 0, 1.66, 0));
  g.add(part(new ConeGeometry(0.16, 0.26, 10), solid(WHITE), 0, 1.87, 0));
  const beacon = part(new SphereGeometry(0.05, 8, 6), glow(light), 0, 2.03, 0);
  g.add(beacon);
  return {
    detail: g,
    height: 2.08,
    fill,
    animate: (t) => beacon.scale.setScalar(1 + 0.5 * Math.max(0, Math.sin(t * 3))),
  };
};

/** Antena: turn zăbrelit, antenă parabolică, lumină de semnal. */
const antenna = ({ steel: STEEL, dark: DARK, white: WHITE }: Metal): Building => {
  const g = new Group();
  g.add(part(new BoxGeometry(0.56, 0.16, 0.56), solid(DARK), 0, 0.08, 0));
  const leg = solid(STEEL);
  for (const [x, z] of [
    [-0.18, -0.18],
    [0.18, -0.18],
    [-0.18, 0.18],
    [0.18, 0.18],
  ]) {
    const beam = part(new CylinderGeometry(0.018, 0.024, 1.1, 5), leg, x * 0.6, 0.7, z * 0.6);
    beam.rotation.z = -x * 0.32;
    beam.rotation.x = z * 0.32;
    g.add(beam);
  }
  for (const y of [0.42, 0.72, 1.0]) {
    const ring = part(new TorusGeometry(0.16 - y * 0.08, 0.012, 3, 4), leg, 0, y, 0);
    ring.rotation.x = Math.PI / 2;
    ring.rotation.z = Math.PI / 4;
    g.add(ring);
  }
  const head = new Group();
  head.position.y = 1.28;
  const dish = part(new SphereGeometry(0.42, 14, 6, 0, Math.PI * 2, 0, 0.62), new MeshLambertMaterial({ color: '#dde4f2', side: DoubleSide, flatShading: true }), 0, 0, 0);
  dish.rotation.x = Math.PI;
  dish.position.y = 0.36;
  const tilt = new Group();
  tilt.rotation.x = -0.75;
  tilt.add(dish);
  tilt.add(part(new CylinderGeometry(0.012, 0.012, 0.36, 4), leg, 0, 0.18, 0));
  tilt.add(part(new SphereGeometry(0.045, 8, 6), solid(WHITE), 0, 0.02, 0));
  head.add(tilt);
  g.add(head);
  const beacon = part(new SphereGeometry(0.05, 8, 6), glow('#ff5a4a'), 0, 1.24, 0);
  g.add(beacon);
  return {
    detail: g,
    height: 1.75,
    animate: (t) => {
      head.rotation.y = Math.sin(t * 0.3) * 0.6;
      beacon.visible = Math.sin(t * 4) > 0;
    },
  };
};

/** Fabricile fiecărui sector, în ordinea deblocării (numele lor sunt în SECTOR_FACTORIES, din config.ts). */
const SECTOR_BUILDERS: readonly (readonly Builder[])[] = [
  [rockForge, solarSmelter, ionRefinery, plasmaReactor, gravitonTower, quantumMatrix, stellarHeart, singularityGate],
  FROST,
  IRON,
  CRIMSON,
  RIM,
  NURSERY,
  RUINS,
  HALLS,
  PRISM,
  DAWN,
  VIOLET,
  JUNGLE,
  CORAL_DEEP,
  HOLLOW,
  MARSH,
  POLLEN,
  VALE,
  GREAT_TREE,
];

function build(unit: UnitId, sector: number): Building {
  const metal = METALS[sector % METALS.length];
  if (unit === 'core') return colonyCore(metal);
  if (unit === ANTENNA) return antenna(metal);
  const index = FACTORIES.findIndex((factory) => factory.id === (unit as FactoryId));
  return SECTOR_BUILDERS[sector % SECTOR_BUILDERS.length][index](LIGHT[unit]);
}

/** Modelul unei unități în sectorul dat, cu silueta de departe (LOD). */
export function buildModel(unit: UnitId, sector: number): UnitModel {
  const { detail, height, animate, fill } = build(unit, sector);
  const far = farModel(0.7, height * 0.9, 0.7, LIGHT[unit], METALS[sector % METALS.length].dark);
  return { root: withLod(detail, far), height, animate, fill };
}

/** Materialul unei clădiri încă blocate: o siluetă stinsă, fără lumini. */
const DORMANT = new MeshLambertMaterial({ color: '#2a3048', emissive: '#070912', flatShading: true });
const DORMANT_GLASS = new MeshBasicMaterial({ color: '#1b2033', transparent: true, opacity: 0.5 });

/** Stinge sau aprinde o clădire: blocată, toate părțile ei devin o siluetă întunecată. */
export function setDormant(root: Object3D, dormant: boolean) {
  root.traverse((object) => {
    if (!(object instanceof Mesh)) return;
    if (!object.userData.material) object.userData.material = object.material;
    const original = object.userData.material as Material;
    object.material = dormant ? (original.transparent ? DORMANT_GLASS : DORMANT) : original;
  });
}
