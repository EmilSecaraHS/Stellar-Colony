// Agenții de pe hartă: câte un roboțel lângă fiecare clădire care are agent. Se plimbă în fața ei cât lucrează,
// sare când cumpără un nivel și stă pe loc, cu ochii stinși, când e oprit. Toți se desenează din trei bucăți
// (instancing): corpul, luminile și echipamentul, care se schimbă la fiecare sector.
import {
  Color,
  Float32BufferAttribute,
  Group,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  MeshLambertMaterial,
  Quaternion,
  Vector3,
  type BufferGeometry,
  type Mesh,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { OWNERS, type GameState } from '../game/engine';
import { LIGHT } from '../ui/factories';
import type { Point } from '../ui/mapLayout';
import type { Owner } from '../data/balance';
import { agentGearOf, type AgentGear } from './sectors';
import { around, ball, box, cone, dome, hoop, leaf, petal, ring, solid, squash, strut, tube, turned } from './parts';
import { placeOnSurface } from './world';

/** Mai mari decât ar cere scara clădirilor, ca să se vadă și de sus. */
const SIZE = 1.35;
const HOP_SECONDS = 0.45;
/** Cât se plimbă agentul la stânga și la dreapta (unități de scenă) și cât de departe în fața clădirii ajunge. */
const REACH = 0.4;
const FRONT = 0.74;
const EDGE = 0.44;

/** Lipește piese făcute cu ajutoarele din parts.ts într-o singură formă (materialul lor nu contează aici). */
function merged(...meshes: Mesh[]): BufferGeometry {
  return mergeGeometries(
    meshes.map((mesh) => {
      mesh.updateMatrix();
      const geometry = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry;
      return geometry.applyMatrix4(mesh.matrix);
    }),
  );
}

const M = solid('#ffffff');

/** Dă o culoare tuturor vârfurilor unei forme. */
function painted(geometry: BufferGeometry, color: string): BufferGeometry {
  const { r, g, b } = new Color(color);
  const count = geometry.getAttribute('position').count;
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) colors.set([r, g, b], i * 3);
  return geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
}

/** Corpul: un trunchi rotunjit care plutește, un cap mare (fața trebuie să se vadă de sus) și două mâini. */
const bodyShape = () => {
  const shell = merged(
    tube(M, 0.085, 0.045, 0.1, 0, 0.03, 0, 8),
    dome(M, 0.085, 0, 0.13),
    box(M, 0.25, 0.165, 0.18, 0, 0.19),
    ball(M, 0.032, -0.115, 0.12, 0.03, 0),
    ball(M, 0.032, 0.115, 0.12, 0.03, 0),
  );
  // Viziera din spatele ochilor e închisă la culoare, oricare ar fi culoarea corpului.
  return mergeGeometries([painted(shell, '#ffffff'), painted(merged(box(M, 0.205, 0.115, 0.02, 0, 0.215, 0.087)), '#1b2236')]);
};

/** Luminile: ochii, becul de pe piept și jetul de dedesubt. */
const lightShape = () => merged(box(M, 0.06, 0.075, 0.02, -0.05, 0.235, 0.094), box(M, 0.06, 0.075, 0.02, 0.05, 0.235, 0.094), ball(M, 0.02, 0, 0.12, 0.08, 0), hoop(M, 0.04, 0.012, 0, 0.022, 0, 8));

/** Ce poartă agentul pe cap și în spate, după sector. */
const GEAR: Record<AgentGear['shape'], () => BufferGeometry> = {
  // Casca de șantier.
  helmet: () => merged(dome(M, 0.115, 0, 0.35, -0.01), box(M, 0.17, 0.016, 0.06, 0, 0.35, 0.11), box(M, 0.032, 0.03, 0.17, 0, 0.44, -0.01)),
  // Căciula cu moț și apărătorile de urechi.
  hood: () => merged(tube(M, 0.095, 0.125, 0.06, 0, 0.345, -0.01, 8), dome(M, 0.09, 0, 0.4, -0.01), ball(M, 0.036, 0, 0.5, -0.01, 0), ball(M, 0.05, -0.14, 0.275, 0, 0), ball(M, 0.05, 0.14, 0.275, 0, 0)),
  // Roata dințată și cheia din spate.
  cog: () => merged(turned(hoop(M, 0.085, 0.022, 0, 0.385, 0, 8), Math.PI / 2, 0.3), ...around(6, 0.115).map(({ angle, x, z }) => turned(box(M, 0.04, 0.04, 0.035, x, 0.365, z), 0, angle)), strut(M, 0.014, [-0.12, 0.08, -0.1], [0.12, 0.34, -0.1])),
  // Coarnele de obsidian.
  horns: () => merged(strut(M, 0.034, [-0.09, 0.34, 0], [-0.17, 0.45, 0], 0.022), strut(M, 0.022, [-0.17, 0.445, 0], [-0.12, 0.55, 0], 0.003), strut(M, 0.034, [0.09, 0.34, 0], [0.17, 0.45, 0], 0.022), strut(M, 0.022, [0.17, 0.445, 0], [0.12, 0.55, 0], 0.003), cone(M, 0.035, 0.09, 0, 0.35, 0, 5)),
  // Cununa și aripioarele.
  crown: () => merged(hoop(M, 0.085, 0.016, 0, 0.365, 0, 10), ...around(5, 0.085).map(({ x, z }) => cone(M, 0.022, 0.085, x, 0.365, z, 4)), strut(M, 0.03, [-0.06, 0.16, -0.08], [-0.2, 0.3, -0.12], 0.004, 4), strut(M, 0.03, [0.06, 0.16, -0.08], [0.2, 0.3, -0.12], 0.004, 4)),
  // Pălăria de vrăjitor: borul lat, conul și vârful îndoit.
  wizard: () => merged(tube(M, 0.165, 0.175, 0.02, 0, 0.352, -0.01, 10), strut(M, 0.1, [0, 0.365, -0.01], [0.015, 0.5, -0.02], 0.05, 8), strut(M, 0.05, [0.015, 0.5, -0.02], [0.085, 0.58, -0.02], 0.004, 8)),
  // Scufia de noapte: borul gros, vârful căzut pe-o parte și ciucurele.
  nightcap: () => merged(hoop(M, 0.105, 0.03, 0, 0.36, -0.01, 12), strut(M, 0.105, [0, 0.365, -0.01], [0.05, 0.49, -0.02], 0.06, 8), strut(M, 0.06, [0.05, 0.485, -0.02], [0.16, 0.45, -0.01], 0.02, 8), ball(M, 0.036, 0.185, 0.425, 0, 0)),
  // Năframa de faraon: calota, fâșiile de pe lângă obraji și șarpele din frunte.
  pharaoh: () => merged(box(M, 0.27, 0.05, 0.2, 0, 0.35, -0.01), dome(M, 0.115, 0, 0.39, -0.02), box(M, 0.045, 0.24, 0.17, -0.148, 0.15, -0.01), box(M, 0.045, 0.24, 0.17, 0.148, 0.15, -0.01), strut(M, 0.016, [0, 0.38, 0.1], [0, 0.47, 0.13], 0.024, 5)),
  // Căștile mari.
  headphones: () => merged(ring(M, 0.15, 0.02, 0, 0.29, 0, 14, Math.PI), turned(tube(M, 0.07, 0.07, 0.05, -0.15, 0.255, 0, 10), 0, 0, Math.PI / 2), turned(tube(M, 0.07, 0.07, 0.05, 0.15, 0.255, 0, 10), 0, 0, Math.PI / 2)),
  // Cornul de unicorn, urechile și coama.
  unicorn: () => merged(cone(M, 0.034, 0.21, 0, 0.35, 0.05, 6), cone(M, 0.032, 0.08, -0.09, 0.35, 0, 4), cone(M, 0.032, 0.08, 0.09, 0.35, 0, 4), ball(M, 0.055, 0, 0.37, -0.06, 0), ball(M, 0.06, 0, 0.3, -0.115, 0), ball(M, 0.05, 0, 0.22, -0.12, 0)),
  // Aureola și aripile.
  halo: () => merged(hoop(M, 0.1, 0.015, 0, 0.47, 0, 16), ...[-1, 1].flatMap((side) => [strut(M, 0.036, [side * 0.06, 0.16, -0.1], [side * 0.24, 0.32, -0.13], 0.004, 4), strut(M, 0.032, [side * 0.06, 0.13, -0.1], [side * 0.26, 0.22, -0.13], 0.004, 4), strut(M, 0.026, [side * 0.06, 0.1, -0.1], [side * 0.22, 0.12, -0.13], 0.004, 4)])),
  // Pălăria de explorator, dintr-o frunză mare, cu codița în sus.
  leaf: () => merged(leaf(M, [0, 0.35, 0.24], [0, 0.43, -0.24], 0.4, 0.03), leaf(M, [-0.2, 0.36, 0], [0.2, 0.36, 0], 0.26, 0.025), strut(M, 0.014, [0, 0.4, -0.02], [0.05, 0.53, -0.04], 0.009, 5)),
  // Masca de scafandru, tubul și înotătoarele din spate.
  snorkel: () => merged(turned(hoop(M, 0.078, 0.02, 0, 0.27, 0.1, 12), 0), box(M, 0.272, 0.035, 0.2, 0, 0.255, 0), strut(M, 0.018, [0.15, 0.2, 0.05], [0.16, 0.44, 0], 0.018), strut(M, 0.018, [0.16, 0.43, 0], [0.12, 0.52, -0.02], 0.02), leaf(M, [-0.05, 0.12, -0.09], [-0.17, 0.02, -0.17], 0.09, 0.012), leaf(M, [0.05, 0.12, -0.09], [0.17, 0.02, -0.17], 0.09, 0.012)),
  // Pălăria de ciupercă, cu trei pete.
  mushroom: () => merged(squash(dome(M, 0.2, 0, 0.35, 0), 0.72), tube(M, 0.2, 0.12, 0.025, 0, 0.33, 0, 12), ball(M, 0.035, 0.08, 0.475, 0.07, 0), ball(M, 0.03, -0.1, 0.46, 0.04, 0), ball(M, 0.028, 0.02, 0.48, -0.09, 0)),
  // Gluga de broască: doi ochi mari deasupra și un guler.
  frog: () => merged(squash(dome(M, 0.14, 0, 0.35, -0.01), 0.55), ball(M, 0.058, -0.085, 0.43, 0.03, 1), ball(M, 0.058, 0.085, 0.43, 0.03, 1), hoop(M, 0.085, 0.024, 0, 0.19, 0, 10), ball(M, 0.03, -0.15, 0.24, 0, 0), ball(M, 0.03, 0.15, 0.24, 0, 0)),
  // Antenele de albină, centura și aripile.
  bee: () => merged(strut(M, 0.012, [-0.05, 0.35, 0.03], [-0.1, 0.48, 0.07], 0.01, 5), strut(M, 0.012, [0.05, 0.35, 0.03], [0.1, 0.48, 0.07], 0.01, 5), ball(M, 0.03, -0.1, 0.49, 0.07, 0), ball(M, 0.03, 0.1, 0.49, 0.07, 0), hoop(M, 0.082, 0.018, 0, 0.09, 0, 10), hoop(M, 0.088, 0.016, 0, 0.14, 0, 10), petal(M, [-0.04, 0.16, -0.1], [-0.27, 0.31, -0.15], 0.13, 0.012), petal(M, [0.04, 0.16, -0.1], [0.27, 0.31, -0.15], 0.13, 0.012), cone(M, 0.03, 0.04, 0, 0.345, 0, 6)),
  // Aripile de fluture și antenele răsucite.
  butterfly: () => merged(...[-1, 1].flatMap((side) => [petal(M, [side * 0.03, 0.18, -0.11], [side * 0.32, 0.42, -0.14], 0.24, 0.012), petal(M, [side * 0.03, 0.14, -0.11], [side * 0.26, 0, -0.14], 0.18, 0.012), strut(M, 0.01, [side * 0.04, 0.35, 0.03], [side * 0.1, 0.47, 0.05], 0.007, 4), ball(M, 0.022, side * 0.1, 0.48, 0.05, 0)])),
  // Vlăstarul din creștet: două frunze și o tulpină, pe o căciuliță de ghindă.
  sprout: () => merged(squash(dome(M, 0.135, 0, 0.35, -0.01), 0.6), hoop(M, 0.13, 0.018, 0, 0.355, -0.01, 12), strut(M, 0.014, [0, 0.42, -0.01], [0, 0.52, -0.01], 0.011, 5), leaf(M, [0, 0.51, -0.01], [-0.15, 0.6, 0.02], 0.1, 0.014), leaf(M, [0, 0.51, -0.01], [0.15, 0.6, 0.02], 0.1, 0.014)),
};

interface Member {
  owner: Owner;
  /** Locul clădirii: baza, cu fața spre camera de la pornire. */
  base: Matrix4;
  hired: boolean;
  working: boolean;
  hop: number;
  /** Locul din plimbare unde a rămas (radiani), ca oprirea și pornirea să nu sară. */
  walk: number;
}

export class Crew {
  readonly group = new Group();
  private readonly body: InstancedMesh;
  private readonly lights: InstancedMesh;
  private gear: InstancedMesh | null = null;
  private readonly members: Member[];
  private last = 0;
  private readonly local = new Matrix4();
  private readonly matrix = new Matrix4();
  private readonly position = new Vector3();
  private readonly turn = new Quaternion();
  private readonly scale = new Vector3();
  private readonly up = new Vector3(0, 1, 0);

  constructor(centerOf: (owner: Owner) => Point, facing: number) {
    this.members = OWNERS.map((owner, i) => {
      const holder = { position: new Vector3(), quaternion: new Quaternion() };
      placeOnSurface(holder, centerOf(owner), 0.04, facing);
      return { owner, base: new Matrix4().compose(holder.position, holder.quaternion, new Vector3(1, 1, 1)), hired: false, working: false, hop: -10, walk: i * 1.7 };
    });
    this.body = new InstancedMesh(bodyShape(), new MeshLambertMaterial({ flatShading: true, vertexColors: true }), OWNERS.length);
    this.lights = new InstancedMesh(lightShape(), new MeshBasicMaterial({ toneMapped: false }), OWNERS.length);
    for (const mesh of [this.body, this.lights]) mesh.frustumCulled = false;
    this.members.forEach((member, i) => this.lights.setColorAt(i, new Color(LIGHT[member.owner])));
    this.group.add(this.body, this.lights);
    this.group.visible = false;
  }

  /** Echipamentul și culorile sectorului. */
  use(sector: number) {
    const look = agentGearOf(sector);
    (this.body.material as MeshLambertMaterial).color.set(look.body);
    this.disposeGear();
    this.gear = new InstancedMesh(GEAR[look.shape](), new MeshLambertMaterial({ color: look.gear, emissive: look.gear, emissiveIntensity: 0.15, flatShading: true }), OWNERS.length);
    this.gear.frustumCulled = false;
    this.group.add(this.gear);
  }

  /** Cine e angajat și cine lucrează. */
  set(agents: GameState['agents']) {
    let changed = false;
    for (const member of this.members) {
      const hired = agents[member.owner] !== undefined;
      const working = agents[member.owner] === true;
      if (hired === member.hired && working === member.working) continue;
      if (hired && !member.hired) member.hop = this.last;
      member.hired = hired;
      member.working = working;
      changed = true;
    }
    if (!changed) return;
    const color = new Color();
    this.members.forEach((member, i) => this.lights.setColorAt(i, color.set(LIGHT[member.owner]).multiplyScalar(member.working ? 1 : 0.22)));
    if (this.lights.instanceColor) this.lights.instanceColor.needsUpdate = true;
    this.group.visible = this.members.some((member) => member.hired);
  }

  /** Agentul a cumpărat un nivel: sare de bucurie (cel mult o săritură odată). */
  hop(owner: Owner) {
    const member = this.members.find((item) => item.owner === owner);
    if (member && this.last - member.hop > HOP_SECONDS) member.hop = this.last;
  }

  update(time: number) {
    const passed = Math.min(Math.max(time - this.last, 0), 0.1);
    this.last = time;
    if (!this.group.visible) return;
    this.members.forEach((member, i) => {
      if (member.working) member.walk += passed * 0.55;
      const across = Math.sin(member.walk);
      const p = (time - member.hop) / HOP_SECONDS;
      const jump = p >= 0 && p < 1 ? Math.sin(p * Math.PI) : 0;
      const hover = member.working ? 0.035 + 0.02 * Math.sin(time * 3 + i) : 0;
      this.position.set(across * REACH, hover + 0.2 * jump, FRONT - (FRONT - EDGE) * across * across);
      // Privește înainte și puțin în direcția în care merge; la săritură se învârte o dată.
      this.turn.setFromAxisAngle(this.up, (member.working ? 0.6 * Math.cos(member.walk) : 0) + (jump > 0 ? p * Math.PI * 2 : 0));
      this.scale.setScalar(member.hired ? SIZE : 0);
      this.matrix.multiplyMatrices(member.base, this.local.compose(this.position, this.turn, this.scale));
      for (const mesh of [this.body, this.lights, this.gear]) mesh?.setMatrixAt(i, this.matrix);
    });
    for (const mesh of [this.body, this.lights, this.gear]) if (mesh) mesh.instanceMatrix.needsUpdate = true;
  }

  private disposeGear() {
    if (!this.gear) return;
    this.group.remove(this.gear);
    this.gear.geometry.dispose();
    (this.gear.material as MeshLambertMaterial).dispose();
    this.gear.dispose();
    this.gear = null;
  }
}
