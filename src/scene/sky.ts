// Cerul: stelele, nebuloasa, planetele și ce mai plutește deasupra orizontului. Fiecare sector are cerul lui
// (vezi sectors.ts); stelele de fond și texturile norilor sunt comune, doar se recolorează.
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  DodecahedronGeometry,
  DoubleSide,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  Points,
  PointsMaterial,
  Quaternion,
  RingGeometry,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  Vector3,
  type Material,
  type Texture,
} from 'three';
import type { GameState } from '../game/engine';
import { partsAt } from '../game/worldTree';
import { GenesisEngine } from './genesisEngine';
import type { JobQueue } from './jobs';
import { lookOf, type BodyLook, type SectorLook } from './sectors';
import { bodyJob, cloudJob, flatTexture, galaxyJob, HALO_LIMB, haloTexture, ringBands } from './skyTextures';
import { softDisc } from './textures';
import { WorldTree } from './worldTree';

const UP = new Vector3(0, 1, 0);
/** Distanțele de la cameră: totul stă departe, deci pare fix când camera se mută. */
const STARS_AT = 420;
const CLOUDS_AT = 400;
const GALAXY_AT = 390;
const BODIES_AT = 360;
/** Genesis Engine: mai aproape decât planetele, în partea liberă a cerului. */
const GENESIS_AT = 330;
const GENESIS_PLACE = [-0.12, 0.76] as const;
/** Pe planetele vii, locul ei îl ia Copacul-lume, iar steaua aprinsă rămâne mică, departe. */
const STAR_PLACE = [-0.5, 0.92] as const;
const STAR_SCALE = 0.26;

/** Direcția de la camera de la pornire printr-un punct al ecranului (−1 … 1). */
export type Direction = (x: number, y: number) => Vector3;

function seeded(seed: number) {
  return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
}

function points(count: number, place: (at: Vector3, i: number) => void, tint: (color: Color, i: number) => void, material: PointsMaterial) {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const at = new Vector3();
  const color = new Color();
  for (let i = 0; i < count; i++) {
    place(at, i);
    tint(color, i);
    positions.set([at.x, at.y, at.z], i * 3);
    colors.set([color.r, color.g, color.b], i * 3);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(positions, 3));
  geometry.setAttribute('color', new BufferAttribute(colors, 3));
  return new Points(geometry, material);
}

/** Un punct la întâmplare pe sfera cerului. */
const anywhere = (rand: () => number, at: Vector3) => {
  const z = rand() * 2 - 1;
  const angle = rand() * Math.PI * 2;
  const ring = Math.sqrt(1 - z * z);
  return at.set(Math.cos(angle) * ring, z, Math.sin(angle) * ring).multiplyScalar(STARS_AT);
};

interface BodyTexture {
  textures: (Texture | null)[];
}

export class Sky {
  readonly group = new Group();
  /** Ce ține de sectorul de acum; se reface la fiecare schimbare. */
  private local = new Group();
  private readonly spinning: { mesh: Mesh; speed: number }[] = [];
  private debris: InstancedMesh | null = null;
  private sector = -1;
  private readonly clouds: Record<'soft' | 'wisps', { texture: Texture | null; waiting: SpriteMaterial[] }> = {
    soft: { texture: null, waiting: [] },
    wisps: { texture: null, waiting: [] },
  };
  private readonly halo = haloTexture();
  /** Suprafețele planetelor gata calculate: sectorul de acum și, spre final, următorul. */
  private readonly surfaces = new Map<number, BodyTexture>();
  private galaxy: Texture | null = null;
  private readonly genesis: GenesisEngine;
  private readonly tree: WorldTree;

  /**
   * `direction` și `from`: privirea camerei de la pornire, față de care se așază cerul.
   * `pixel`: câți pixeli are un punct de pe ecran, ca stelele să se vadă la fel pe orice telefon.
   */
  constructor(
    private readonly jobs: JobQueue,
    private readonly direction: Direction,
    private readonly from: Vector3,
    private readonly pixel: number,
  ) {
    this.group.name = 'sky';
    this.group.add(this.local);
    this.genesis = new GenesisEngine(pixel);
    this.tree = new WorldTree(pixel);
    for (const { group } of [this.genesis, this.tree]) {
      group.position.copy(this.place(GENESIS_PLACE, GENESIS_AT));
      group.lookAt(from);
      this.group.add(group);
    }
    for (const shape of ['soft', 'wisps'] as const) {
      jobs.add(
        `cloud-${shape}`,
        cloudJob(shape),
        (texture) => {
          const cloud = this.clouds[shape];
          cloud.texture = texture;
          for (const material of cloud.waiting) this.showCloud(material, texture);
          cloud.waiting = [];
        },
        1,
      );
    }
  }

  private showCloud(material: SpriteMaterial, texture: Texture) {
    material.map = texture;
    material.visible = true;
    material.needsUpdate = true;
  }

  /** Calculează din timp planetele unui sector. */
  prepare(sector: number, priority = 3) {
    if (this.surfaces.has(sector)) return;
    const { bodies } = lookOf(sector);
    const entry: BodyTexture = { textures: bodies.map(() => null) };
    this.surfaces.set(sector, entry);
    bodies.forEach((body, i) => {
      this.jobs.add(
        `body-${sector}-${i}`,
        bodyJob(body, sector * 7.3 + i * 3.7),
        (texture) => {
          entry.textures[i] = texture;
          if (sector === this.sector) this.dress(i, texture);
        },
        priority,
      );
    });
  }

  private readonly bodyMeshes: Mesh[] = [];

  private dress(index: number, texture: Texture) {
    const material = this.bodyMeshes[index]?.material as MeshLambertMaterial | undefined;
    if (!material) return;
    if (material.map && !this.isSurface(material.map)) material.map.dispose();
    material.map = texture;
    if (material.emissiveMap) material.emissiveMap = texture;
  }

  private isSurface(texture: Texture) {
    return [...this.surfaces.values()].some((entry) => entry.textures.includes(texture));
  }

  /** Pune pe cer sectorul dat. */
  use(sector: number) {
    if (sector === this.sector) return;
    this.sector = sector;
    this.clearLocal();
    for (const [key, entry] of this.surfaces) {
      if (key === sector || key === sector + 1) continue;
      this.jobs.drop((job) => job.startsWith(`body-${key}-`));
      for (const texture of entry.textures) texture?.dispose();
      this.surfaces.delete(key);
    }
    const look = lookOf(sector);
    this.prepare(sector, 0);
    this.addStars(look);
    for (const cloud of look.clouds) this.addCloud(cloud, sector);
    if (look.galaxy) this.addGalaxy(look.galaxy);
    look.bodies.forEach((body, i) => this.addBody(body, i, sector));
    this.addDebris(look);
  }

  private clearLocal() {
    this.group.remove(this.local);
    const shared = new Set<Texture | null>([this.clouds.soft.texture, this.clouds.wisps.texture, this.halo, this.galaxy, softDisc()]);
    this.local.traverse((object) => {
      const mesh = object as Mesh;
      if (!mesh.material) return;
      // Toate sprite-urile împart aceeași geometrie în Three.js: aceea rămâne.
      if (!(object as unknown as Sprite).isSprite) mesh.geometry.dispose();
      const material = mesh.material as Material & { map?: Texture | null };
      if (material.map && !shared.has(material.map) && !this.isSurface(material.map)) material.map.dispose();
      material.dispose();
    });
    this.debris?.dispose();
    this.debris = null;
    for (const cloud of Object.values(this.clouds)) cloud.waiting = [];
    this.spinning.length = 0;
    this.bodyMeshes.length = 0;
    this.local = new Group();
    this.group.add(this.local);
  }

  /** Locul de pe cer: un punct al ecranului de la pornire, rotit pe orizont cu `turn` grade. */
  private place([x, y]: readonly [number, number], distance: number, turn = 0) {
    const direction = this.direction(x, y);
    if (turn) direction.applyAxisAngle(UP, (turn * Math.PI) / 180);
    return direction.multiplyScalar(distance).add(this.from);
  }

  private addStars(look: SectorLook) {
    const rand = seeded(11);
    const [warm, cool, white] = look.stars;
    const tint = (color: Color) => {
      const pick = rand();
      color.set(pick < 0.2 ? warm : pick < 0.42 ? cool : white).multiplyScalar(0.45 + rand() * 0.55);
    };
    const small = { sizeAttenuation: false, vertexColors: true, fog: false, depthWrite: false };
    this.local.add(points(2400, (at) => anywhere(rand, at), tint, new PointsMaterial({ ...small, size: Math.max(1.6, 0.8 * this.pixel) })));
    // Câteva stele mari, cu lumină moale în jur.
    const glow = new PointsMaterial({ ...small, size: 7 * this.pixel, map: softDisc(), transparent: true, opacity: 0.75, blending: AdditiveBlending });
    this.local.add(points(120, (at) => anywhere(rand, at), tint, glow));

    if (look.belt) {
      const { color: css, count, tilt, spread } = look.belt;
      const axis = new Vector3(1, 0, 0.35).normalize();
      const place = (at: Vector3) => {
        const angle = rand() * Math.PI * 2;
        // Suma a trei numere la întâmplare: mai dens la mijlocul benzii, mai rar spre margini.
        const off = (rand() + rand() + rand() - 1.5) * spread * 2;
        at.set(Math.cos(angle), off, Math.sin(angle)).normalize().applyAxisAngle(axis, tilt).multiplyScalar(STARS_AT - 5);
      };
      const shade = (color: Color) => color.set(css).multiplyScalar(0.25 + 0.75 * rand() ** 2);
      this.local.add(points(count, place, shade, new PointsMaterial({ ...small, size: Math.max(1.8, 1.1 * this.pixel) })));
    }
  }

  private addCloud(look: SectorLook['clouds'][number], sector: number) {
    const { texture, waiting } = this.clouds[look.shape];
    const material = new SpriteMaterial({
      map: texture,
      color: look.color,
      transparent: true,
      opacity: look.opacity,
      blending: AdditiveBlending,
      depthWrite: false,
      fog: false,
      // Același nor, întors altfel, nu se recunoaște de la un loc la altul.
      rotation: this.local.children.length * 2.1 + sector,
    });
    if (!texture) {
      material.visible = false;
      waiting.push(material);
    }
    const sprite = new Sprite(material);
    sprite.scale.set(look.size, look.size, 1);
    sprite.position.copy(this.place(look.at, CLOUDS_AT, look.turn));
    sprite.renderOrder = -3;
    this.local.add(sprite);
  }

  private addGalaxy(look: NonNullable<SectorLook['galaxy']>) {
    const material = new SpriteMaterial({ map: this.galaxy, transparent: true, blending: AdditiveBlending, depthWrite: false, fog: false, rotation: 0.35 });
    material.visible = this.galaxy !== null;
    const sprite = new Sprite(material);
    // Văzută pieziș: un oval, nu un cerc.
    sprite.scale.set(look.size, look.size * 0.46, 1);
    sprite.position.copy(this.place(look.at, GALAXY_AT));
    sprite.renderOrder = -2;
    this.local.add(sprite);
    if (this.galaxy) return;
    this.jobs.add(
      'galaxy',
      galaxyJob(look),
      (texture) => {
        this.galaxy = texture;
        this.showCloud(material, texture);
      },
      1,
    );
  }

  private addBody(look: BodyLook, index: number, sector: number) {
    const position = this.place(look.at, BODIES_AT, look.turn);
    const body = new Group();
    body.position.copy(position);
    body.rotation.z = look.tilt;
    body.rotation.x = 0.04;

    const map = this.surfaces.get(sector)?.textures[index] ?? flatTexture(look.colors[Math.floor(look.colors.length / 2)]);
    const lava = look.kind === 'lava';
    const material = new MeshLambertMaterial({ map, fog: false, ...(lava ? { emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.85 } : {}) });
    const big = look.radius >= 12;
    const mesh = new Mesh(new SphereGeometry(look.radius, big ? 64 : 24, big ? 40 : 16), material);
    body.add(mesh);
    this.bodyMeshes[index] = mesh;
    this.spinning.push({ mesh, speed: big ? 0.02 : 0.05 });

    if (look.ring) {
      const inner = look.radius * look.ring.inner;
      const outer = look.radius * look.ring.outer;
      const geometry = new RingGeometry(inner, outer, 96, 1);
      // Textura merge de la marginea dinăuntru spre cea din afară, nu de-a latul discului.
      const at = geometry.getAttribute('position') as BufferAttribute;
      const uv = geometry.getAttribute('uv') as BufferAttribute;
      for (let i = 0; i < at.count; i++) uv.setXY(i, (Math.hypot(at.getX(i), at.getY(i)) - inner) / (outer - inner), 0.5);
      const ring = new Mesh(
        geometry,
        new MeshBasicMaterial({ map: ringBands(look.ring, sector + 1.5), transparent: true, opacity: look.ring.opacity, side: DoubleSide, depthWrite: false, fog: false }),
      );
      ring.rotation.x = Math.PI / 2;
      body.add(ring);
    }
    this.local.add(body);

    const halo = new Sprite(
      new SpriteMaterial({ map: this.halo, color: look.halo, transparent: true, opacity: look.haloOpacity, blending: AdditiveBlending, depthWrite: false, fog: false }),
    );
    const size = (look.radius * 2) / HALO_LIMB;
    halo.scale.set(size, size, 1);
    halo.position.copy(position);
    halo.renderOrder = -1;
    this.local.add(halo);
  }

  /** Bolovanii care plutesc deasupra orizontului, de jur împrejur. */
  private addDebris({ debris: { color, count } }: SectorLook) {
    const rand = seeded(29);
    const rocks = new InstancedMesh(new DodecahedronGeometry(1, 0), new MeshLambertMaterial({ color, flatShading: true, fog: false }), count);
    const matrix = new Matrix4();
    const at = new Vector3();
    const turn = new Quaternion();
    const axis = new Vector3();
    const scale = new Vector3();
    for (let i = 0; i < count; i++) {
      const angle = rand() * Math.PI * 2;
      const distance = 90 + rand() * 110;
      const height = distance * (-0.32 + rand() * 0.42);
      at.set(Math.cos(angle) * distance, height, Math.sin(angle) * distance);
      turn.setFromAxisAngle(axis.set(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize(), rand() * Math.PI);
      // Cele mai multe sunt mici; câteva, mari.
      const size = 0.35 + rand() ** 4 * 3;
      rocks.setMatrixAt(i, matrix.compose(at, turn, scale.set(size, size * (0.5 + rand() * 0.4), size * (0.6 + rand() * 0.5))));
    }
    rocks.instanceMatrix.needsUpdate = true;
    rocks.frustumCulled = false;
    this.debris = rocks;
    this.local.add(rocks);
  }

  /** Construcția uriașă din Heart of Creation; `time` e null la prima așezare a stării (nimic nu tresare). */
  setGenesis(state: GameState, time: number | null) {
    this.genesis.set(state, time);
    const small = partsAt(state.sector) > 0;
    this.genesis.group.position.copy(this.place(small ? STAR_PLACE : GENESIS_PLACE, GENESIS_AT));
    this.genesis.group.lookAt(this.from);
    if (small) this.genesis.group.scale.multiplyScalar(STAR_SCALE);
  }

  /** Copacul-lume din Living Worlds; `time` e null la prima așezare a stării. */
  setTree(state: GameState, time: number | null) {
    this.tree.set(state, time);
  }

  /** Planetele se rotesc încet în jurul axei, iar bolovanii trec leneș pe deasupra orizontului. */
  update(time: number) {
    for (const { mesh, speed } of this.spinning) mesh.rotation.y = time * speed;
    if (this.debris) this.debris.rotation.y = time * 0.004;
    this.genesis.update(time);
    this.tree.update(time);
  }
}
