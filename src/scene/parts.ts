// Piesele din care se construiesc clădirile low-poly: materialele și formele simple. La fiecare formă, `y` e
// baza ei (nu mijlocul), ca piesele să se poată așeza una peste alta; bilele și inelele au `y` la mijloc.
import {
  AdditiveBlending,
  BoxGeometry,
  CircleGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  IcosahedronGeometry,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  OctahedronGeometry,
  SphereGeometry,
  TorusGeometry,
  Vector3,
  type BufferGeometry,
  type Material,
  type Object3D,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { swirlTexture } from './textures';

/** O clădire: modelul detaliat, înălțimea lui și animația pe timp (secunde). `fill` e miezul nucleului, care se umple. */
export interface Building {
  detail: Group;
  height: number;
  animate: (time: number) => void;
  fill?: Mesh;
}

/** Face o clădire; primește lumina unității (culoarea ei din src/ui/factories.ts). */
export type Builder = (light: string) => Building;

// ---------- materialele ----------

const shared = new Map<string, Material>();

/** Metal, piatră sau gheață, cu umbrire plată (low-poly). Materialele se refolosesc între clădiri. */
export function solid(color: string, emissive = '#000000', intensity = 0): MeshLambertMaterial {
  const key = `${color}|${emissive}|${intensity}`;
  let material = shared.get(key) as MeshLambertMaterial | undefined;
  if (!material) {
    material = new MeshLambertMaterial({ color, emissive, emissiveIntensity: intensity, flatShading: true });
    shared.set(key, material);
  }
  return material;
}

/** O lumină: culoare plină, fără umbre. Fiecare clădire are a ei, ca să poată pulsa. */
export const glow = (color: string, opacity = 1) => new MeshBasicMaterial({ color, transparent: opacity < 1, opacity, toneMapped: false });

/** Lumina din jurul unui miez: se adună peste ce e în spate, deci nu îl întunecă niciodată. */
export const aura = (color: string, opacity: number) => new MeshBasicMaterial({ color, transparent: true, opacity, blending: AdditiveBlending, depthWrite: false, toneMapped: false });

/** Sticlă colorată, prin care se vede lumina dinăuntru. */
export const glass = (color: string, opacity = 0.4) => new MeshLambertMaterial({ color, transparent: true, opacity, depthWrite: false });

/** Materialele comune nu se eliberează odată cu un obiect: le folosesc și altele. */
export const isShared = (material: Material) => [...shared.values()].includes(material);

/** Aceleași piese, fără ceața de la orizont: pentru ce plutește departe, pe cer. */
export function clearOfFog(root: Object3D) {
  root.traverse((object) => {
    const holder = object as Mesh;
    const material = holder.material as (Material & { fog?: boolean }) | undefined;
    if (!material?.fog) return;
    if (!isShared(material)) {
      material.fog = false;
      return;
    }
    const key = `far|${material.uuid}`;
    let far = shared.get(key) as typeof material | undefined;
    if (!far) {
      far = material.clone();
      far.fog = false;
      shared.set(key, far);
    }
    holder.material = far;
  });
}

/** Eliberează memoria unei clădiri care nu mai apare. Materialele comune (`solid`) rămân pentru celelalte. */
export function disposeBuilding(root: Object3D) {
  root.traverse((object) => {
    if (!(object instanceof Mesh)) return;
    object.geometry.dispose();
    const material = (object.userData.material ?? object.material) as Material;
    if (!isShared(material)) material.dispose();
  });
}

// ---------- formele ----------

export function part(geometry: BufferGeometry, material: Material, x = 0, y = 0, z = 0): Mesh {
  const mesh = new Mesh(geometry, material);
  mesh.position.set(x, y, z);
  return mesh;
}

export const box = (m: Material, w: number, h: number, d: number, x = 0, y = 0, z = 0) => part(new BoxGeometry(w, h, d), m, x, y + h / 2, z);

export const tube = (m: Material, top: number, bottom: number, h: number, x = 0, y = 0, z = 0, sides = 12) =>
  part(new CylinderGeometry(top, bottom, h, sides), m, x, y + h / 2, z);

export const cone = (m: Material, r: number, h: number, x = 0, y = 0, z = 0, sides = 8) => part(new ConeGeometry(r, h, sides), m, x, y + h / 2, z);

/** Jumătatea de sus a unei sfere. */
export const dome = (m: Material, r: number, x = 0, y = 0, z = 0) => part(new SphereGeometry(r, 12, 5, 0, Math.PI * 2, 0, Math.PI / 2), m, x, y, z);

export const ball = (m: Material, r: number, x = 0, y = 0, z = 0, detail = 1) => part(new IcosahedronGeometry(r, detail), m, x, y, z);

/** Un inel culcat. */
export const hoop = (m: Material, r: number, thick: number, x = 0, y = 0, z = 0, sides = 22) => turned(ring(m, r, thick, x, y, z, sides), Math.PI / 2);

/** Un inel în picioare, cu fața spre +Z; `arc` lasă doar o parte din el. */
export const ring = (m: Material, r: number, thick: number, x = 0, y = 0, z = 0, sides = 22, arc = Math.PI * 2) =>
  part(new TorusGeometry(r, thick, 5, sides, arc), m, x, y, z);

/** Un cristal ascuțit la ambele capete. */
export function gem(m: Material, r: number, h: number, x = 0, y = 0, z = 0): Mesh {
  const geometry = new OctahedronGeometry(r, 0);
  geometry.scale(1, h / (2 * r), 1);
  return part(geometry, m, x, y + h / 2, z);
}

export const turned = (mesh: Mesh, x = 0, y = 0, z = 0): Mesh => {
  mesh.rotation.set(x, y, z);
  return mesh;
};

type Spot = readonly [number, number, number];
const UP = new Vector3(0, 1, 0);

/** O bară între două puncte; cu `end` mai mic decât `r`, se subțiază spre al doilea (un ghimpe, o pană). */
export function strut(m: Material, r: number, from: Spot, to: Spot, end = r, sides = 6): Mesh {
  const a = new Vector3(...from);
  const b = new Vector3(...to);
  const mesh = new Mesh(new CylinderGeometry(end, r, a.distanceTo(b), sides), m);
  mesh.quaternion.setFromUnitVectors(UP, b.clone().sub(a).normalize());
  mesh.position.copy(a.add(b).multiplyScalar(0.5));
  return mesh;
}

const FRONT = new Vector3(0, 0, 1);

/** O frunză între două puncte: subțire, cu fața în sus sau, dacă stă dreaptă, spre +Z. */
export const leaf = (m: Material, from: Spot, to: Spot, width: number, thick = 0.02) => blade(m, from, to, width, thick, UP);
/** O petală sau o aripă între două puncte: ca o frunză, dar cu fața spre +Z. */
export const petal = (m: Material, from: Spot, to: Spot, width: number, thick = 0.02) => blade(m, from, to, width, thick, FRONT);

function blade(m: Material, from: Spot, to: Spot, width: number, thick: number, facing: Vector3): Mesh {
  const a = new Vector3(...from);
  const b = new Vector3(...to);
  const along = b.clone().sub(a);
  const length = along.length();
  along.normalize();
  const side = Math.abs(along.dot(facing)) > 0.94 ? new Vector3(1, 0, 0) : along.clone().cross(facing).normalize();
  const face = side.clone().cross(along).normalize();
  const mesh = new Mesh(new OctahedronGeometry(1, 0).scale(width / 2, length / 2, thick), m);
  mesh.quaternion.setFromRotationMatrix(new Matrix4().makeBasis(side, along, face));
  mesh.position.copy(a.add(b).multiplyScalar(0.5));
  return mesh;
}

/** Turtește sau lungește o formă pe înălțime, față de mijlocul ei (la cupolă, față de bază). */
export const squash = (mesh: Mesh, y: number): Mesh => {
  mesh.scale.y = y;
  return mesh;
};

/** Locuri egale pe un cerc: unghiul, x și z ale fiecăruia. */
export const around = (count: number, r: number, start = 0) =>
  Array.from({ length: count }, (_, i) => {
    const angle = start + (i / count) * Math.PI * 2;
    return { angle, x: Math.sin(angle) * r, z: Math.cos(angle) * r };
  });

/** Orizontul unei porți: vârtejul din mijlocul ei. */
export const horizon = (light: string, r: number, y: number, z = 0) =>
  part(new CircleGeometry(r, 26), new MeshBasicMaterial({ map: swirlTexture(), color: light, toneMapped: false, side: DoubleSide }), 0, y, z);

/** Lipește piesele care nu se mișcă, câte una pe material: clădirea se desenează din puține bucăți. */
export function still(group: Group, ...meshes: Mesh[]) {
  const byMaterial = new Map<Material, BufferGeometry[]>();
  for (const mesh of meshes) {
    mesh.updateMatrix();
    const geometry = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry;
    geometry.applyMatrix4(mesh.matrix);
    const material = mesh.material as Material;
    byMaterial.set(material, [...(byMaterial.get(material) ?? []), geometry]);
  }
  for (const [material, list] of byMaterial) group.add(new Mesh(list.length > 1 ? mergeGeometries(list) : list[0], material));
}

/** Materialul comun al pieselor cu multe culori: culoarea stă în vârfuri. */
export const MOSAIC = new MeshLambertMaterial({ flatShading: true, vertexColors: true });
shared.set('mosaic', MOSAIC);

/**
 * Ca `moving`, pentru piese de multe culori (doar materiale `solid`, fără lumină): toate se lipesc într-o singură
 * bucată, deci se desenează dintr-o dată, oricâte culori ar avea.
 */
export function mosaic(parent: Group, y: number, ...meshes: Mesh[]): Group {
  const group = new Group();
  group.position.y = y;
  group.add(new Mesh(tinted(meshes), MOSAIC));
  parent.add(group);
  return group;
}

/** Mai multe piese `solid`, lipite într-o singură geometrie care le ține culorile în vârfuri. */
export function tinted(meshes: readonly Mesh[]): BufferGeometry {
  const list = meshes.map((mesh) => {
    mesh.updateMatrix();
    const geometry = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry;
    geometry.applyMatrix4(mesh.matrix);
    const { r, g, b }: Color = (mesh.material as MeshLambertMaterial).color;
    const count = geometry.getAttribute('position').count;
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) colors.set([r, g, b], i * 3);
    return geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
  });
  return mergeGeometries(list);
}

/** Un grup de piese care se mișcă împreună, în jurul unui punct. */
export function moving(parent: Group, y: number, ...meshes: Mesh[]): Group {
  const group = new Group();
  group.position.y = y;
  still(group, ...meshes);
  parent.add(group);
  return group;
}
