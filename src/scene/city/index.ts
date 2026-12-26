// Orașul din spatele coloniei, în 3D: dealul cu terase și cele douăsprezece bucăți ale lui. Cele stinse sunt siluete
// întunecate, cu muchiile luminate slab; când jucătorul aprinde una, ea prinde culoare, iar ferestrele se aprind.
import {
  AdditiveBlending,
  BoxGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  InstancedMesh,
  LineBasicMaterial,
  LineSegments,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  Object3D,
  Quaternion,
  TorusGeometry,
  Vector3,
} from 'three';
import { LOTS_PER_CITY } from '../../data/balance';
import { isLit, LANDMARK, litIn, lotId } from '../../game/city';
import type { GameState } from '../../game/engine';
import { lotTarget } from '../../ui/targets';
import type { Job, JobQueue } from '../jobs';
import { ball, MOSAIC, solid, tinted, tube } from '../parts';
import { disposePiece, puffs, seeded } from '../scenery/kit';
import { lookOf } from '../sectors';
import { placeOnSurface } from '../world';
import type { Moving } from './block';
import { CITY_HEIGHT, CITY_POINT, CITY_TURN, LOT_SIZE, LOT_SPOTS, TERRACES } from './layout';
import { buildLot, cityLookOf } from './plan';

/** Cât ține aprinderea unei bucăți (secunde). */
const RISE = 1.5;
/** O bucată mai aproape de atât de cameră se ascunde, ca să nu intre camera în ea. */
const HIDE_WITHIN = 1.5;
/** Câte luminițe zboară între cartiere, când orașul e aprins tot. */
const TRAFFIC = 16;

interface Lot {
  id: number;
  group: Group;
  body: Mesh;
  lights: Mesh<Mesh['geometry'], MeshBasicMaterial>;
  edges: LineSegments<LineSegments['geometry'], LineBasicMaterial>;
  proxy: Mesh;
  moving: { group: Group; animate: Moving['animate'] } | null;
  lit: boolean;
  /** Când a început aprinderea; null dacă e gata sau n-a început. */
  since: number | null;
}

const lightMaterial = () =>
  new MeshBasicMaterial({ vertexColors: true, transparent: true, toneMapped: false, side: DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });

export class City {
  readonly group = new Group();
  private local = new Group();
  private lots: Lot[] = [];
  private city = -1;
  private state: Pick<GameState, 'lots'> = { lots: [] };
  private readonly dark = new MeshLambertMaterial({ flatShading: true });
  private readonly burst: { group: Group; ring: Mesh<TorusGeometry, MeshBasicMaterial>; column: Mesh<CylinderGeometry, MeshBasicMaterial>; since: number | null };
  private rims: Mesh<Mesh['geometry'], MeshBasicMaterial> | null = null;
  private traffic: InstancedMesh | null = null;
  private sparks: ReturnType<typeof puffs> | null = null;

  constructor(private readonly jobs: JobQueue) {
    this.group.name = 'city';
    placeOnSurface(this.group, CITY_POINT, 0, CITY_TURN);
    this.group.updateMatrixWorld(true);
    this.anchor = new Vector3(0, CITY_HEIGHT, LOT_SPOTS[LANDMARK].z).applyMatrix4(this.group.matrixWorld);
    // Lumina care țâșnește când se aprinde o bucată.
    const flash = (vertexColors = false) => new MeshBasicMaterial({ vertexColors, transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, side: DoubleSide, toneMapped: false });
    const ring = new Mesh(new TorusGeometry(0.62, 0.03, 4, 28), flash());
    ring.rotation.x = Math.PI / 2;
    // Coloana se stinge spre vârf: culoarea ei din vârfuri scade până la negru, care la lumină adunată nu se vede.
    const beam = new CylinderGeometry(0.5, 0.62, 3.4, 20, 1, true);
    const height = beam.getAttribute('position');
    beam.setAttribute('color', new Float32BufferAttribute(Array.from({ length: height.count * 3 }, (_, i) => (height.getY(Math.floor(i / 3)) < 0 ? 1 : 0)), 3));
    const column = new Mesh(beam, flash(true));
    column.position.y = 1.7;
    const group = new Group();
    group.visible = false;
    group.add(ring, column);
    this.burst = { group, ring, column, since: null };
    this.group.add(this.local, group);
  }

  /** Zonele de atingere ale bucăților. */
  get hits(): Object3D[] {
    return this.lots.map((lot) => lot.proxy);
  }

  /** Câte bucăți se văd aprinse: cu pereții colorați, cu ferestre și fără contur. */
  get litCount() {
    return this.lots.filter(({ body, lights, edges }) => body.material === MOSAIC && lights.visible && !edges.visible).length;
  }

  /** Unde se agață eticheta orașului: deasupra monumentului. */
  readonly anchor: Vector3;

  /** Zona de atingere a unei bucăți din orașul care se vede acum; null dacă nu e construită încă. */
  proxyOf(id: number): Mesh | null {
    return this.lots.find((lot) => lot.id === id)?.proxy ?? null;
  }

  /** Arată orașul unei lumi, cu bucățile aprinse până acum. `time` = se văd aprinderile noi; null = apar gata aprinse. */
  set(city: number, state: Pick<GameState, 'lots'>, time: number | null) {
    const before = this.state;
    this.state = state;
    if (city !== this.city) {
      this.use(city);
      return;
    }
    if (before.lots === state.lots) return;
    for (const lot of this.lots) this.light(lot, isLit(state, lot.id), time);
  }

  private use(city: number) {
    this.city = city;
    this.jobs.drop((key) => key.startsWith('city-'));
    disposePiece(this.local);
    this.group.remove(this.local);
    this.local = new Group();
    this.group.add(this.local);
    this.lots = [];
    this.rims = null;
    this.traffic = null;
    this.sparks = null;
    this.burst.group.visible = false;
    this.burst.since = null;
    const { ground, space } = lookOf(city);
    this.dark.color.set(ground.dark).multiplyScalar(0.62).lerp(new Color(space), 0.25);
    this.jobs.add(`city-${city}`, this.build(city), () => {}, 0);
  }

  /** Construiește orașul, câte o bucată pe cadru. */
  private *build(city: number): Job<void> {
    this.addHill(city);
    yield;
    // Întâi monumentul și turnurile din spate: se văd primele la orizont.
    for (let slot = LOTS_PER_CITY - 1; slot >= 0; slot--) {
      this.addLot(city, slot);
      yield;
    }
    this.addLife(city);
  }

  private addHill(city: number) {
    const { ground, rock } = lookOf(city);
    const rand = seeded(7 + city);
    const parts = TERRACES.flatMap(({ z, rx, rz, top }) => {
      const slope = tube(solid(rock), 1, 1.07, top + 0.9, 0, -0.9, 0, 30);
      const at = slope.geometry.getAttribute('position');
      // Marginea nu e perfect rotundă: e un deal, nu o farfurie.
      const wobble = Array.from({ length: 31 }, () => 1 + (rand() - 0.5) * 0.045);
      wobble[30] = wobble[0];
      for (let k = 0; k < at.count; k++) {
        const angle = Math.atan2(at.getX(k), at.getZ(k));
        const w = wobble[Math.round(((angle + Math.PI) / (Math.PI * 2)) * 30)];
        at.setXYZ(k, at.getX(k) * w * rx, at.getY(k), at.getZ(k) * w * rz);
      }
      slope.position.z = z;
      const floor = tube(solid(ground.light), 0.955, 0.955, 0.02, 0, top - 0.004, z, 30);
      floor.scale.set(rx, 1, rz);
      const path = tube(solid(ground.dust), 0.985, 0.985, 0.012, 0, top - 0.004, z, 30);
      path.scale.set(rx, 1, rz);
      return [slope, path, floor];
    });
    const hill = new Mesh(tinted(parts), MOSAIC);
    this.local.add(hill);

    // Luminile de pe marginea teraselor: se aprind odată cu prima bucată și cresc cu orașul.
    const look = cityLookOf(city);
    const lamps = TERRACES.flatMap(({ z, rx, rz, top }) =>
      Array.from({ length: 22 }, (_, k) => {
        const angle = (k / 22) * Math.PI * 2;
        return ball(solid(look.lights[k % look.lights.length]), 0.032, Math.sin(angle) * rx * 0.965, top + 0.05, z + Math.cos(angle) * rz * 0.965, 0);
      }),
    );
    this.rims = new Mesh(tinted(lamps), lightMaterial());
    this.rims.visible = false;
    this.local.add(this.rims);
  }

  private addLot(city: number, slot: number) {
    const spot = LOT_SPOTS[slot];
    const { block, moving } = buildLot(city, slot);
    const { body: walls, lights: lamps, edges: lines } = block.build();
    const group = new Group();
    group.position.set(spot.x, spot.y, spot.z);
    group.rotation.y = spot.turn;
    const body = new Mesh(walls, this.dark);
    const lights = new Mesh(lamps, lightMaterial());
    const edges = new LineSegments(lines, new LineBasicMaterial({ color: cityLookOf(city).glow, transparent: true, opacity: 0.3, depthWrite: false }));
    group.add(body, lights, edges);
    walls.computeBoundingBox();
    const height = walls.boundingBox!.max.y;
    let alive: Lot['moving'] = null;
    if (moving) {
      const part = new Group();
      part.position.set(...moving.at);
      if (moving.body) part.add(new Mesh(tinted(moving.body), MOSAIC));
      if (moving.lights) part.add(new Mesh(tinted(moving.lights), lightMaterial()));
      // Monumentul stă pe parcelă, deci și partea lui care se mișcă.
      const base = new Group();
      base.position.y = 0.05;
      base.add(part);
      group.add(base);
      alive = { group: part, animate: moving.animate };
    }
    // Zona de atingere: parcela și tot ce e pe ea.
    const reach = new BoxGeometry(LOT_SIZE, height, LOT_SIZE).translate(0, height / 2, 0);
    const proxy = new Mesh(reach, new MeshBasicMaterial({ visible: false }));
    proxy.userData.target = lotTarget(lotId(city, slot));
    group.add(proxy);
    this.local.add(group);
    this.group.updateMatrixWorld(true);
    const id = lotId(city, slot);
    const lit = isLit(this.state, id);
    // `light` schimbă doar ce e altfel decât înainte: bucata pornește invers, ca să primească toată înfățișarea ei.
    const lot: Lot = { id, group, body, lights, edges, proxy, moving: alive, lit: !lit, since: null };
    this.lots.push(lot);
    this.light(lot, lit, null);
  }

  /** Luminițele care zboară între cartiere și artificiile unui oraș întreg. */
  private addLife(city: number) {
    const look = cityLookOf(city);
    const traffic = new InstancedMesh(new BoxGeometry(0.1, 0.03, 0.035), new MeshBasicMaterial({ toneMapped: false }), TRAFFIC);
    const color = new Color();
    for (let i = 0; i < TRAFFIC; i++) traffic.setColorAt(i, color.set(look.lights[i % look.lights.length]));
    traffic.frustumCulled = false;
    traffic.count = 0;
    this.traffic = traffic;
    this.sparks = puffs({
      count: 70,
      colors: [...look.lights, look.glow],
      size: 0.11,
      seconds: 1.9,
      opacity: 0.95,
      light: true,
      burst: { every: 7, lasts: 0.35 },
      move: (at, life, a, b) => {
        const turn = a * Math.PI * 2;
        const out = Math.sqrt(life) * (0.5 + b * 1.5);
        at.set(Math.sin(turn) * out, LOT_SPOTS[LANDMARK].y + 2.6 + Math.sqrt(life) * (0.5 + 1.1 * Math.abs(Math.cos(b * 9))) - life * life * 1.3, -1.25 + Math.cos(turn) * out);
      },
    });
    this.sparks.points.visible = false;
    this.local.add(traffic, this.sparks.points);
  }

  private light(lot: Lot, lit: boolean, time: number | null) {
    if (lit === lot.lit) return;
    lot.lit = lit;
    lot.body.material = lit ? MOSAIC : this.dark;
    lot.lights.visible = lit;
    lot.edges.visible = !lit;
    if (lot.moving) lot.moving.group.visible = lit;
    lot.group.scale.set(1, 1, 1);
    lot.lights.material.opacity = 1;
    lot.since = lit ? time : null;
    if (!lit || time === null) return;
    const glow = cityLookOf(this.city).glow;
    this.burst.since = time;
    this.burst.group.position.copy(lot.group.position);
    this.burst.ring.material.color.set(glow);
    this.burst.column.material.color.set(glow);
  }

  update(time: number, camera: Vector3, { ready, selected }: { ready: (id: number) => boolean; selected: number | null }) {
    const lit = litIn(this.state, this.city);
    const beat = 0.5 + 0.5 * Math.sin(time * 3.2);
    for (const lot of this.lots) {
      const { group, edges, lights, moving } = lot;
      group.visible = camera.distanceTo(WORLD.setFromMatrixPosition(group.matrixWorld)) > HIDE_WITHIN;
      if (!lot.lit) {
        const chosen = selected === lot.id;
        edges.material.opacity = chosen ? 0.75 + 0.25 * beat : ready(lot.id) ? 0.4 + 0.35 * beat : 0.32;
        continue;
      }
      moving?.animate(moving.group, time);
      if (lot.since === null) continue;
      const t = (time - lot.since) / RISE;
      if (t >= 1) {
        lot.since = null;
        group.scale.set(1, 1, 1);
        lights.material.opacity = 1;
        continue;
      }
      // Clădirile sar în sus, iar luminile pâlpâie până prind.
      group.scale.y = 1 - 0.45 * Math.exp(-6 * t) * Math.cos(14 * t);
      const catching = t < 0.55 && Math.sin(t * 71) * Math.sin(t * 43) < 0.1;
      lights.material.opacity = Math.min(Math.max((t - 0.08) * 2.6, 0), 1) * (catching ? 0.35 : 1);
    }
    this.animateBurst(time);
    if (this.rims) {
      this.rims.visible = lit > 0;
      this.rims.material.opacity = 0.35 + (0.65 * lit) / LOTS_PER_CITY;
    }
    this.animateTraffic(time, lit);
    if (this.sparks) {
      this.sparks.points.visible = lit === LOTS_PER_CITY;
      if (this.sparks.points.visible) this.sparks.animate(time);
    }
  }

  private animateBurst(time: number) {
    const { group, ring, column, since } = this.burst;
    const t = since === null ? 1 : (time - since) / RISE;
    group.visible = t >= 0 && t < 1;
    if (!group.visible) return;
    ring.scale.setScalar(0.6 + 1.5 * Math.sqrt(t));
    ring.material.opacity = (1 - t) ** 1.5;
    column.scale.set(1 - 0.7 * t, 0.3 + 0.9 * Math.min(t * 3, 1), 1 - 0.7 * t);
    column.material.opacity = 0.7 * (1 - t) ** 2;
  }

  private animateTraffic(time: number, lit: number) {
    if (!this.traffic) return;
    const count = Math.round((lit / LOTS_PER_CITY) * TRAFFIC);
    this.traffic.count = count;
    for (let i = 0; i < count; i++) {
      // Fiecare zboară pe ovalul lui, în jurul dealului sau printre turnuri.
      const wide = 1.5 + (i % 5) * 0.5;
      const way = i % 2 ? 1 : -1;
      const turn = way * time * (0.5 - (i % 5) * 0.06) + i * 2.4;
      AT.set(Math.sin(turn) * wide, 1.5 + (i % 4) * 0.55 + 0.12 * Math.sin(time * 0.9 + i), -0.5 + Math.cos(turn) * wide * 0.62);
      SPIN.setFromAxisAngle(UP, turn + (way > 0 ? 0 : Math.PI));
      this.traffic.setMatrixAt(i, MATRIX.compose(AT, SPIN, ONE));
    }
    this.traffic.instanceMatrix.needsUpdate = true;
  }
}

const WORLD = new Vector3();
const AT = new Vector3();
const UP = new Vector3(0, 1, 0);
const ONE = new Vector3(1, 1, 1);
const SPIN = new Quaternion();
const MATRIX = new Matrix4();
