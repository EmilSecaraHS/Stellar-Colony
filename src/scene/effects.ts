// Ce se mișcă pe asteroid: meteoriții de cules, portalul spre sectorul următor și producția pe conducte.
import {
  AdditiveBlending,
  CircleGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  Group,
  IcosahedronGeometry,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  PlaneGeometry,
  Quaternion,
  SphereGeometry,
  TorusGeometry,
  Vector3,
  type BufferAttribute,
  type CatmullRomCurve3,
  type PerspectiveCamera,
} from 'three';
import { CORE, FACTORIES, type FactoryId, type Owner } from '../data/balance';
import { perTask, type GameState, type Tasks } from '../game/engine';
import type { Decimal } from '../game/numbers';
import { LIGHT, METEORITE_LIGHT, PORTAL_LIGHT } from '../ui/factories';
import { formatRate } from '../ui/format';
import { PORTAL, ROUTES, type Point } from '../ui/mapLayout';
import { frameAt, toFlat } from './asteroid';
import { beamTexture, ringTexture, softDisc, swirlTexture, veinTexture } from './textures';
import { PIPE_HEIGHT, placeOnSurface, routeCurve } from './world';

const UP = new Vector3(0, 1, 0);
const easeOutBack = (t: number) => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2;
const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;

/** Pulsul glow-ului: un ciclu la 1,3 secunde, între 0 și 1. */
export const pulse = (time: number) => 0.5 + 0.5 * Math.sin((time * Math.PI * 2) / 1.3);

// ---------- meteoriții ----------

/** Cât poate avea un sector, cel mult (geometriile se fac o singură dată). */
const MAX_METEORITES = 32;
const FALL_SECONDS = 0.9;
const HARVEST_SECONDS = 0.45;

interface MeteoriteSlot {
  point: Point;
  /** Când a căzut pe asteroid (secunde), pentru animația căderii. */
  landed: number;
  /** Când a fost cules, pentru animația dispariției; null dacă e încă pe sol. */
  harvested: number | null;
  turn: Quaternion;
  size: number;
}

/**
 * Meteoriții: roci cu vine încinse, un inel pe sol și o rază de lumină, ca să se vadă de departe.
 * Toți se desenează dintr-o dată (instancing). Când balanța ajunge pentru următorul, strălucesc.
 */
export class MeteoriteField {
  readonly group = new Group();
  /** Sferele invizibile pe care le nimerește o atingere (mai mari decât roca). */
  readonly hits: InstancedMesh;
  private readonly rocks: InstancedMesh;
  private readonly rings: InstancedMesh;
  private readonly beams: InstancedMesh;
  private readonly rockMaterial: MeshLambertMaterial;
  private readonly ringMaterial: MeshBasicMaterial;
  private readonly beamMaterial: MeshBasicMaterial;
  private slots: MeteoriteSlot[] = [];
  private ready = false;
  private readonly matrix = new Matrix4();
  private readonly holder = { position: new Vector3(), quaternion: new Quaternion() };
  private readonly scale = new Vector3();

  constructor() {
    const rock = new IcosahedronGeometry(0.5, 1);
    // Roca nu e o sferă perfectă: vârfurile se împing puțin, la întâmplare, mereu la fel.
    const position = rock.getAttribute('position') as BufferAttribute;
    const p = new Vector3();
    for (let i = 0; i < position.count; i++) {
      p.fromBufferAttribute(position, i);
      const k = 0.82 + 0.3 * Math.abs(Math.sin(p.x * 12.9 + p.y * 7.3 + p.z * 4.1));
      position.setXYZ(i, p.x * k, p.y * k * 0.85, p.z * k);
    }
    rock.computeVertexNormals();
    this.rockMaterial = new MeshLambertMaterial({
      color: '#4d4459',
      emissive: METEORITE_LIGHT,
      emissiveMap: veinTexture(),
      emissiveIntensity: 0.45,
      flatShading: true,
    });
    this.rocks = new InstancedMesh(rock, this.rockMaterial, MAX_METEORITES);

    const ring = new PlaneGeometry(2.2, 2.2);
    ring.rotateX(-Math.PI / 2);
    this.ringMaterial = new MeshBasicMaterial({ map: ringTexture(), color: METEORITE_LIGHT, transparent: true, opacity: 0.35, blending: AdditiveBlending, depthWrite: false });
    this.rings = new InstancedMesh(ring, this.ringMaterial, MAX_METEORITES);

    const beam = new CylinderGeometry(0.12, 0.3, 6, 10, 1, true);
    beam.translate(0, 3, 0);
    this.beamMaterial = new MeshBasicMaterial({ map: beamTexture(), color: METEORITE_LIGHT, transparent: true, opacity: 0.18, blending: AdditiveBlending, depthWrite: false, side: DoubleSide });
    this.beams = new InstancedMesh(beam, this.beamMaterial, MAX_METEORITES);

    this.hits = new InstancedMesh(new SphereGeometry(0.95, 8, 6), new MeshBasicMaterial({ visible: false }), MAX_METEORITES);
    this.group.add(this.rings, this.beams, this.rocks, this.hits);
    for (const mesh of [this.rocks, this.rings, this.beams, this.hits]) {
      mesh.count = 0;
      mesh.frustumCulled = false;
    }
  }

  /** Locurile meteoriților sectorului; `fallAt` = momentul căderii (null: sunt deja pe sol). */
  place(spots: Point[], harvested: readonly number[], fallAt: number | null, time: number) {
    let seed = 7;
    const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    this.slots = spots.slice(0, MAX_METEORITES).map((point, i) => ({
      point,
      landed: fallAt === null ? -100 : fallAt + i * 0.12,
      harvested: harvested.includes(i) ? time - 100 : null,
      turn: new Quaternion().setFromAxisAngle(new Vector3(rand(), rand(), rand()).normalize(), rand() * Math.PI * 2),
      size: 0.85 + rand() * 0.4,
    }));
    for (const mesh of [this.rocks, this.rings, this.beams, this.hits]) mesh.count = this.slots.length;
    this.update(time, this.ready);
    this.hits.computeBoundingSphere();
  }

  clear() {
    this.slots = [];
    for (const mesh of [this.rocks, this.rings, this.beams, this.hits]) mesh.count = 0;
  }

  /** Meteoritul cules se ridică, se micșorează și dispare. */
  harvest(index: number, time: number) {
    const slot = this.slots[index];
    if (slot && slot.harvested === null) slot.harvested = time;
  }

  /** Locul unui meteorit pe hartă și dacă mai e pe sol. */
  slot(index: number): { point: Point; present: boolean } | null {
    const slot = this.slots[index];
    return slot ? { point: slot.point, present: slot.harvested === null } : null;
  }

  update(time: number, ready: boolean) {
    this.ready = ready;
    const glow = ready ? pulse(time) : 0;
    this.rockMaterial.emissiveIntensity = ready ? 0.9 + 1.1 * glow : 0.45;
    this.ringMaterial.opacity = ready ? 0.35 + 0.65 * glow : 0.28;
    this.beamMaterial.opacity = ready ? 0.22 + 0.3 * glow : 0.1;
    this.slots.forEach((slot, i) => {
      let height = 0;
      let size = slot.size;
      let ringSize = 1;
      const falling = time - slot.landed;
      if (falling < FALL_SECONDS) {
        const t = Math.max(falling, 0) / FALL_SECONDS;
        height = 9 * (1 - t) * (1 - t);
        ringSize = t;
      }
      if (slot.harvested !== null) {
        const t = (time - slot.harvested) / HARVEST_SECONDS;
        if (t >= 1) {
          size = 0;
          ringSize = 0;
        } else {
          height = t * 1.2;
          size *= 1 - easeOutCubic(t);
          ringSize = 1 + t * 1.5;
        }
      }
      placeOnSurface(this.holder, slot.point, 0.18 * size + height);
      this.matrix.compose(this.holder.position, this.holder.quaternion.clone().multiply(slot.turn), this.scale.setScalar(size));
      this.rocks.setMatrixAt(i, this.matrix);
      const visible = size > 0 ? 1 : 0;
      this.matrix.compose(this.holder.position, this.holder.quaternion, this.scale.setScalar(visible));
      this.hits.setMatrixAt(i, this.matrix);
      placeOnSurface(this.holder, slot.point, 0.03);
      this.matrix.compose(this.holder.position, this.holder.quaternion, this.scale.setScalar(ringSize * visible));
      this.rings.setMatrixAt(i, this.matrix);
      this.matrix.compose(this.holder.position, this.holder.quaternion, this.scale.setScalar(visible && falling >= FALL_SECONDS ? 1 : 0));
      this.beams.setMatrixAt(i, this.matrix);
    });
    for (const mesh of [this.rocks, this.rings, this.beams, this.hits]) mesh.instanceMatrix.needsUpdate = true;
  }
}

// ---------- portalul ----------

const OPEN_SECONDS = 0.9;

/** Portalul spre sectorul următor: un inel în picioare cu un vârtej, o rază de lumină și o undă pe sol la apariție. */
export class Portal {
  readonly group = new Group();
  /** Sfera invizibilă pe care o nimerește o atingere. */
  readonly hit: Mesh;
  private readonly body = new Group();
  private readonly disk: Mesh;
  private readonly beam: Mesh;
  private readonly shock: Mesh;
  private readonly glowRing: Mesh;
  private openedAt: number | null = null;

  constructor(facing: number) {
    placeOnSurface(this.group, PORTAL, 0, facing);
    const steel = new MeshLambertMaterial({ color: '#c3c9dc', emissive: '#3a2f7a', emissiveIntensity: 0.6, flatShading: true });
    const dark = new MeshLambertMaterial({ color: '#363c55', flatShading: true });
    this.body.add(new Mesh(new CylinderGeometry(1.1, 1.25, 0.16, 16), dark));
    for (const x of [-1.05, 1.05]) {
      const pylon = new Mesh(new CylinderGeometry(0.1, 0.16, 1.3, 6), dark);
      pylon.position.set(x, 0.65, 0);
      this.body.add(pylon);
    }
    const ring = new Mesh(new TorusGeometry(0.95, 0.12, 8, 40), steel);
    ring.position.y = 1.25;
    this.body.add(ring);
    this.glowRing = new Mesh(new TorusGeometry(0.95, 0.2, 8, 40), new MeshBasicMaterial({ color: PORTAL_LIGHT, transparent: true, opacity: 0.35, blending: AdditiveBlending, depthWrite: false }));
    this.glowRing.position.y = 1.25;
    this.body.add(this.glowRing);
    this.disk = new Mesh(
      new CircleGeometry(0.86, 40),
      new MeshBasicMaterial({ map: swirlTexture(), transparent: true, side: DoubleSide, toneMapped: false, depthWrite: false }),
    );
    this.disk.position.y = 1.25;
    this.body.add(this.disk);
    this.group.add(this.body);

    const beam = new CylinderGeometry(0.22, 0.62, 14, 16, 1, true);
    beam.translate(0, 7, 0);
    this.beam = new Mesh(beam, new MeshBasicMaterial({ map: beamTexture(), color: PORTAL_LIGHT, transparent: true, opacity: 0.3, blending: AdditiveBlending, depthWrite: false, side: DoubleSide }));
    this.group.add(this.beam);

    const shock = new PlaneGeometry(1, 1);
    shock.rotateX(-Math.PI / 2);
    this.shock = new Mesh(shock, new MeshBasicMaterial({ map: ringTexture(), color: '#c9c0ff', transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false }));
    this.shock.position.y = 0.05;
    this.group.add(this.shock);

    this.hit = new Mesh(new SphereGeometry(1.5, 10, 8), new MeshBasicMaterial({ visible: false }));
    this.hit.position.y = 1.2;
    this.group.add(this.hit);
    this.group.visible = false;
  }

  get isOpen() {
    return this.openedAt !== null;
  }

  /** Deschide portalul; cu `animate`, apare cu o undă de lumină care atrage privirea. */
  open(time: number, animate: boolean) {
    if (this.openedAt !== null) return;
    this.openedAt = animate ? time : time - 10;
    this.group.visible = true;
  }

  close() {
    this.openedAt = null;
    this.group.visible = false;
  }

  update(time: number) {
    if (this.openedAt === null) return;
    const t = Math.min((time - this.openedAt) / OPEN_SECONDS, 1);
    this.body.scale.setScalar(Math.max(easeOutBack(t), 0.001));
    const shock = Math.min((time - this.openedAt) / 1.2, 1);
    this.shock.scale.setScalar(0.5 + shock * 7);
    (this.shock.material as MeshBasicMaterial).opacity = shock < 1 ? 1 - shock : 0;
    const flash = Math.max(0, 1 - (time - this.openedAt) / 1.5);
    (this.beam.material as MeshBasicMaterial).opacity = 0.14 + 0.1 * pulse(time) + flash * 0.5;
    (this.glowRing.material as MeshBasicMaterial).opacity = 0.25 + 0.35 * pulse(time);
    this.disk.rotation.z = -time * 1.6;
  }
}

// ---------- producția pe conducte ----------

const SPEED = 2.2;
/** Pauza minimă între două valori de pe aceeași conductă; între timp, cantitățile se adună. */
const MIN_GAP_MS = 550;
/** Câte valori pot curge deodată: tot atâtea scântei și tot atâtea etichete în stratul de deasupra scenei. */
export const MAX_TOKENS = 40;
const RISE = 1.6;

/**
 * Stratul React Native de deasupra scenei, care arată valorile de pe conducte. Fiecare valoare are un loc
 * (`slot`, același cu al scânteii ei); poziția ei pe ecran se scrie la fiecare cadru în `Flows.positions`.
 */
export interface FlowChips {
  show(slot: number, text: string, color: string): void;
  hide(slot: number): void;
}

interface Token {
  curve: CatmullRomCurve3 | null;
  /** Pentru loturile nucleului: urcă drept în sus din vârful lui. */
  from: Vector3 | null;
  length: number;
  start: number;
  owner: Owner;
  slot: number;
}

/**
 * Producția care curge pe conducte: o scânteie colorată pe țeavă și valoarea ei deasupra, de la fiecare
 * fabrică spre nucleu; loturile eliberate de nucleu urcă din vârful lui. Valorile sunt etichete React Native
 * deasupra scenei, poziționate la fiecare cadru; scânteile se desenează toate dintr-o dată (instancing).
 */
export class Flows {
  /** Pozițiile valorilor pe ecran, câte trei numere pe loc: x, y (deasupra scânteii, în puncte) și vizibilitatea (0 sau 1). */
  readonly positions = new Array<number>(MAX_TOKENS * 3).fill(0);
  readonly sparks: InstancedMesh;
  private readonly routes: Record<FactoryId, CatmullRomCurve3>;
  private readonly tokens: Token[] = [];
  private readonly pending = new Map<Owner, Decimal>();
  private readonly lastSpawn = new Map<Owner, number>();
  private readonly freeSlots: number[] = [];
  private readonly matrix = new Matrix4();
  private readonly point = new Vector3();
  private readonly projected = new Vector3();
  private readonly hidden = new Matrix4().makeScale(0, 0, 0);

  constructor(
    private readonly chips: FlowChips,
    /** Vârful nucleului, unde pleacă loturile lui. */
    private readonly coreTop: Vector3,
    private readonly onArrive: (owner: Owner) => void,
  ) {
    this.routes = Object.fromEntries(FACTORIES.map((f) => [f.id, routeCurve(ROUTES[f.id].points, PIPE_HEIGHT + 0.14)])) as Record<FactoryId, CatmullRomCurve3>;
    this.sparks = new InstancedMesh(new SphereGeometry(0.075, 8, 6), new MeshBasicMaterial({ toneMapped: false }), MAX_TOKENS);
    this.sparks.frustumCulled = false;
    for (let i = MAX_TOKENS - 1; i >= 0; i--) {
      this.freeSlots.push(i);
      this.sparks.setMatrixAt(i, this.hidden);
      this.sparks.setColorAt(i, new Color('#ffffff'));
    }
  }

  private spawn(owner: Owner, amount: Decimal, now: number) {
    const total = this.pending.get(owner)?.plus(amount) ?? amount;
    if (this.freeSlots.length === 0 || now - (this.lastSpawn.get(owner) ?? -Infinity) < MIN_GAP_MS) {
      this.pending.set(owner, total);
      return;
    }
    this.pending.delete(owner);
    this.lastSpawn.set(owner, now);
    const slot = this.freeSlots.pop()!;
    this.chips.show(slot, formatRate(total), LIGHT[owner]);
    this.sparks.setColorAt(slot, new Color(LIGHT[owner]));
    if (this.sparks.instanceColor) this.sparks.instanceColor.needsUpdate = true;
    const curve = owner === CORE.id ? null : this.routes[owner];
    this.tokens.push({ curve, from: curve ? null : this.coreTop.clone(), length: curve ? curve.getLength() : RISE, start: now, owner, slot });
  }

  /** Ce s-a terminat de la actualizarea anterioară: ciclurile fabricilor și loturile nucleului. */
  onTasks(tasks: Tasks, earned: Decimal, state: GameState) {
    const now = performance.now();
    for (const factory of FACTORIES) {
      const count = tasks[factory.id];
      if (count) this.spawn(factory.id, perTask(state, factory.id).times(count), now);
    }
    if (tasks[CORE.id] && earned.gt(0)) this.spawn(CORE.id, earned, now);
  }

  update(now: number, camera: PerspectiveCamera, width: number, height: number, up: Vector3) {
    for (let i = this.tokens.length - 1; i >= 0; i--) {
      const token = this.tokens[i];
      // Momentul cadrului poate fi puțin înaintea celui în care a apărut valoarea: distanța nu coboară sub 0.
      const distance = Math.max(((now - token.start) / 1000) * SPEED, 0);
      if (distance >= token.length) {
        this.chips.hide(token.slot);
        this.positions[token.slot * 3 + 2] = 0;
        this.sparks.setMatrixAt(token.slot, this.hidden);
        this.freeSlots.push(token.slot);
        this.tokens.splice(i, 1);
        this.onArrive(token.owner);
        continue;
      }
      if (token.curve) token.curve.getPointAt(distance / token.length, this.point);
      else this.point.copy(token.from!).addScaledVector(up, distance);
      this.matrix.makeTranslation(this.point.x, this.point.y, this.point.z);
      this.sparks.setMatrixAt(token.slot, this.matrix);
      this.projected.copy(this.point).project(camera);
      const visible = this.projected.z < 1 && Math.abs(this.projected.x) < 1.2 && Math.abs(this.projected.y) < 1.2;
      // Valoarea stă deasupra scânteii, centrată pe ea (stratul o ridică cu toată înălțimea ei).
      const at = token.slot * 3;
      this.positions[at] = ((this.projected.x + 1) / 2) * width;
      this.positions[at + 1] = ((1 - this.projected.y) / 2) * height - 10;
      this.positions[at + 2] = visible ? 1 : 0;
    }
    this.sparks.instanceMatrix.needsUpdate = true;
  }

  dispose() {
    for (const token of this.tokens) this.chips.hide(token.slot);
    this.tokens.length = 0;
  }
}

/** O rază de lumină între două puncte (de la nucleu la Antenă). */
export function beamBetween(from: Vector3, to: Vector3, color: string): Mesh {
  const length = from.distanceTo(to);
  const geometry = new CylinderGeometry(0.05, 0.05, length, 8, 1, true);
  geometry.translate(0, length / 2, 0);
  const mesh = new Mesh(geometry, new MeshBasicMaterial({ color, transparent: true, opacity: 0.55, blending: AdditiveBlending, depthWrite: false }));
  mesh.position.copy(from);
  mesh.quaternion.setFromUnitVectors(UP, to.clone().sub(from).normalize());
  return mesh;
}

/** Umbra simplă de sub o clădire: un disc întunecat, moale, pe sol. */
export function blobShadow(point: Point, size: number): Mesh {
  const geometry = new PlaneGeometry(size, size);
  geometry.rotateX(-Math.PI / 2);
  const mesh = new Mesh(geometry, new MeshBasicMaterial({ map: softDisc(), color: '#000000', transparent: true, opacity: 0.55, depthWrite: false }));
  placeOnSurface(mesh, point, 0.035);
  return mesh;
}

/** Verticala locului dintr-un punct al hărții. */
export const upAt = (point: Point) => {
  const { u, v } = toFlat(point);
  return frameAt(u, v).up;
};
