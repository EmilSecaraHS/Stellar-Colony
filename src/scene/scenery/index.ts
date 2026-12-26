// Fundalul viu al fiecărui sector: scene mari pe sol, la orizont, lucruri care plutesc sau trec pe cer și ce zboară
// prin aer. Scenele sunt descrise în seasonOne.ts, seasonTwo.ts și seasonThree.ts; aici se așază și se animă.
import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, Group, InstancedMesh, MeshLambertMaterial, NormalBlending, Object3D, OctahedronGeometry, Points, PointsMaterial, Vector3 } from 'three';
import { R, surfacePoint, type Flat } from '../asteroid';
import type { Job, JobQueue } from '../jobs';
import { clearOfFog } from '../parts';
import { softDisc } from '../textures';
import { placeOnSurface } from '../world';
import { disposePiece, POINT_SCALE, seeded, type AirLook, type Hang, type Pass, type Piece, type SceneryLook } from './kit';
import { SEASON_ONE } from './seasonOne';
import { SEASON_THREE } from './seasonThree';
import { SEASON_TWO } from './seasonTwo';
import { LAND_REACH, LAND_SPOTS, landPoint } from './spots';

export const SCENERY: readonly SceneryLook[] = [...SEASON_ONE, ...SEASON_TWO, ...SEASON_THREE];
export const sceneryOf = (sector: number) => SCENERY[sector % SCENERY.length];

/** De unde se uită camera: locul ei, punctul privit și cu câte grade e rotită față de pornire (spre stânga = plus). */
export interface View {
  camera: Vector3;
  focus: Flat;
  turn: number;
  distance: number;
}

/** Locul de pe cer al unui punct al ecranului de la pornire, rotit pe orizont cu `turn` grade. */
export type SkyPlace = (at: readonly [number, number], distance: number, turn?: number) => Vector3;

/** Cât de departe plutesc lucrurile de pe cer: dincolo de cea mai depărtată cameră, dar în fața planetelor. */
const SKY_AT = 170;
const PASS_SPAN = 72;
/** Mai aproape de atât, o scenă de pe sol se ascunde, ca să nu intre camera în ea. */
const HIDE_WITHIN = LAND_REACH + 0.9;

type Live = (time: number, view: View) => void;

export class Scenery {
  readonly group = new Group();
  private local = new Group();
  private live: Live[] = [];
  /** Momentul intrării în sector: de atunci se numără trecerile pe cer. */
  private since: number | null = null;

  constructor(
    private readonly jobs: JobQueue,
    private readonly place: SkyPlace,
    private readonly from: Vector3,
  ) {
    this.group.name = 'scenery';
    this.group.add(this.local);
  }

  /** Pune fundalul sectorului dat; scenele se construiesc câte una pe cadru, ca jocul să nu se oprească. */
  use(sector: number) {
    this.jobs.drop((key) => key.startsWith('scenery-'));
    disposePiece(this.local);
    this.group.remove(this.local);
    this.local = new Group();
    this.group.add(this.local);
    this.live = [];
    this.since = null;
    this.jobs.add(`scenery-${sector}`, this.build(sceneryOf(sector)), () => {}, 1);
  }

  private *build({ land, hang, pass, air }: SceneryLook): Job<void> {
    this.addAir(air);
    for (let i = 0; i < LAND_SPOTS.length; i++) {
      this.addLand(land[i % land.length](), i);
      yield;
    }
    for (const look of hang) {
      this.addHang(look);
      yield;
    }
    for (const look of pass) {
      this.addPass(look);
      yield;
    }
  }

  private addLand({ root, animate }: Piece, index: number) {
    const spot = LAND_SPOTS[index];
    // Cu fața spre colonie.
    placeOnSurface(root, landPoint(spot), 0, Math.atan2(-spot.u, -spot.v));
    root.scale.setScalar(spot.size);
    scalePoints(root, spot.size);
    this.local.add(root);
    const middle = surfacePoint(spot.u, spot.v, 1.2);
    this.live.push((time, { camera }) => {
      root.visible = camera.distanceTo(middle) > HIDE_WITHIN;
      if (root.visible) animate?.(time + index * 1.7);
    });
  }

  /** Un lucru de pe cer, întors spre privirea de la pornire; întoarce suportul lui și modelul dinăuntru. */
  private float({ root }: Piece, size: number) {
    clearOfFog(root);
    root.scale.setScalar(size);
    scalePoints(root, size);
    const holder = new Group();
    holder.add(root);
    this.local.add(holder);
    return holder;
  }

  private addHang({ make, at, turn = 0, size, far = SKY_AT, bob = 0, spin = 0, yaw = 0 }: Hang) {
    const made = make();
    const holder = this.float(made, size);
    holder.position.copy(this.place(at, far, turn));
    holder.lookAt(this.from);
    const { root, animate } = made;
    const phase = turn * 0.13;
    this.live.push((time) => {
      root.position.y = Math.sin(time * 0.35 + phase) * bob * size;
      root.rotation.y = yaw + time * spin;
      animate?.(time + phase);
    });
  }

  private addPass({ make, y, size, far = SKY_AT, seconds, every, delay, span = PASS_SPAN, back = false }: Pass) {
    const made = make();
    const holder = this.float(made, size);
    holder.visible = false;
    // Modelul are propria legănare (rotația rădăcinii), deci întoarcerea o face un grup din afara lui.
    const heading = new Group();
    holder.add(heading);
    heading.add(made.root);
    let round = -1;
    let middle = 0;
    this.live.push((time, view) => {
      const t = time - (this.since ?? time) - delay;
      const now = Math.floor(t / every);
      const along = (t - now * every) / seconds;
      holder.visible = t >= 0 && along <= 1;
      if (!holder.visible) return;
      if (now !== round) {
        // Trece prin dreptul locului spre care se uită jucătorul acum.
        round = now;
        middle = view.turn;
      }
      const side = (along - 0.5) * span * (back ? -1 : 1);
      holder.position.copy(this.place([0, y[0] + (y[1] - y[0]) * along], far, middle - side));
      holder.lookAt(this.from);
      const climb = Math.atan2((y[1] - y[0]) * 0.36, (span * Math.PI) / 180);
      heading.rotation.set(0, (back ? Math.PI : 0) + (back ? -0.3 : 0.3), climb);
      made.animate?.(time);
    });
  }

  private addAir(look: AirLook) {
    const air = createAir(look);
    this.local.add(air.object);
    this.live.push((time, view) => air.update(time, view));
  }

  update(time: number, view: View) {
    this.since ??= time;
    for (const step of this.live) step(time, view);
  }
}

/** Punctele nu cresc odată cu grupul lor: mărimea lor se schimbă aici. */
function scalePoints(root: Object3D, size: number) {
  root.traverse((object) => {
    if (object instanceof Points) (object.material as PointsMaterial).size *= size;
  });
}

// ---------- aerul ----------

/** Cutia de aer din jurul privirii: jumătatea laturii și înălțimea (unități). */
const AIR_HALF = 10;
const AIR_HEIGHT = 7.5;
/** De mai departe de atât, bucățile din aer nu se mai văd. */
const AIR_UNTIL = 34;

const smooth = (from: number, to: number, x: number) => {
  const t = Math.min(Math.max((x - from) / (to - from), 0), 1);
  return t * t * (3 - 2 * t);
};
const wrap = (value: number, size: number) => ((value % size) + size) % size;

/**
 * Ce plutește prin aer. Bucățile stau pe loc în lume și se repetă din cutie în cutie, deci harta se poate plimba la
 * nesfârșit printre ele; spre marginea cutiei și lângă cameră se sting.
 */
function createAir({ shape, colors, count, size, wind, sway, opacity, light, blink }: AirLook) {
  const rand = seeded(53);
  const bits = Array.from({ length: count }, () => ({ x: rand() * 2 * AIR_HALF, y: rand() * AIR_HEIGHT, z: rand() * 2 * AIR_HALF, phase: rand() * 40, size: 0.6 + rand() * 0.8 }));
  const shades = colors.map((css) => new Color(css));
  const at = new Vector3();
  const middle = new Vector3();

  /** Mută bucata `i` și întoarce cât de tare se vede (0 … 1). */
  const step = (i: number, time: number, { camera }: View) => {
    const bit = bits[i];
    const t = time + bit.phase;
    const y = wrap(bit.y + time * wind[1] * bit.size, AIR_HEIGHT);
    const x = wrap(bit.x + time * wind[0] - middle.x + Math.sin(t * 0.7) * sway, 2 * AIR_HALF) - AIR_HALF;
    const z = wrap(bit.z + time * wind[2] - middle.z + Math.cos(t * 0.6) * sway, 2 * AIR_HALF) - AIR_HALF;
    // Aerul urmează curbura asteroidului.
    const reach = Math.min(Math.hypot(middle.x + x, middle.z + z), R * 0.95);
    at.set(middle.x + x, Math.sqrt(R * R - reach * reach) - R + 0.15 + y, middle.z + z);
    const edge = 1 - smooth(0.72, 1, Math.max(Math.abs(x), Math.abs(z)) / AIR_HALF);
    const ends = smooth(0, 0.8, y) * (1 - smooth(AIR_HEIGHT - 1.6, AIR_HEIGHT, y));
    const near = smooth(1.5, 4, at.distanceTo(camera));
    const wink = blink ? Math.max(0, Math.sin((t / blink) * Math.PI * 2)) ** 2 : 1;
    return edge * ends * near * wink;
  };
  const center = ({ focus, distance }: View) => {
    surfacePoint(focus.u, focus.v, 0, middle);
    return distance < AIR_UNTIL;
  };

  if (shape === 'leaf') {
    const mesh = new InstancedMesh(
      new OctahedronGeometry(1, 0).scale(size * 0.45, size, size * 0.06),
      new MeshLambertMaterial({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: light ? 0.25 : 0.05, flatShading: true }),
      count,
    );
    bits.forEach((_, i) => mesh.setColorAt(i, shades[i % shades.length]));
    mesh.frustumCulled = false;
    const holder = new Object3D();
    return {
      object: mesh,
      update(time: number, view: View) {
        mesh.visible = center(view);
        if (!mesh.visible) return;
        bits.forEach((bit, i) => {
          const seen = step(i, time, view);
          const t = time + bit.phase;
          holder.position.copy(at);
          holder.rotation.set(t * 0.9, t * 0.7, Math.sin(t) * 0.9);
          holder.scale.setScalar(Math.max(seen * bit.size, 0.0001));
          holder.updateMatrix();
          mesh.setMatrixAt(i, holder.matrix);
        });
        mesh.instanceMatrix.needsUpdate = true;
      },
    };
  }

  const positions = new BufferAttribute(new Float32Array(count * 3), 3);
  const tints = new BufferAttribute(new Float32Array(count * 4), 4);
  bits.forEach((_, i) => {
    const { r, g, b } = shades[i % shades.length];
    tints.setXYZW(i, r, g, b, 0);
  });
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', positions);
  geometry.setAttribute('color', tints);
  const points = new Points(
    geometry,
    new PointsMaterial({ map: softDisc(), vertexColors: true, transparent: true, depthWrite: false, size: size * 2 * POINT_SCALE, blending: light ? AdditiveBlending : NormalBlending }),
  );
  points.frustumCulled = false;
  return {
    object: points,
    update(time: number, view: View) {
      points.visible = center(view);
      if (!points.visible) return;
      for (let i = 0; i < count; i++) {
        const seen = step(i, time, view);
        positions.setXYZ(i, at.x, at.y, at.z);
        tints.setW(i, seen * opacity);
      }
      positions.needsUpdate = true;
      tints.needsUpdate = true;
    },
  };
}
