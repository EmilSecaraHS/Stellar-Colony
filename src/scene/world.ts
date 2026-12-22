// Lumea din jurul clădirilor: asteroidul cu solul lui, parcelele curbate, conductele, rocile și spațiul.
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  DodecahedronGeometry,
  Float32BufferAttribute,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  Points,
  PointsMaterial,
  Quaternion,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  TubeGeometry,
  Vector3,
  type Texture,
} from 'three';
import { makeDecor, makeRoute, pointAt, routeLength, BRANCHES, TRUNK, type Point, type Rect } from '../ui/mapLayout';
import { flatAt, frameAt, MAP_ORIGIN, PX_PER_UNIT, R, surfacePoint, toFlat } from './asteroid';
import { GROUND_SPAN_PX, nebulaTexture, planetTexture, softDisc } from './textures';

// ---------- solul ----------

/** De la ce distanță de mijlocul coloniei (unități) solul începe să aibă denivelări: colonia rămâne pe teren neted. */
const BUMPS_FROM = 15;

/** Denivelări line, repetabile, pe direcție: dau asteroidului o margine neregulată. */
function bump(x: number, y: number, z: number) {
  return (
    Math.sin(x * 3.1 + z * 1.7) * 0.5 +
    Math.sin(y * 4.3 - x * 2.2) * 0.3 +
    Math.sin(z * 5.9 + y * 3.3) * 0.2
  );
}

/**
 * Asteroidul: o sferă cu polul de sus în mijlocul coloniei. Textura solului se întinde peste hartă
 * de sus (fără deformări la poli), iar dincolo de colonie suprafața devine denivelată.
 */
export function createAsteroid(map: Texture) {
  const geometry = new SphereGeometry(R, 144, 108);
  geometry.translate(0, -R, 0);
  const position = geometry.getAttribute('position') as BufferAttribute;
  const uv = geometry.getAttribute('uv') as BufferAttribute;
  const point = new Vector3();
  const center = new Vector3(0, -R, 0);
  for (let i = 0; i < position.count; i++) {
    point.fromBufferAttribute(position, i);
    const { u, v } = flatAt(point);
    const px = u * PX_PER_UNIT;
    const py = v * PX_PER_UNIT;
    uv.setXY(i, (px + GROUND_SPAN_PX) / (2 * GROUND_SPAN_PX), 1 - (py + GROUND_SPAN_PX) / (2 * GROUND_SPAN_PX));
    const distance = Math.hypot(u, v);
    if (distance > BUMPS_FROM) {
      const n = point.clone().sub(center).normalize();
      const strength = Math.min((distance - BUMPS_FROM) / 8, 1) * 1.2;
      point.copy(center).addScaledVector(n, R + bump(n.x, n.y, n.z) * strength);
      position.setXYZ(i, point.x, point.y, point.z);
    }
  }
  geometry.computeVertexNormals();
  const material = new MeshLambertMaterial({ map });
  const mesh = new Mesh(geometry, material);
  mesh.name = 'asteroid';
  return mesh;
}

// ---------- parcelele ----------

/**
 * Un dreptunghi de pe hartă (pixeli), întins pe suprafața curbată, la `height` deasupra solului.
 * `grow` îl lărgește pe toate laturile (pixeli), de exemplu pentru conturul luminos.
 */
export function curvedRect(rect: Rect, height: number, grow = 0, segments = 8): BufferGeometry {
  const x0 = rect.x - grow;
  const y0 = rect.y - grow;
  const w = rect.width + 2 * grow;
  const h = rect.height + 2 * grow;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const p = new Vector3();
  for (let j = 0; j <= segments; j++) {
    for (let i = 0; i <= segments; i++) {
      const { u, v } = toFlat([x0 + (w * i) / segments, y0 + (h * j) / segments]);
      surfacePoint(u, v, height, p);
      positions.push(p.x, p.y, p.z);
      uvs.push(i / segments, 1 - j / segments);
    }
  }
  for (let j = 0; j < segments; j++) {
    for (let i = 0; i < segments; i++) {
      const a = j * (segments + 1) + i;
      const b = a + 1;
      const c = a + segments + 1;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

/** Așază un obiect în picioare pe suprafață, în punctul (x, y) de pe hartă, rotit `turn` radiani în jurul verticalei. */
export function placeOnSurface(object: { position: Vector3; quaternion: Quaternion }, point: Point, height = 0, turn = 0) {
  const { u, v } = toFlat(point);
  const frame = frameAt(u, v, height);
  object.position.copy(frame.origin);
  const basis = new Matrix4().makeBasis(frame.east, frame.up, frame.south);
  object.quaternion.setFromRotationMatrix(basis);
  if (turn) object.quaternion.multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), turn));
}

// ---------- conductele ----------

/** Un traseu de pe hartă (pixeli), ca o curbă 3D pe sol, la înălțimea conductelor. */
export function routeCurve(points: readonly Point[], height: number): CatmullRomCurve3 {
  const route = makeRoute(points);
  const length = routeLength(route);
  const samples = Math.max(2, Math.ceil(length / 30));
  const curve: Vector3[] = [];
  for (let i = 0; i <= samples; i++) {
    const [x, y] = pointAt(route, (length * i) / samples);
    const { u, v } = toFlat([x, y]);
    curve.push(surfacePoint(u, v, height));
  }
  return new CatmullRomCurve3(curve, false, 'catmullrom', 0);
}

/** Înălțimea conductelor deasupra solului. */
export const PIPE_HEIGHT = 0.1;

/** Conductele de titan: de la fiecare fabrică până la conducta mare, și conducta mare până în nucleu. */
export function createPipes(): Group {
  const group = new Group();
  const body = new MeshLambertMaterial({ color: '#6f788e', flatShading: true });
  const seam = new MeshBasicMaterial({ color: '#4f8dff' });
  const lines: (readonly Point[])[] = [[TRUNK[0], TRUNK[1]], ...BRANCHES.map(({ from, to }) => [from, to] as const)];
  for (const line of lines) {
    const curve = routeCurve(line, PIPE_HEIGHT);
    const segments = Math.max(4, Math.ceil(curve.getLength() * 6));
    group.add(new Mesh(new TubeGeometry(curve, segments, 0.085, 8, false), body));
    // O cusătură albastră pe deasupra conductei.
    const top = routeCurve(line, PIPE_HEIGHT + 0.07);
    group.add(new Mesh(new TubeGeometry(top, segments, 0.018, 4, false), seam));
  }
  const joint = new CylinderGeometry(0.15, 0.15, 0.1, 12);
  const jointMaterial = new MeshLambertMaterial({ color: '#848da3', flatShading: true });
  for (const { to } of BRANCHES) {
    const mesh = new Mesh(joint, jointMaterial);
    placeOnSurface(mesh, to, PIPE_HEIGHT);
    group.add(mesh);
  }
  return group;
}

// ---------- rocile ----------

/** Pietrele de pe sol, desenate toate dintr-o dată (instancing). Pietrele mici dispar când camera e departe (LOD). */
export function createRocks() {
  const { spots } = makeDecor();
  const rocks = spots.filter((spot) => spot.pick >= 0.62);
  // Mai multe pietre, pe tot solul din jurul hărții, ca marginea asteroidului să nu fie goală.
  let seed = 3;
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const far: { x: number; y: number; r: number }[] = [];
  for (let i = 0; i < 900; i++) {
    const angle = rand() * Math.PI * 2;
    const distance = (9 + rand() * 24) * PX_PER_UNIT;
    far.push({ x: MAP_ORIGIN[0] + Math.cos(angle) * distance, y: MAP_ORIGIN[1] + Math.sin(angle) * distance, r: 10 + rand() * 40 });
  }
  const geometry = new DodecahedronGeometry(1, 0);
  const material = new MeshLambertMaterial({ color: '#4c455c', flatShading: true });
  const big = new InstancedMesh(geometry, material, rocks.length + far.length);
  const matrix = new Matrix4();
  const holder = { position: new Vector3(), quaternion: new Quaternion() };
  const scale = new Vector3();
  const spin = new Quaternion();
  const axis = new Vector3();
  let index = 0;
  for (const rock of [...rocks.map((spot) => ({ x: spot.x, y: spot.y, r: spot.r })), ...far]) {
    const size = rock.r / PX_PER_UNIT;
    placeOnSurface(holder, [rock.x, rock.y], size * 0.15);
    axis.set(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize();
    holder.quaternion.multiply(spin.setFromAxisAngle(axis, rand() * Math.PI));
    scale.set(size * (0.7 + rand() * 0.6), size * (0.35 + rand() * 0.3), size * (0.7 + rand() * 0.6));
    matrix.compose(holder.position, holder.quaternion, scale);
    big.setMatrixAt(index++, matrix);
  }
  big.instanceMatrix.needsUpdate = true;

  const pebbles = new InstancedMesh(geometry, material, 1000);
  for (let i = 0; i < pebbles.count; i++) {
    const angle = rand() * Math.PI * 2;
    const distance = Math.sqrt(rand()) * 14 * PX_PER_UNIT;
    const x = MAP_ORIGIN[0] + Math.cos(angle) * distance;
    const y = MAP_ORIGIN[1] + Math.sin(angle) * distance * 1.4;
    const size = 0.025 + rand() * 0.05;
    placeOnSurface(holder, [x, y], size * 0.2);
    holder.quaternion.multiply(spin.setFromAxisAngle(axis.set(rand(), rand(), rand()).normalize(), rand() * 3));
    matrix.compose(holder.position, holder.quaternion, scale.set(size, size * 0.6, size));
    pebbles.setMatrixAt(i, matrix);
  }
  pebbles.instanceMatrix.needsUpdate = true;
  return { big, pebbles };
}

// ---------- spațiul ----------

/**
 * Stelele, o nebuloasă discretă și o planetă îndepărtată. Stau departe, deci par fixe când camera se mută.
 * Planeta și nebuloasa se așază cu `placeSky`, deasupra orizontului din privirea de la pornire.
 */
export function createSpace() {
  const group = new Group();
  group.name = 'space';
  const count = 2600;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  let seed = 11;
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const color = new Color();
  for (let i = 0; i < count; i++) {
    const z = rand() * 2 - 1;
    const angle = rand() * Math.PI * 2;
    const ring = Math.sqrt(1 - z * z);
    const distance = 420;
    positions.set([Math.cos(angle) * ring * distance, z * distance, Math.sin(angle) * ring * distance], i * 3);
    const tint = rand();
    color.set(tint < 0.15 ? '#ffd9a8' : tint < 0.35 ? '#a9c4ff' : '#e9eefb').multiplyScalar(0.45 + rand() * 0.55);
    colors.set([color.r, color.g, color.b], i * 3);
  }
  const stars = new BufferGeometry();
  stars.setAttribute('position', new BufferAttribute(positions, 3));
  stars.setAttribute('color', new BufferAttribute(colors, 3));
  group.add(new Points(stars, new PointsMaterial({ size: 1.6, sizeAttenuation: false, vertexColors: true, fog: false, depthWrite: false })));

  // Nebuloasa: câțiva nori moi, peste stele.
  const clouds: [string[], number, number][] = [
    [['#6b3fd6', '#2a5ff5', '#c04fb0'], 3, 300],
    [['#2a5ff5', '#2fe0ff'], 5, 220],
    [['#c04fb0', '#ff7a3d'], 8, 260],
  ];
  const nebulae = clouds.map(([palette, seedValue, size]) => {
    const sprite = new Sprite(
      new SpriteMaterial({ map: nebulaTexture(palette, seedValue), transparent: true, opacity: 0.5, blending: AdditiveBlending, depthWrite: false, fog: false }),
    );
    sprite.scale.set(size, size, 1);
    group.add(sprite);
    return sprite;
  });

  // O planetă albastră, departe, deasupra orizontului.
  const planet = new Mesh(new SphereGeometry(12, 32, 20), new MeshLambertMaterial({ map: planetTexture(), fog: false }));
  planet.rotation.z = 0.35;
  group.add(planet);
  const halo = new Sprite(new SpriteMaterial({ map: softDisc(), color: '#6b8fd6', transparent: true, opacity: 0.35, blending: AdditiveBlending, depthWrite: false, fog: false }));
  halo.scale.set(42, 42, 1);
  group.add(halo);

  /** Așază planeta și norii în direcțiile date de cameră (puncte de pe ecran, ca la pornire). */
  const placeSky = (direction: (x: number, y: number) => Vector3, from: Vector3) => {
    planet.position.copy(from).addScaledVector(direction(0.62, 0.9), 360);
    halo.position.copy(planet.position);
    nebulae[0].position.copy(from).addScaledVector(direction(-0.6, 0.9), 380);
    nebulae[1].position.copy(from).addScaledVector(direction(0.2, 1.05), 400);
    nebulae[2].position.copy(from).addScaledVector(direction(-0.2, -2.6), 420);
  };
  /** Planeta se rotește încet în jurul axei ei: o tură în aproape trei minute. */
  const spin = (time: number) => {
    planet.rotation.y = time * 0.035;
  };
  return { group, placeSky, spin };
}
