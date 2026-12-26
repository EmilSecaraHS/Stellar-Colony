// Uneltele cu care se fac scenele de pe fundal: piese animate mici, făcute să coste puțin pe telefon (fiecare se
// desenează din câteva bucăți). Scenele fiecărui sector sunt în seasonOne.ts, seasonTwo.ts și seasonThree.ts.
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  InstancedMesh,
  LineSegments,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  NormalBlending,
  OctahedronGeometry,
  Points,
  PointsMaterial,
  Quaternion,
  Sprite,
  SpriteMaterial,
  TorusGeometry,
  Vector3,
  type Material,
  type Object3D,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { aura, isShared, tinted, tube, turned } from '../parts';
import { softDisc } from '../textures';

/** Un lucru de pe fundal și animația lui pe timp (secunde). Cu fața spre +Z; ce zboară merge spre +X. */
export interface Piece {
  root: Group;
  animate?: (time: number) => void;
}
export type Make = () => Piece;

/** Ceva care plutește într-un loc de pe cer. */
export interface Hang {
  make: Make;
  /** Locul pe cer, ca la planete: −1 … 1 în privirea de la pornire. */
  at: readonly [number, number];
  /** Cu câte grade e rotit pe orizont față de privirea de la pornire. */
  turn?: number;
  size: number;
  far?: number;
  /** Cât se leagănă în sus și în jos (în unitățile modelului) și cât se rotește (radiani pe secundă). */
  bob?: number;
  spin?: number;
  /** Cum e întors: puțin dintr-o parte arată mai bine decât drept din față. */
  yaw?: number;
}

/** Ceva care trece din când în când pe cer, prin fața privirii de atunci. */
export interface Pass {
  make: Make;
  /** Înălțimea pe cer la început și la sfârșit. */
  y: readonly [number, number];
  size: number;
  far?: number;
  /** Cât durează trecerea și din cât în cât timp se repetă; `delay` = când apare prima. */
  seconds: number;
  every: number;
  delay: number;
  /** Câte grade de orizont străbate. */
  span?: number;
  /** De la dreapta la stânga. */
  back?: boolean;
}

/** Ce plutește prin aer, în jurul privirii: zăpadă, scântei, bule, frunze… */
export interface AirLook {
  shape: 'dot' | 'leaf';
  colors: readonly string[];
  count: number;
  size: number;
  /** Viteza, în unități pe secundă: pe orizontală și în sus. */
  wind: readonly [number, number, number];
  /** Cât se abate de la drum. */
  sway: number;
  opacity: number;
  /** Lumina se adună (scântei) sau acoperă (zăpadă, praf). */
  light?: boolean;
  /** Clipește, ca licuricii: câte secunde ține o clipire. */
  blink?: number;
}

export interface SceneryLook {
  /** Scenele mari de pe sol; prima stă la orizont, în stânga privirii de la pornire. */
  land: readonly Make[];
  hang: readonly Hang[];
  pass: readonly Pass[];
  air: AirLook;
}

export function piece(build: (root: Group) => ((time: number) => void) | void): Piece {
  const root = new Group();
  return { root, animate: build(root) ?? undefined };
}

/** Numere la întâmplare, mereu aceleași pentru aceeași sămânță. */
export function seeded(seed: number) {
  return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
}

/** 0 … 1 … 0, lin, o dată la `seconds`. */
export const beat = (time: number, seconds: number, phase = 0) => 0.5 - 0.5 * Math.cos(((time / seconds + phase) % 1) * Math.PI * 2);

export const setOpacity = (object: Object3D, value: number) => {
  ((object as Mesh).material as Material).opacity = value;
};

/** O bară culcată, de-a lungul lui X; `front` e raza capătului din față (+X), (x, y, z) mijlocul ei. */
export const bar = (m: Material, front: number, back: number, length: number, x = 0, y = 0, z = 0, sides = 10) =>
  turned(tube(m, front, back, length, x, y - length / 2, z, sides), 0, 0, -Math.PI / 2);

/** O lumină moale, întoarsă mereu spre privitor. */
export function light(color: string, size: number, x = 0, y = 0, z = 0, opacity = 0.8): Sprite {
  const sprite = new Sprite(new SpriteMaterial({ map: softDisc(), color, transparent: true, opacity, blending: AdditiveBlending, depthWrite: false }));
  sprite.scale.set(size, size, 1);
  sprite.position.set(x, y, z);
  return sprite;
}

/** Face o lumină (`light`, `aura`) să pâlpâie între două tării. */
export const glimmer = (object: Object3D, low: number, high: number, amount: number) => setOpacity(object, low + (high - low) * amount);

/** Dâra de lumină din urma a ceva care zboară spre +X: aprinsă în față, stinsă la coadă și pe margini. */
export function trail(length: number, width: number, color: string, x = 0, y = 0, z = 0): Mesh {
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute([0, width / 2, 0, 0, 0, 0, -length, 0, 0, 0, -width / 2, 0], 3));
  const { r, g, b } = new Color(color);
  geometry.setAttribute('color', new Float32BufferAttribute([0, 0, 0, r, g, b, 0, 0, 0, 0, 0, 0], 3));
  geometry.setIndex([0, 2, 1, 1, 2, 3]);
  const mesh = new Mesh(geometry, glowSheet());
  mesh.position.set(x, y, z);
  return mesh;
}

/** Mai multe dâre sau raze lipite într-una singură, desenată dintr-o dată. */
export function sheets(...list: Mesh[]): Mesh {
  const geometry = mergeGeometries(
    list.map((mesh) => {
      mesh.updateMatrix();
      return mesh.geometry.applyMatrix4(mesh.matrix);
    }),
  );
  list.slice(1).forEach((mesh) => (mesh.material as Material).dispose());
  return new Mesh(geometry, list[0].material);
}

/** Lumini de culori diferite, lipite într-una singură, care se adună peste ce e în spate. */
export const glowing = (opacity: number, ...list: Mesh[]) =>
  new Mesh(tinted(list), new MeshBasicMaterial({ vertexColors: true, transparent: true, opacity, blending: AdditiveBlending, depthWrite: false, toneMapped: false }));

const glowSheet = () => new MeshBasicMaterial({ vertexColors: true, transparent: true, blending: AdditiveBlending, depthWrite: false, side: DoubleSide, toneMapped: false });

/** Un fascicul de lumină în planul XY, de la (0, 0) în lungul lui +X, tot mai lat și mai stins. */
export function ray(length: number, from: number, to: number, color: string, power = 1): Mesh {
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute([0, from / 2, 0, 0, 0, 0, 0, -from / 2, 0, length, to / 2, 0, length, 0, 0, length, -to / 2, 0], 3));
  const { r, g, b } = new Color(color).multiplyScalar(power);
  geometry.setAttribute('color', new Float32BufferAttribute([0, 0, 0, r, g, b, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], 3));
  geometry.setIndex([0, 1, 3, 3, 1, 4, 1, 2, 4, 4, 2, 5]);
  return new Mesh(geometry, glowSheet());
}

export interface PuffLook {
  count: number;
  colors: readonly string[];
  size: number;
  /** Cât trăiește o bucată. */
  seconds: number;
  opacity: number;
  /** Unde e o bucată la `life` (0 … 1); `a` și `b` sunt numerele ei la întâmplare. */
  move: (at: Vector3, life: number, a: number, b: number) => void;
  /** Lumina se adună (jar, abur aprins) sau acoperă (fum, praf). */
  light?: boolean;
  /** Izbucnește din când în când, în loc să curgă mereu. */
  burst?: { every: number; lasts: number };
}

/** Un șuvoi de bucăți moi: abur, fum, jar, spori, spumă. */
export function puffs({ count, colors, size, seconds, opacity, move, light: shines, burst }: PuffLook): { points: Points; animate: (time: number) => void } {
  const rand = seeded(17 + count);
  const seeds = Array.from({ length: count }, () => [rand(), rand(), rand()] as const);
  const shades = colors.map((css) => new Color(css));
  const positions = new Float32Array(count * 3);
  const tints = new Float32Array(count * 4);
  seeds.forEach((_, i) => {
    const { r, g, b } = shades[i % shades.length];
    tints.set([r, g, b, 0], i * 4);
  });
  const geometry = new BufferGeometry();
  const at = new BufferAttribute(positions, 3);
  const tint = new BufferAttribute(tints, 4);
  geometry.setAttribute('position', at);
  geometry.setAttribute('color', tint);
  const points = new Points(
    geometry,
    new PointsMaterial({ map: softDisc(), vertexColors: true, transparent: true, depthWrite: false, size: size * POINT_SCALE, blending: shines ? AdditiveBlending : NormalBlending }),
  );
  points.frustumCulled = false;
  const spot = new Vector3();
  const animate = (time: number) => {
    seeds.forEach(([phase, a, b], i) => {
      const life = (time / seconds + phase) % 1;
      const born = time - life * seconds;
      const alive = !burst || (((born % burst.every) + burst.every) % burst.every) < burst.lasts;
      if (alive) {
        move(spot.set(0, 0, 0), life, a, b);
        positions.set([spot.x, spot.y, spot.z], i * 3);
      }
      tints[i * 4 + 3] = alive ? opacity * Math.min(life * 6, 1) * (1 - life) ** 0.8 : 0;
    });
    at.needsUpdate = true;
    tint.needsUpdate = true;
  };
  animate(0);
  return { points, animate };
}

/** Three.js desenează punctele fără unghiul camerei în calcul: cu 40°, trebuie mărite ca să aibă mărimea cerută. */
export const POINT_SCALE = 2.75;

/** Unde de sunet sau de lumină: inele care cresc și se sting, cu fața spre +Z. */
export function waves(root: Group, { count, radius, color, seconds, thick = 0.03, opacity = 0.7, from = 0.1 }: { count: number; radius: number; color: string; seconds: number; thick?: number; opacity?: number; from?: number }) {
  const holder = new Group();
  const rings = Array.from({ length: count }, () => {
    const mesh = new Mesh(new TorusGeometry(1, thick, 4, 36), aura(color, 0));
    holder.add(mesh);
    return mesh;
  });
  root.add(holder);
  const animate = (time: number) => {
    rings.forEach((mesh, i) => {
      const life = (time / seconds + i / count) % 1;
      mesh.scale.setScalar((from + (1 - from) * life) * radius);
      setOpacity(mesh, opacity * Math.min(life * 5, 1) * (1 - life));
    });
  };
  animate(0);
  return { holder, animate };
}

/** O aripă întinsă spre +Z, prinsă în origine: `length` cât e de lungă, `width` cât e de lată, `sweep` cât e trasă în spate. */
export function wing(m: MeshLambertMaterial, length: number, width: number, sweep = 0, thick = 0.03, x = 0): Mesh {
  const geometry = new OctahedronGeometry(1, 0).scale(width / 2, thick, length / 2).translate(0, 0, length / 2);
  const at = geometry.getAttribute('position') as BufferAttribute;
  for (let i = 0; i < at.count; i++) at.setX(i, at.getX(i) + x - (at.getZ(i) / length) * sweep);
  return new Mesh(geometry, m);
}

/** O aripă rotunjită, ca de fluture: ca `wing`, dar ovală; `x` o mută în față sau în spate, iar `sweep` îi înclină vârful. */
export function lobe(m: MeshLambertMaterial, length: number, width: number, sweep = 0, thick = 0.03, x = 0): Mesh {
  const geometry = new CylinderGeometry(0.5, 0.5, thick, 9).scale(width, 1, length).translate(0, 0, length * 0.5);
  const at = geometry.getAttribute('position') as BufferAttribute;
  // Mai îngustă la prindere, mai lată spre vârf.
  for (let i = 0; i < at.count; i++) at.setX(i, at.getX(i) * (0.5 + (at.getZ(i) / length) * 0.75) + x - (at.getZ(i) / length) * sweep);
  geometry.computeVertexNormals();
  return new Mesh(geometry, m);
}

export interface FlockLook {
  /** Corpul, cu nasul spre +X (piese `solid`). */
  body: readonly Mesh[];
  /** Aripa din partea +Z, făcută cu `wing`; cealaltă e la fel. */
  wings?: readonly Mesh[];
  /** Nuanțele: fiecare înmulțește culorile corpului. */
  tints?: readonly string[];
  count: number;
  /** Cât se răspândesc, pe fiecare axă. */
  spread: readonly [number, number, number];
  /** Bătăi de aripi pe secundă și cât de mari sunt (radiani). */
  flap: number;
  lift: number;
  size: readonly [number, number];
  /** Zboară în V, cu cel mai mare în față. */
  vee?: boolean;
  /** Cât se leagănă fiecare în jurul locului lui. */
  drift?: number;
}

/** Un stol: păsări, pești, albine, fluturi. Toate corpurile se desenează deodată, la fel și aripile. */
export function flock({ body, wings, tints = ['#ffffff'], count, spread, flap, lift, size, vee, drift = 0.3 }: FlockLook): Piece {
  return piece((root) => {
    const material = () => new MeshLambertMaterial({ vertexColors: true, flatShading: true });
    const bodies = new InstancedMesh(tinted(body), material(), count);
    const pairs = wings ? new InstancedMesh(tinted(wings), material(), count * 2) : null;
    const rand = seeded(31 + count);
    const color = new Color();
    const members = Array.from({ length: count }, (_, i) => {
      const side = i % 2 ? 1 : -1;
      const row = Math.ceil(i / 2);
      const at = vee
        ? new Vector3(-row * spread[0], (rand() - 0.5) * spread[1], side * row * spread[2])
        : new Vector3((rand() - 0.5) * spread[0], (rand() - 0.5) * spread[1], (rand() - 0.5) * spread[2]);
      color.set(tints[i % tints.length]);
      bodies.setColorAt(i, color);
      pairs?.setColorAt(i * 2, color);
      pairs?.setColorAt(i * 2 + 1, color);
      return { at, phase: rand() * 7, size: vee && i === 0 ? size[1] : size[0] + rand() * (size[1] - size[0]) };
    });
    const place = new Matrix4();
    const matrix = new Matrix4();
    const spot = new Vector3();
    const scale = new Vector3();
    const level = new Quaternion();
    for (const mesh of [bodies, pairs]) {
      if (!mesh) continue;
      mesh.frustumCulled = false;
      root.add(mesh);
    }
    const animate = (time: number) => {
      members.forEach((member, i) => {
        const t = time + member.phase;
        spot.copy(member.at);
        spot.x += Math.sin(t * 0.7) * drift;
        spot.y += Math.sin(t * 1.1) * drift;
        level.setFromAxisAngle(FORWARD, Math.sin(t * 0.9) * 0.12);
        place.compose(spot, level, scale.setScalar(member.size));
        bodies.setMatrixAt(i, place);
        if (!pairs) return;
        const angle = Math.sin(t * flap * Math.PI * 2) * lift + lift * 0.25;
        pairs.setMatrixAt(i * 2, matrix.makeRotationX(-angle).premultiply(place));
        // Cealaltă aripă: aceeași formă, întoarsă pe partea cealaltă.
        pairs.setMatrixAt(i * 2 + 1, matrix.makeRotationX(angle - Math.PI).premultiply(place));
      });
      bodies.instanceMatrix.needsUpdate = true;
      if (pairs) pairs.instanceMatrix.needsUpdate = true;
    };
    animate(0);
    return animate;
  });
}

const FORWARD = new Vector3(1, 0, 0);

/** O perdea de lumină care unduiește, ca o auroră: de jos în sus, de la prima culoare la a doua, stinsă la margini. */
export function ribbon({ length, height, colors, depth, speed = 0.35 }: { length: number; height: number; colors: readonly [string, string]; depth: number; speed?: number }): Piece {
  return piece((root) => {
    const steps = 40;
    const rows = [-0.22, 0, 0.4, 1];
    const shades = ['#000000', colors[0], colors[1], '#000000'].map((css) => new Color(css).multiplyScalar(0.75));
    const tall = rows.length;
    const geometry = new BufferGeometry();
    const at = new BufferAttribute(new Float32Array((steps + 1) * tall * 3), 3);
    const tint = new BufferAttribute(new Float32Array((steps + 1) * tall * 3), 3);
    geometry.setAttribute('position', at);
    geometry.setAttribute('color', tint);
    const index: number[] = [];
    for (let i = 0; i < steps; i++)
      for (let row = 0; row < tall - 1; row++) {
        const a = i * tall + row;
        const b = a + tall;
        index.push(a, b, a + 1, a + 1, b, b + 1);
      }
    geometry.setIndex(index);
    const mesh = new Mesh(geometry, glowSheet());
    mesh.frustumCulled = false;
    root.add(mesh);
    const animate = (time: number) => {
      const t = time * speed;
      for (let i = 0; i <= steps; i++) {
        const along = i / steps;
        const x = (along - 0.5) * length + Math.sin(along * 7 + t) * depth * 0.5;
        const lift = Math.sin(along * 9 + t * 1.3) * height * 0.12;
        const power = Math.sin(along * Math.PI) * (0.6 + 0.4 * Math.sin(along * 34 + t * 5) * Math.sin(along * 13 - t * 2));
        rows.forEach((row, k) => {
          at.setXYZ(i * tall + k, x + row * depth * 0.2, lift + row * height * (0.8 + 0.2 * Math.sin(along * 21 + t * 3)), Math.sin(along * 11 + t * 1.7) * depth);
          tint.setXYZ(i * tall + k, shades[k].r * power, shades[k].g * power, shades[k].b * power);
        });
      }
      at.needsUpdate = true;
      tint.needsUpdate = true;
    };
    animate(0);
    return animate;
  });
}

/** Un lanț de bucăți prinse una de alta, care se leagănă: tentacule, alge, tulpini. `make` face bucata `i`, de la 0 în sus. */
export function chain(count: number, step: number, make: (i: number) => Mesh): { base: Group; bend: (amount: (i: number) => readonly [number, number]) => void } {
  const base = new Group();
  const links: Group[] = [];
  let parent = base;
  for (let i = 0; i < count; i++) {
    const link = new Group();
    if (i > 0) link.position.y = step;
    link.add(make(i));
    parent.add(link);
    links.push(link);
    parent = link;
  }
  return {
    base,
    bend: (amount) =>
      links.forEach((link, i) => {
        const [x, z] = amount(i);
        link.rotation.set(x, 0, z);
      }),
  };
}

/** Eliberează memoria unei scene. Texturile și materialele comune rămân. */
export function disposePiece(root: Object3D) {
  root.traverse((object) => {
    if (object instanceof Sprite) {
      // Toate sprite-urile împart aceeași geometrie în Three.js: aceea rămâne.
      object.material.dispose();
      return;
    }
    if (!(object instanceof Mesh || object instanceof Points || object instanceof LineSegments)) return;
    if (object instanceof InstancedMesh) object.dispose();
    object.geometry.dispose();
    const material = object.material as Material;
    if (!isShared(material)) material.dispose();
  });
}
