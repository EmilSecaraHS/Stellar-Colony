// Scena 3D a coloniei: asteroidul, clădirile, meteoriții, portalul și camera. Primește starea jocului de la React
// și anunță atingerile; etichetele și valorile de pe conducte sunt view-uri React Native, așezate la fiecare cadru.
// Desenează într-un context WebGL de la expo-gl (GLView), cu Three.js.
import type { ExpoWebGLRenderingContext } from 'expo-gl';
import { PixelRatio, Platform } from 'react-native';
import {
  AdditiveBlending,
  Box3,
  BoxGeometry,
  DirectionalLight,
  FogExp2,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  PerspectiveCamera,
  Raycaster,
  Scene,
  Vector2,
  Vector3,
  WebGLRenderer,
  type Object3D,
  type Texture,
} from 'three';
import type { Owner } from '../data/balance';
import {
  CAMERA_DISTANCE,
  CAMERA_DISTANCE_MAX,
  CAMERA_DISTANCE_MIN,
  CAMERA_FOV_DEG,
  CAMERA_TILT_DEG,
  CAMERA_YAW_DEG,
  FOCUS_DISTANCE_MAX,
  FOCUS_DISTANCE_MIN,
  FREE_DISTANCE_MAX,
  FREE_DISTANCE_MIN,
  FREE_TILT_MAX,
  FREE_TILT_MIN,
  LABEL_NAMES_UNTIL,
  LABELS_UNTIL,
} from '../data/config';
import {
  ANTENNA,
  canAfford,
  canBuildAntenna,
  canHarvest,
  hasNextSector,
  isPortalOpen,
  meteoriteCount,
  OWNERS,
  starsAt,
  storageCapacity,
  UNITS,
  type GameState,
  type Tasks,
  type UnitId,
} from '../game/engine';
import { canLight } from '../game/city';
import { isBloomOpen } from '../game/worldTree';
import type { Decimal } from '../game/numbers';
import { LIGHT } from '../ui/factories';
import { ANTENNA_TILE, meteoriteSpots, PORTAL, TILES, WORLD, type Point, type Rect } from '../ui/mapLayout';
import type { Box } from '../ui/placement';
import { CITY_ID, lotOfTarget, meteoriteId, meteoriteIndex, PORTAL_ID, type TargetId } from '../ui/targets';
import { flatAt, frameAt, heightAt, raySphere, surfacePoint, toFlat, type Flat } from './asteroid';
import { clamp, forwardFlat, leadDistance, lens, mixPose, poseCamera, type FlatBounds, type Pose } from './cameraRig';
import { City } from './city';
import { CITY_AZIMUTH, CITY_POINT, CITY_REACH, CITY_SPOT } from './city/layout';
import { beamBetween, blobShadow, Flows, MeteoriteField, Portal, pulse, type FlowChips } from './effects';
import { Crew } from './crew';
import { detachWebGL2Prototype } from './glCompat';
import { buildModel, setDormant, type UnitModel } from './models';
import { JobQueue, type Job } from './jobs';
import { disposeBuilding } from './parts';
import { Props } from './props';
import { Scenery } from './scenery';
import { lookOf } from './sectors';
import { Sky } from './sky';
import { surfaceSize } from './surface';
import { groundJob, groundPreview, outlineJob, plotJob, plotPreview } from './textures';
import { createAsteroid, createPipes, createRocks, curvedRect, placeOnSurface } from './world';

/** Cum se mișcă camera: fixă (unghiul din config), cu unghi ales de jucător sau liberă (rotire, înclinare). */
export type ViewMode = 'fixed' | 'custom' | 'free';

export interface ViewSettings {
  mode: ViewMode;
  /** Înclinarea aleasă pentru modul „unghi personalizat”, în grade. */
  tilt: number;
}

export interface SceneEvents {
  /** O atingere pe o țintă (unitate, meteorit, portal, oraș), cu dreptunghiul ei pe ecran (față de hartă). */
  onSelect: (target: TargetId, rect: Box) => void;
  /** O atingere pe sol, în afara țintelor. */
  onTapEmpty: () => void;
  /** Prima mișcare a camerei (ascunde indiciul de la pornire). */
  onMove: () => void;
}

/**
 * Stratul React Native de deasupra scenei: etichetele clădirilor și valorile de pe conducte.
 * Pozițiile se trimit doar în cadrele în care s-a schimbat ceva.
 */
export interface SceneOverlay extends FlowChips {
  /**
   * Etichetele (câte trei numere: x, y = mijlocul marginii de jos, opacitatea; întâi unitățile, în ordinea din UNITS, apoi orașul)
   * și valorile de pe conducte (câte trei pe loc: x, y, opacitatea). În puncte, față de colțul hărții.
   */
  frame(labels: readonly number[], flows: readonly number[]): void;
  /** Camera departe: etichetele își ascund numele, iar cele ale clădirilor blocate dispar. */
  setFar(far: boolean): void;
}

/** Un deget pe ecran, în puncte, față de colțul hărții. */
export interface TouchPoint {
  id: number;
  x: number;
  y: number;
}

/** Un punct apucat de pe hartă; `height` e cât de sus e față de sol (pe o clădire). */
type Grab = Flat & { height: number };

/** Cât de sus stă camera, cel puțin, deasupra solului privit: peste cea mai înaltă clădire (2,1). */
const CAMERA_CLEARANCE = 2.4;
/** Sub atâtea puncte, o atingere nu e tragere. */
const DRAG_THRESHOLD = 8;
/** Ceața spațiului. De departe se subțiază, ca asteroidul să rămână clar oricât se depărtează camera. */
const FOG_DENSITY = 0.011;
const FOG_FULL_UNTIL = 26;
/** Înălțimea vârtejului din portal și distanța la care se oprește camera când intră în el. */
const PORTAL_HEIGHT = 1.25;
const PORTAL_DIVE = 4;
const FOCUS_MS = 300;
const VIEW_MS = 450;
const ROTATE_MS = 380;
/** Privirea spre oraș: cât ține zborul, înclinarea și cât acoperă panoul lui din josul hărții (puncte). */
const CITY_MS = 800;
const CITY_TILT = 26;
const CITY_PANEL = 175;
/** Cât se întinde orașul pe ecran, în sus și în jos față de mijlocul dealului, privit cu înclinarea asta (unități). */
const CITY_ABOVE = 4.5;
const CITY_BELOW = 1.5;
/** Cât se rotește asteroidul (grade) la fiecare punct de tragere pe cer și cât se înclină camera liberă la tragerea cu două degete. */
const TURN_PER_PX = 0.35;
const TILT_PER_PX = 0.22;
/** Câte milisecunde pe cadru primesc texturile care se calculează în fundal. */
const JOB_BUDGET_MS = 8;

/** Câte etichete sunt: ale unităților și a orașului, ultima. */
export const LABEL_COUNT = UNITS.length + 1;

interface UnitView {
  unit: UnitId;
  index: number;
  rect: Rect;
  center: Point;
  model: UnitModel;
  outline: Mesh;
  proxy: Mesh;
  /** Unde se agață eticheta: deasupra clădirii. */
  anchor: Vector3;
  dormant?: boolean;
  bounce: number;
}

const rectOf = (unit: UnitId): Rect => (unit === ANTENNA ? ANTENNA_TILE : TILES[unit]);
const centerOf = (rect: Rect): Point => [rect.x + rect.width / 2, rect.y + rect.height / 2];

/** Clădirile stau cu fața spre camera de la pornire. */
const FACING = (-CAMERA_YAW_DEG * Math.PI) / 180;

/** Clădirea unei unități într-un sector, cu zona ei de atingere și locul etichetei, după înălțimea ei. */
function buildUnit(unit: UnitId, rect: Rect, center: Point, sector: number) {
  const model = buildModel(unit, sector);
  placeOnSurface(model.root, center, 0.03, FACING);
  // Zona de atingere: parcela și clădirea, ca o cutie invizibilă.
  const reach = new BoxGeometry(rect.width / 100, model.height + 0.2, rect.height / 100);
  reach.translate(0, (model.height + 0.2) / 2, 0);
  const { u, v } = toFlat(center);
  return { model, reach, anchor: surfacePoint(u, v, model.height + 0.18) };
}
type BuiltUnit = ReturnType<typeof buildUnit>;

function* modelsJob(views: readonly UnitView[], sector: number): Job<Map<UnitId, BuiltUnit>> {
  const units = new Map<UnitId, BuiltUnit>();
  for (const { unit, rect, center } of views) {
    units.set(unit, buildUnit(unit, rect, center, sector));
    yield;
  }
  return units;
}

/** Ce poartă o etichetă: unitățile și orașul. */
export type LabelId = UnitId | typeof CITY_ID;

/** Camera nu pleacă de deasupra hărții: punctul privit rămâne în solul din jurul coloniei, până la oraș. */
const PAN_MARGIN = 150;
const BOUNDS: FlatBounds = (() => {
  const a = toFlat([PAN_MARGIN, PAN_MARGIN]);
  const b = toFlat([WORLD.width - PAN_MARGIN, WORLD.height - PAN_MARGIN]);
  return { minU: a.u, maxU: Math.max(b.u, CITY_SPOT.u), minV: Math.min(a.v, CITY_SPOT.v), maxV: b.v };
})();

/** Prima privire: nucleul și primele fabrici. */
const START = toFlat([TILES.core.x + TILES.core.width / 2, TILES.core.y + TILES.core.height + 60]);

/**
 * Un „canvas” minim pentru Three.js: contextul vine gata făcut de la expo-gl, iar mărimea suprafeței
 * o ține GLView. Three.js doar citește și scrie lățimea și înălțimea lui.
 */
function canvasFor(gl: ExpoWebGLRenderingContext): HTMLCanvasElement {
  return {
    width: gl.drawingBufferWidth,
    height: gl.drawingBufferHeight,
    clientWidth: gl.drawingBufferWidth,
    clientHeight: gl.drawingBufferHeight,
    style: {},
    addEventListener: () => {},
    removeEventListener: () => {},
    getContext: () => gl,
  } as unknown as HTMLCanvasElement;
}

/**
 * Pe telefon, expo-gl știe din `pixelStorei` doar întoarcerea imaginii și alinierea rândurilor; pentru restul
 * scrie un avertisment la fiecare textură. Three.js trimite acolo doar valorile implicite, deci se pot sări.
 */
function quietPixelStore(gl: ExpoWebGLRenderingContext) {
  if (Platform.OS === 'web') return;
  const pixelStorei = gl.pixelStorei.bind(gl);
  gl.pixelStorei = (pname: number, param: number | boolean) => {
    if (pname === gl.UNPACK_FLIP_Y_WEBGL || pname === gl.UNPACK_ALIGNMENT) pixelStorei(pname, param as number);
  };
}

export class ColonyScene {
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera: PerspectiveCamera;
  private readonly raycaster = new Raycaster();
  private readonly units = new Map<UnitId, UnitView>();
  private readonly meteorites = new MeteoriteField();
  private readonly portal: Portal;
  private readonly flows: Flows;
  private readonly asteroid: Mesh;
  private readonly pebbles: Object3D;
  private readonly outlineMaterials = new Map<UnitId, MeshBasicMaterial>();
  /** Conturile care așteaptă textura comună a formei lor. */
  private readonly outlineWaiting = new Map<string, MeshBasicMaterial[]>();
  /** Texturile mari, calculate pe bucăți în cadrele scenei. */
  private readonly jobs = new JobQueue();
  /** Clădirile sectorului următor, construite din timp, cât se culeg meteoriții. */
  private nextModels: { sector: number; units: Map<UnitId, BuiltUnit> } | null = null;
  /** Solurile întregi gata calculate, pe sector (cel de acum și, spre final, următorul). */
  private readonly grounds = new Map<number, Texture>();
  private antennaBeam: Mesh | null = null;
  private readonly fog = new FogExp2('#07080f', FOG_DENSITY);
  private readonly ambient = new HemisphereLight();
  private readonly sun = new DirectionalLight();
  private readonly sky: Sky;
  private readonly props = new Props();
  /** Fundalul viu: scenele de la orizont, ce trece pe cer și ce zboară prin aer. */
  private readonly scenery: Scenery;
  /** Orașul din spatele coloniei. */
  private readonly city: City;
  /** Orașul altei lumi, arătat cât jucătorul răsfoiește orașele vechi; null = al sectorului de acum. */
  private otherCity: number | null = null;
  /** Agenții: roboțeii de lângă clădiri. */
  private readonly crew: Crew;
  private readonly rockMaterial: MeshLambertMaterial;
  private ground: Texture;
  /** Sectorul al cărui sol mic e pe asteroid de la pornire (până la prima actualizare). */
  private previewSector = 0;
  private sector = -1;
  private state: GameState | null = null;
  private selected: TargetId | null = null;
  private spotsKey = '';
  private pose: Pose;
  private settings: ViewSettings = { mode: 'fixed', tilt: CAMERA_TILT_DEG };
  private tween: { from: Pose; to: Pose; start: number; ms: number; done: () => void; timer: ReturnType<typeof setTimeout> } | null = null;
  private frame = 0;
  private disposed = false;
  /** Scena desenează doar cât aplicația e pe ecran (vezi `setActive`). */
  private active = true;
  private readonly pointers = new Map<number, { x: number; y: number }>();
  private gesture: {
    kind: 'pan' | 'pinch' | 'spin';
    grab: Grab | null;
    startX: number;
    startY: number;
    spread: number;
    angle: number;
    pose: Pose;
  } | null = null;
  private moved = false;
  private width = 1;
  private height = 1;
  /** Harta și-a aflat mărimea (din `onLayout`). */
  private measured = false;
  private bufferWidth = 0;
  private bufferHeight = 0;
  /** Mărimea fiecărei etichete (din `onLayout`), pentru suprapuneri și atingeri. */
  private readonly labelSizes = new Map<LabelId, { w: number; h: number }>();
  /** Unde stă acum fiecare etichetă pe ecran (marginea de jos, la mijloc) și dacă se vede. */
  private readonly labelData = new Array<number>(LABEL_COUNT * 3).fill(0);
  private readonly sentLabels = new Array<number>(LABEL_COUNT * 3).fill(-1);
  private readonly sentFlows = new Array<number>(0);
  private far: boolean | null = null;

  constructor(
    private readonly gl: ExpoWebGLRenderingContext,
    private readonly overlay: SceneOverlay,
    private readonly events: SceneEvents,
    /** Sectorul ale cărui clădiri se construiesc de la început. */
    private modelSector = 0,
  ) {
    // Expo Go are încă un expo-gl în care contextul WebGL 2 pare WebGL 1 pentru Three.js (vezi glCompat.ts).
    detachWebGL2Prototype();
    quietPixelStore(gl);
    this.renderer = new WebGLRenderer({ canvas: canvasFor(gl), context: gl as unknown as WebGL2RenderingContext, antialias: false, powerPreference: 'high-performance' });
    // GLView desenează deja la rezoluția ecranului: Three.js lucrează direct în pixelii suprafeței.
    this.renderer.setPixelRatio(1);
    this.renderer.setClearColor('#06070d');
    this.syncBuffer();

    this.camera = new PerspectiveCamera(CAMERA_FOV_DEG, 1, 0.1, 900);
    this.pose = { ...START, distance: CAMERA_DISTANCE, elevation: CAMERA_TILT_DEG, azimuth: CAMERA_YAW_DEG };

    // Culorile luminii și ale ceții vin din sector (vezi `useLook`).
    this.scene.fog = this.fog;
    this.sun.position.set(-14, 20, 11);
    this.scene.add(this.ambient, this.sun);

    // Solul pornește cu varianta mică; cel întreg se calculează pe bucăți (vezi `useGround`).
    this.ground = groundPreview(0);
    this.asteroid = createAsteroid(this.ground);
    this.scene.add(this.asteroid, createPipes(), this.props.group);
    const rocks = createRocks();
    this.pebbles = rocks.pebbles;
    this.rockMaterial = rocks.material;
    this.scene.add(rocks.big, rocks.pebbles);

    UNITS.forEach((unit, index) => this.addUnit(unit, index));
    this.crew = new Crew((owner) => centerOf(rectOf(owner)), FACING);
    this.scene.add(this.crew.group);
    const coreView = this.units.get('core')!;
    const coreFlat = toFlat(coreView.center);
    const coreTop = coreView.anchor.clone().addScaledVector(frameAt(coreFlat.u, coreFlat.v).up, -0.25);
    this.flows = new Flows(overlay, coreTop, (owner) => this.arrive(owner));
    this.scene.add(this.flows.sparks, this.meteorites.group);
    this.portal = new Portal(FACING);
    this.scene.add(this.portal.group);

    this.city = new City(this.jobs);
    this.scene.add(this.city.group);

    this.applyPose();
    // Cerul se așază față de privirea de la pornire: planetele stau deasupra orizontului pe care îl vede ea.
    const start = this.camera.clone();
    const direction = (x: number, y: number) => new Vector3(x, y, 0.5).unproject(start).sub(start.position).normalize();
    this.sky = new Sky(this.jobs, direction, start.position, PixelRatio.get());
    this.scenery = new Scenery(this.jobs, (at, distance, turn) => this.sky.place(at, distance, turn), start.position);
    this.scene.add(this.sky.group, this.scenery.group);
    this.frame = requestAnimationFrame(this.tick);
  }

  // ---------- clădirile ----------

  private addUnit(unit: UnitId, index: number) {
    const rect = rectOf(unit);
    const center = centerOf(rect);
    const aspect = rect.height / rect.width;
    // Parcela pornește cu placa mică, fără lumină; cea întreagă vine din coada de lucrări.
    const plotMaterial = new MeshLambertMaterial({ map: plotPreview(aspect), alphaTest: 0.5 });
    const plot = new Mesh(curvedRect(rect, 0.02), plotMaterial);
    this.jobs.add(`plot-${unit}`, plotJob(LIGHT[unit], aspect), (texture) => {
      plotMaterial.map = texture;
      plotMaterial.needsUpdate = true;
    });
    // Conturul luminos se vede abia după ce i se calculează textura (una pe formă, comună).
    const outlineMaterial = new MeshBasicMaterial({
      map: null,
      color: LIGHT[unit],
      transparent: true,
      opacity: 0,
      blending: AdditiveBlending,
      depthWrite: false,
    });
    this.outlineMaterials.set(unit, outlineMaterial);
    const outlineKey = `outline-${aspect}`;
    const waiting = this.outlineWaiting.get(outlineKey) ?? [];
    waiting.push(outlineMaterial);
    this.outlineWaiting.set(outlineKey, waiting);
    this.jobs.add(
      outlineKey,
      outlineJob(aspect),
      (texture) => {
        for (const material of this.outlineWaiting.get(outlineKey) ?? []) {
          material.map = texture;
          material.needsUpdate = true;
        }
      },
      2,
    );
    const outline = new Mesh(curvedRect(rect, 0.04, 14), outlineMaterial);
    outline.visible = false;
    const shadow = blobShadow(center, (Math.min(rect.width, rect.height) / 100) * 1.05);
    const { model, reach, anchor } = buildUnit(unit, rect, center, this.modelSector);
    const proxy = new Mesh(reach, new MeshBasicMaterial({ visible: false }));
    placeOnSurface(proxy, center);
    proxy.userData.target = unit;
    this.scene.add(plot, shadow, outline, model.root, proxy);
    this.units.set(unit, { unit, index, rect, center, model, outline, proxy, anchor, bounce: -10 });
  }

  /** Construiește din timp clădirile unui sector, câte una pe cadru, ca trecerea prin portal să nu se oprească. */
  private prepareModels(sector: number) {
    if (sector === this.modelSector || this.nextModels?.sector === sector) return;
    this.jobs.add(`models-${sector}`, modelsJob([...this.units.values()], sector), (units) => (this.nextModels = { sector, units }), 2);
  }

  /** Reconstruiește clădirile pentru alt sector: fiecare lume are fabricile ei. */
  private useModels(sector: number) {
    if (sector === this.modelSector) return;
    this.modelSector = sector;
    this.jobs.drop((key) => key.startsWith('models-'));
    const ready = this.nextModels?.sector === sector ? this.nextModels.units : null;
    this.nextModels = null;
    for (const view of this.units.values()) {
      const { model, reach, anchor } = ready?.get(view.unit) ?? buildUnit(view.unit, view.rect, view.center, sector);
      this.scene.remove(view.model.root);
      disposeBuilding(view.model.root);
      view.proxy.geometry.dispose();
      view.proxy.geometry = reach;
      this.scene.add(model.root);
      view.model = model;
      view.anchor = anchor;
      // Clădirea nouă e aprinsă: `update` o stinge dacă e încă blocată.
      view.dormant = undefined;
    }
  }

  // ---------- sectorul ----------

  /** Schimbă tot ce ține de sector în afară de sol: lumina, ceața, cerul, pietrele și formațiunile. */
  private useLook(sector: number, meteorites: number) {
    const look = lookOf(sector);
    this.renderer.setClearColor(look.space);
    this.fog.color.set(look.space);
    this.ambient.color.set(look.light.sky);
    this.ambient.groundColor.set(look.light.ground);
    this.ambient.intensity = look.light.ambient;
    this.sun.color.set(look.light.sun);
    this.sun.intensity = look.light.sunPower;
    this.rockMaterial.color.set(look.rock);
    this.sky.use(sector);
    this.scenery.use(sector);
    this.props.use(sector, meteorites);
    this.useModels(sector);
    this.crew.use(sector);
  }

  /** Pune pe asteroid solul unui sector: cel întreg, dacă e gata, altfel varianta mică până se termină. */
  private useGround(sector: number) {
    this.sector = sector;
    this.jobs.drop((key) => key.startsWith('ground-') && key !== `ground-${sector}`);
    const ready = this.grounds.get(sector);
    if (ready) this.setGround(ready);
    else {
      if (sector !== this.previewSector) this.setGround(groundPreview(sector));
      this.prepareGround(sector);
    }
    this.previewSector = -1;
    // Solurile altor sectoare nu mai trebuie păstrate.
    for (const [key, texture] of this.grounds) {
      if (key !== sector && key !== sector + 1) {
        texture.dispose();
        this.grounds.delete(key);
      }
    }
  }

  /** Calculează pe bucăți solul unui sector și îl pune pe asteroid dacă sectorul e cel de acum. */
  private prepareGround(sector: number) {
    if (this.grounds.has(sector)) return;
    // Solul sectorului de acum are întâietate; cel al sectorului următor vine după parcele și contururi.
    this.jobs.add(
      `ground-${sector}`,
      groundJob(sector),
      (texture) => {
        this.grounds.set(sector, texture);
        if (sector === this.sector) this.setGround(texture);
      },
      sector === this.sector ? 0 : 3,
    );
  }

  private setGround(texture: Texture) {
    const old = this.ground;
    if (texture === old) return;
    this.ground = texture;
    const material = this.asteroid.material as MeshLambertMaterial;
    material.map = texture;
    material.needsUpdate = true;
    // Variantele mici nu se păstrează; solurile întregi rămân în `grounds` cât mai trebuie.
    if (![...this.grounds.values()].includes(old)) old.dispose();
  }

  /** Mărimea unei etichete, în puncte (0 dacă eticheta nu se vede). */
  setLabelSize(label: LabelId, width: number, height: number) {
    this.labelSizes.set(label, { w: width, h: height });
  }

  /** O valoare a ajuns în nucleu: nucleul tresare scurt. */
  private arrive(owner: Owner) {
    if (owner === 'core') return;
    const core = this.units.get('core');
    if (core) core.bounce = performance.now() / 1000;
  }

  // ---------- starea jocului ----------

  update(state: GameState, selected: TargetId | null) {
    const before = this.state;
    this.state = state;
    this.selected = selected;
    const time = performance.now() / 1000;

    if (state.sector !== this.sector) {
      this.useGround(state.sector);
      this.useLook(state.sector, meteoriteCount(state));
    }
    // Cât jucătorul culege meteoriții, solul, clădirile și planetele sectorului următor se pregătesc în fundal: portalul trece pe loc.
    if (state.antenna && hasNextSector(state)) {
      this.prepareGround(state.sector + 1);
      this.prepareModels(state.sector + 1);
      this.sky.prepare(state.sector + 1);
    }

    for (const view of this.units.values()) {
      const dormant = view.unit === ANTENNA ? !state.antenna : state.levels[view.unit] === 0;
      if (dormant !== view.dormant) {
        setDormant(view.model.root, dormant);
        view.dormant = dormant;
      }
      // Clădirea crește puțin cu fiecare stea.
      const stars = view.unit === ANTENNA ? 0 : starsAt(state.levels[view.unit]);
      view.model.root.scale.setScalar(1 + stars * 0.04);
    }
    if (before?.segments !== state.segments || before.sector !== state.sector) this.sky.setGenesis(state, before ? time : null);
    if (before?.shoots !== state.shoots || before.sector !== state.sector || isBloomOpen(before) !== isBloomOpen(state)) this.sky.setTree(state, before ? time : null);
    // Agenții: cine e angajat, cine lucrează și cine tocmai a cumpărat un nivel.
    this.crew.set(state.agents);
    if (before) for (const owner of OWNERS) if (state.agents[owner] && state.levels[owner] > before.levels[owner]) this.crew.hop(owner);

    const core = this.units.get('core')!;
    if (core.model.fill) {
      const capacity = storageCapacity(state);
      const fill = capacity.gt(0) ? Math.min(state.stock.div(capacity).toNumber(), 1) : 0;
      core.model.fill.scale.y = 0.06 + 1.1 * fill;
    }

    // Raza de la nucleu la Antenă, cât timp Antena e construită.
    if (state.antenna && !this.antennaBeam) {
      const antenna = this.units.get(ANTENNA)!;
      this.antennaBeam = beamBetween(core.anchor.clone(), antenna.anchor.clone(), LIGHT.core);
      this.scene.add(this.antennaBeam);
    } else if (!state.antenna && this.antennaBeam) {
      this.scene.remove(this.antennaBeam);
      this.antennaBeam = null;
    }

    // Meteoriții: apar când se construiește Antena (cad din cer), dispar când se culeg.
    const key = state.antenna ? `${state.sector}` : '';
    if (key !== this.spotsKey) {
      this.spotsKey = key;
      if (state.antenna) {
        const justBuilt = before !== null && !before.antenna && before.sector === state.sector;
        this.meteorites.place(meteoriteSpots(state.sector, meteoriteCount(state)), state.harvested, justBuilt ? time : null, time);
      } else this.meteorites.clear();
    }
    if (before && state.antenna) {
      for (const index of state.harvested) if (!before.harvested.includes(index)) this.meteorites.harvest(index, time);
    }

    this.city.set(this.otherCity ?? state.sector, state, before ? time : null);

    if (isPortalOpen(state)) this.portal.open(time, before !== null && !isPortalOpen(before));
    else this.portal.close();
  }

  /** Pune pe deal orașul altei lumi; null = al sectorului de acum. */
  showCity(city: number | null) {
    this.otherCity = city;
    if (this.state) this.city.set(city ?? this.state.sector, this.state, null);
  }

  onTasks(tasks: Tasks, earned: Decimal, state: GameState) {
    this.flows.onTasks(tasks, earned, state);
  }

  // ---------- cadrul ----------

  private readonly tick = (now: number) => {
    if (this.disposed || !this.active) return;
    this.frame = requestAnimationFrame(this.tick);
    this.renderFrame(now);
  };

  /**
   * Oprește desenarea cât aplicația nu e pe ecran și o reia la revenire. Pe iOS, expo-gl nu mai execută nimic
   * cât aplicația e inactivă (centrul de control, comutatorul de aplicații): cadrele cerute atunci s-ar aduna
   * și s-ar executa toate deodată la revenire.
   */
  setActive(active: boolean) {
    if (this.disposed || active === this.active) return;
    this.active = active;
    cancelAnimationFrame(this.frame);
    if (active) this.frame = requestAnimationFrame(this.tick);
  }

  /** Suprafața de desen a GLView se schimbă odată cu harta: Three.js o urmează (vezi surface.ts). */
  private syncBuffer() {
    const layout = this.measured ? { width: this.width, height: this.height } : null;
    const { width: w, height: h } = surfaceSize(this.gl, layout, Platform.OS === 'web' ? null : PixelRatio.get());
    if (w === this.bufferWidth && h === this.bufferHeight) return;
    this.bufferWidth = w;
    this.bufferHeight = h;
    this.renderer.setSize(w, h, false);
  }

  private renderFrame(now = performance.now()) {
    const time = now / 1000;
    this.jobs.run(JOB_BUDGET_MS);
    if (this.tween) {
      const t = Math.min((now - this.tween.start) / this.tween.ms, 1);
      this.pose = mixPose(this.tween.from, this.tween.to, 1 - (1 - t) ** 3);
      if (t >= 1) this.finishTween();
    }
    this.applyPose();
    const state = this.state;
    const glow = pulse(time);
    for (const view of this.units.values()) {
      if (!view.dormant) view.model.animate(time);
      const ready = state ? (view.unit === ANTENNA ? canBuildAntenna(state) : canAfford(state, view.unit)) : false;
      const selected = this.selected === view.unit;
      const material = this.outlineMaterials.get(view.unit)!;
      view.outline.visible = (ready || selected) && material.map !== null;
      material.opacity = selected ? 0.95 : 0.25 + 0.75 * glow;
      if (view.unit === 'core') {
        const t = time - view.bounce;
        view.model.root.scale.multiplyScalar(t < 0.25 ? 1 + 0.05 * Math.sin((t / 0.25) * Math.PI) : 1);
      }
    }
    this.meteorites.update(time, state ? canHarvest(state) : false);
    this.portal.update(time);
    this.crew.update(time);
    this.sky.update(time);
    this.city.update(time, this.camera.position, { ready: (id) => state !== null && canLight(state, id), selected: this.selected && lotOfTarget(this.selected) });
    this.scenery.update(time, { camera: this.camera.position, focus: this.pose, turn: CAMERA_YAW_DEG - this.pose.azimuth, distance: this.pose.distance });
    this.pebbles.visible = this.pose.distance < 20;
    this.flows.update(now, this.camera, this.width, this.height, frameAt(this.pose.u, this.pose.v).up);
    if (this.pose.distance > LABELS_UNTIL) for (let i = 2; i < this.flows.positions.length; i += 3) this.flows.positions[i] = 0;
    this.syncBuffer();
    this.renderer.render(this.scene, this.camera);
    this.gl.endFrameEXP();
    // Mărirea nucleului la sosirea unei valori ține un singur cadru: scara se reface la următoarea actualizare.
    if (state) {
      const core = this.units.get('core')!;
      core.model.root.scale.setScalar(1 + starsAt(state.levels.core) * 0.04);
    }
    this.placeLabels();
    this.sendOverlay();
  }

  /**
   * Etichetele stau deasupra clădirilor. Când două se suprapun pe ecran, rămâne cea a clădirii mai apropiate
   * de cameră (și mereu cea a țintei alese); cealaltă se ascunde până se mută camera.
   */
  private placeLabels() {
    const far = this.pose.distance > LABEL_NAMES_UNTIL;
    if (far !== this.far) {
      this.far = far;
      this.overlay.setFar(far);
    }
    const point = new Vector3();
    const shown: { id: LabelId; at: number; x: number; y: number; depth: number }[] = [];
    const labels = [...this.units.values()].map(({ unit, index, anchor }): { id: LabelId; index: number; anchor: Vector3 } => ({ id: unit, index, anchor }));
    labels.push({ id: CITY_ID, index: UNITS.length, anchor: this.city.anchor });
    for (const { id, index, anchor } of labels) {
      const at = index * 3;
      point.copy(anchor).project(this.camera);
      const visible = point.z < 1 && point.x > -1.3 && point.x < 1.3 && point.y > -1.3 && point.y < 1.3;
      const x = ((point.x + 1) / 2) * this.width;
      let y = ((1 - point.y) / 2) * this.height;
      // Orașul e înalt și departe: eticheta lui rămâne întreagă sub marginea de sus a hărții.
      if (id === CITY_ID && y > 0) y = Math.max(y, (this.labelSizes.get(id)?.h ?? 28) + 6);
      this.labelData[at] = x;
      this.labelData[at + 1] = y;
      this.labelData[at + 2] = 0;
      if (visible && this.pose.distance <= LABELS_UNTIL) shown.push({ id, at, x, y, depth: this.selected === id ? -Infinity : point.z });
    }
    shown.sort((a, b) => a.depth - b.depth);
    const placed: { l: number; t: number; r: number; b: number }[] = [];
    for (const { id, at, x, y } of shown) {
      const size = this.labelSizes.get(id) ?? { w: 96, h: 28 };
      if (size.w === 0) continue;
      const box = { l: x - size.w / 2, t: y - size.h, r: x + size.w / 2, b: y };
      const overlaps = placed.some((o) => box.l < o.r - 3 && box.r > o.l + 3 && box.t < o.b - 3 && box.b > o.t + 3);
      if (overlaps) continue;
      placed.push(box);
      this.labelData[at + 2] = 1;
    }
  }

  /** Trimite pozițiile spre stratul React Native doar dacă s-au schimbat (camera stă, valorile nu curg: nimic). */
  private sendOverlay() {
    const labels = this.labelData;
    const flows = this.flows.positions;
    let changed = this.sentFlows.length !== flows.length;
    for (let i = 0; i < labels.length && !changed; i++) if (Math.abs(labels[i] - this.sentLabels[i]) > 0.05) changed = true;
    for (let i = 0; i < flows.length && !changed; i++) if (Math.abs(flows[i] - this.sentFlows[i]) > 0.05) changed = true;
    if (!changed) return;
    for (let i = 0; i < labels.length; i++) this.sentLabels[i] = labels[i];
    this.sentFlows.length = flows.length;
    for (let i = 0; i < flows.length; i++) this.sentFlows[i] = flows[i];
    this.overlay.frame(labels.slice(), flows.slice());
  }

  /** Mărimea hărții, în puncte (din `onLayout`). */
  resize(width: number, height: number) {
    this.width = Math.max(width, 1);
    this.height = Math.max(height, 1);
    this.measured = true;
    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();
    if (this.active) this.renderFrame();
  }

  // ---------- camera ----------

  private limits() {
    const free = this.settings.mode === 'free';
    return {
      minDistance: free ? FREE_DISTANCE_MIN : CAMERA_DISTANCE_MIN,
      maxDistance: free ? FREE_DISTANCE_MAX : CAMERA_DISTANCE_MAX,
    };
  }

  /** Înclinarea cerută de mod; în modul liber rămâne cea aleasă de jucător, între limite. */
  private modeElevation(current: number) {
    if (this.settings.mode === 'fixed') return CAMERA_TILT_DEG;
    if (this.settings.mode === 'custom') return this.settings.tilt;
    return clamp(current, FREE_TILT_MIN, FREE_TILT_MAX);
  }

  /** Limitele camerei: punctul privit rămâne deasupra hărții, iar distanța și înclinarea între limitele modului. */
  private clampPose(pose: Pose): Pose {
    const { minDistance, maxDistance } = this.limits();
    return {
      u: clamp(pose.u, BOUNDS.minU, BOUNDS.maxU),
      v: clamp(pose.v, BOUNDS.minV, BOUNDS.maxV),
      distance: clamp(pose.distance, minDistance, maxDistance),
      elevation: this.settings.mode === 'free' ? clamp(pose.elevation, FREE_TILT_MIN, FREE_TILT_MAX) : pose.elevation,
      azimuth: pose.azimuth,
    };
  }

  /** Așază camera. Stă mereu mai sus decât cea mai înaltă clădire; de aproape, obiectivul face restul zoom-ului. */
  private applyPose() {
    const { distance, fov } = lens(this.pose, CAMERA_FOV_DEG, CAMERA_CLEARANCE);
    const { position, target, up } = poseCamera({ ...this.pose, distance });
    this.camera.position.copy(position);
    this.camera.up.copy(up);
    this.camera.lookAt(target);
    if (this.camera.fov !== fov) {
      this.camera.fov = fov;
      this.camera.updateProjectionMatrix();
    }
    this.camera.updateMatrixWorld();
    this.fog.density = FOG_DENSITY * Math.min(1, FOG_FULL_UNTIL / distance);
  }

  private finishTween() {
    const tween = this.tween;
    if (!tween) return;
    this.tween = null;
    clearTimeout(tween.timer);
    this.pose = tween.to;
    tween.done();
  }

  /** Mută camera lin până la o poziție. Se termină și dacă aplicația nu desenează cadre (în fundal). */
  private animateTo(to: Pose, ms: number): Promise<void> {
    if (this.tween) this.finishTween();
    return new Promise((resolve) => {
      const timer = setTimeout(() => {
        this.finishTween();
        this.applyPose();
      }, ms + 120);
      this.tween = { from: { ...this.pose }, to: this.clampPose(to), start: performance.now(), ms, done: resolve, timer };
    });
  }

  private stopTween() {
    if (!this.tween) return;
    clearTimeout(this.tween.timer);
    const done = this.tween.done;
    this.tween = null;
    done();
  }

  /** Schimbă modul camerei; trecerea între moduri e lină. Rotirea aleasă de jucător rămâne. */
  setView(settings: ViewSettings, animate = true) {
    this.settings = settings;
    const to = this.clampPose({ ...this.pose, elevation: this.modeElevation(this.pose.elevation) });
    if (animate) void this.animateTo(to, VIEW_MS);
    else {
      this.pose = to;
      this.applyPose();
    }
  }

  /** Readuce camera la privirea de la pornire, în modul curent. */
  resetCamera() {
    void this.animateTo(
      { ...START, distance: CAMERA_DISTANCE, elevation: this.settings.mode === 'free' ? CAMERA_TILT_DEG : this.modeElevation(CAMERA_TILT_DEG), azimuth: CAMERA_YAW_DEG },
      VIEW_MS,
    );
  }

  /** Rotește asteroidul cu `degrees` (pozitiv = în sens invers acelor de ceasornic), lin. Merge în orice mod. */
  rotate(degrees: number) {
    void this.animateTo({ ...this.pose, azimuth: this.pose.azimuth - degrees }, ROTATE_MS);
  }

  /** Locul unei ținte pe hartă (pixeli). */
  private pointOf(target: TargetId): Point | null {
    if (target === PORTAL_ID) return PORTAL;
    if (target === CITY_ID || lotOfTarget(target) !== null) return CITY_POINT;
    const index = meteoriteIndex(target);
    if (index !== null) return this.meteorites.slot(index)?.point ?? null;
    const view = this.units.get(target as UnitId);
    return view ? view.center : null;
  }

  /** Aduce ținta în fața camerei, puțin sub mijloc (deasupra încape cardul), și întoarce dreptunghiul ei pe ecran. */
  async focus(target: TargetId): Promise<Box | null> {
    const point = this.pointOf(target);
    if (!point) return null;
    const { u, v } = toFlat(point);
    const pose = { ...this.pose, distance: clamp(this.pose.distance, FOCUS_DISTANCE_MIN, FOCUS_DISTANCE_MAX) };
    const { distance, fov } = lens(pose, CAMERA_FOV_DEG, CAMERA_CLEARANCE);
    const lead = leadDistance({ ...pose, distance }, fov, 0.4);
    const f = forwardFlat(pose.azimuth);
    await this.animateTo({ ...pose, u: u + f.u * lead, v: v + f.v * lead }, FOCUS_MS);
    this.applyPose();
    return this.screenRect(target);
  }

  /** Camera zboară spre oraș, cât să încapă tot dealul, și pe lățime, și pe înălțime, deasupra panoului lui. */
  async focusCity(): Promise<void> {
    const half = Math.tan((CAMERA_FOV_DEG * Math.PI) / 360);
    const free = clamp(1 - CITY_PANEL / this.height, 0.35, 1);
    const distance = Math.max(CITY_REACH / (half * this.camera.aspect), (CITY_ABOVE + CITY_BELOW) / 2 / (half * free));
    // Mijlocul orașului vine la mijlocul locului liber: privirea coboară dacă panoul acoperă mult.
    const lower = (1 - free) * half * distance - (CITY_ABOVE - CITY_BELOW) / 2;
    const back = lower / Math.sin((CITY_TILT * Math.PI) / 180);
    const f = forwardFlat(CITY_AZIMUTH);
    await this.animateTo({ u: CITY_SPOT.u - f.u * back, v: CITY_SPOT.v - f.v * back, distance, elevation: CITY_TILT, azimuth: CITY_AZIMUTH }, CITY_MS);
  }

  /** Camera intră în vârtejul portalului (prima jumătate a trecerii în sectorul următor). */
  async enterPortal(): Promise<void> {
    const { u, v } = toFlat(PORTAL);
    // Vârtejul e deasupra solului, deci privirea trece prin el și ajunge pe sol puțin mai departe.
    const ahead = PORTAL_HEIGHT / Math.tan((this.pose.elevation * Math.PI) / 180);
    const f = forwardFlat(this.pose.azimuth);
    await this.animateTo({ ...this.pose, u: u + f.u * ahead, v: v + f.v * ahead, distance: PORTAL_DIVE }, 480);
  }

  // ---------- atingerile ----------

  private ndc(x: number, y: number) {
    return new Vector2((x / this.width) * 2 - 1, -((y / this.height) * 2 - 1));
  }

  /** Punctul de sub un punct al ecranului, pe harta plană, la `height` deasupra solului; null dacă acolo e cer. */
  private groundAt(x: number, y: number, height = 0): Flat | null {
    this.raycaster.setFromCamera(this.ndc(x, y), this.camera);
    const { origin, direction } = this.raycaster.ray;
    const t = raySphere(origin, direction, height);
    return t === null ? null : flatAt(origin.clone().addScaledVector(direction, t));
  }

  /** Ce apucă un deget sau cursorul: un punct de pe o clădire (cu înălțimea lui) sau solul; null pe cer. */
  private grabAt(x: number, y: number): Grab | null {
    this.raycaster.setFromCamera(this.ndc(x, y), this.camera);
    const hit = this.raycaster.intersectObjects([...this.units.values()].map((view) => view.proxy), false)[0];
    const height = hit ? Math.max(heightAt(hit.point), 0) : 0;
    const at = this.groundAt(x, y, height);
    return at && { ...at, height };
  }

  /** Eticheta de sub un punct al ecranului, dacă se vede (și etichetele se pot atinge, ca și clădirile). */
  private labelAt(x: number, y: number): LabelId | null {
    for (let i = 0; i < LABEL_COUNT; i++) {
      const at = i * 3;
      if (this.labelData[at + 2] < 0.5) continue;
      const id: LabelId = UNITS[i] ?? CITY_ID;
      const size = this.labelSizes.get(id);
      if (!size || size.w === 0) continue;
      const lx = this.labelData[at];
      const ly = this.labelData[at + 1];
      if (x >= lx - size.w / 2 && x <= lx + size.w / 2 && y >= ly - size.h && y <= ly) return id;
    }
    return null;
  }

  /** Ce țintă e sub un punct al ecranului: o etichetă, o clădire, un meteorit, portalul sau o bucată din oraș. */
  targetAt(x: number, y: number): TargetId | null {
    const label = this.labelAt(x, y);
    if (label) return label;
    this.raycaster.setFromCamera(this.ndc(x, y), this.camera);
    const candidates: Object3D[] = [...[...this.units.values()].map((view) => view.proxy), this.meteorites.hits, ...this.city.hits];
    if (this.portal.isOpen) candidates.push(this.portal.hit);
    const hit = this.raycaster.intersectObjects(candidates, false)[0];
    if (!hit) return null;
    if (hit.object === this.meteorites.hits && hit.instanceId !== undefined) {
      return this.meteorites.slot(hit.instanceId)?.present ? meteoriteId(hit.instanceId) : null;
    }
    if (hit.object === this.portal.hit) return PORTAL_ID;
    return (hit.object.userData.target as TargetId) ?? null;
  }

  /** Dreptunghiul unei ținte pe ecran (în puncte, față de colțul hărții): cardul se ancorează de el. */
  screenRect(target: TargetId): Box | null {
    let box: Box3 | null = null;
    const index = meteoriteIndex(target);
    const lot = lotOfTarget(target);
    if (target === PORTAL_ID) box = new Box3().setFromObject(this.portal.hit, false);
    else if (target === CITY_ID || lot !== null) box = new Box3().setFromObject((lot !== null && this.city.proxyOf(lot)) || this.city.group, false);
    else if (index !== null) {
      const slot = this.meteorites.slot(index);
      if (!slot) return null;
      const { u, v } = toFlat(slot.point);
      const center = surfacePoint(u, v, 0.4);
      box = new Box3().setFromCenterAndSize(center, new Vector3(1.1, 1.1, 1.1));
    } else {
      const view = this.units.get(target as UnitId);
      if (!view) return null;
      box = new Box3().setFromObject(view.proxy, false);
    }
    let left = Infinity;
    let top = Infinity;
    let right = -Infinity;
    let bottom = -Infinity;
    const corner = new Vector3();
    for (let i = 0; i < 8; i++) {
      corner.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).project(this.camera);
      const x = ((corner.x + 1) / 2) * this.width;
      const y = ((1 - corner.y) / 2) * this.height;
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }
    return { left, top, width: right - left, height: bottom - top };
  }

  /** Mută camera astfel încât punctul apucat să ajungă sub degetul de la (x, y). */
  private keepUnder(grab: Grab, x: number, y: number) {
    for (let i = 0; i < 3; i++) {
      const now = this.groundAt(x, y, grab.height);
      if (!now) return;
      this.pose = this.clampPose({ ...this.pose, u: this.pose.u + grab.u - now.u, v: this.pose.v + grab.v - now.v });
      this.applyPose();
    }
  }

  private startGesture() {
    const points = [...this.pointers.values()];
    if (points.length === 0) {
      this.gesture = null;
      return;
    }
    const [a, b] = points;
    const middle = b ? { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } : a;
    const grab = this.grabAt(middle.x, middle.y);
    // Un deget pus pe cer (dincolo de orizont) nu are sol de apucat: învârte asteroidul.
    this.gesture = {
      kind: b ? 'pinch' : grab ? 'pan' : 'spin',
      grab,
      startX: middle.x,
      startY: middle.y,
      spread: b ? Math.hypot(a.x - b.x, a.y - b.y) : 0,
      angle: b ? Math.atan2(b.y - a.y, b.x - a.x) : 0,
      pose: { ...this.pose },
    };
  }

  /** Degete noi pe hartă. */
  touchesDown(touches: readonly TouchPoint[]) {
    for (const touch of touches) {
      this.stopTween();
      this.pointers.set(touch.id, { x: touch.x, y: touch.y });
      if (this.pointers.size === 1) this.moved = false;
      else this.moved = true; // două degete nu deschid nicio țintă
    }
    this.startGesture();
  }

  /**
   * Degetele s-au mișcat: tragere (harta urmează degetul; pe cer, asteroidul se învârte), ciupit (zoom) și
   * răsucire (rotire, în orice mod); în modul liber, cele două degete trase în sus sau în jos înclină camera.
   */
  touchesMove(touches: readonly TouchPoint[]) {
    let known = false;
    for (const touch of touches) {
      if (!this.pointers.has(touch.id)) continue;
      known = true;
      this.pointers.set(touch.id, { x: touch.x, y: touch.y });
    }
    const gesture = this.gesture;
    if (!known || !gesture) return;
    const points = [...this.pointers.values()];
    const free = this.settings.mode === 'free';
    if (gesture.kind === 'spin' && points.length === 1) {
      const dx = points[0].x - gesture.startX;
      if (!this.moved && Math.hypot(dx, points[0].y - gesture.startY) < DRAG_THRESHOLD) return;
      this.moved = true;
      this.pose = this.clampPose({ ...gesture.pose, azimuth: gesture.pose.azimuth - dx * TURN_PER_PX });
      this.applyPose();
    } else if (gesture.kind === 'pan' && points.length === 1) {
      if (!this.moved && Math.hypot(points[0].x - gesture.startX, points[0].y - gesture.startY) < DRAG_THRESHOLD) return;
      this.moved = true;
      if (gesture.grab) this.keepUnder(gesture.grab, points[0].x, points[0].y);
    } else if (points.length >= 2) {
      const [a, b] = points;
      const spread = Math.hypot(a.x - b.x, a.y - b.y);
      const middle = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      const distance = gesture.spread > 0 ? (gesture.pose.distance * gesture.spread) / Math.max(spread, 1) : gesture.pose.distance;
      // Răsucirea celor două degete rotește asteroidul, în orice mod.
      const turn = ((Math.atan2(b.y - a.y, b.x - a.x) - gesture.angle) * 180) / Math.PI;
      if (free) {
        // Modul liber: ciupit = zoom, răsucit = rotire, trase în sus sau în jos = înclinare.
        this.pose = this.clampPose({
          ...gesture.pose,
          distance,
          azimuth: gesture.pose.azimuth - turn,
          elevation: gesture.pose.elevation + (middle.y - gesture.startY) * TILT_PER_PX,
        });
        this.applyPose();
      } else {
        this.pose = this.clampPose({ ...this.pose, distance, azimuth: gesture.pose.azimuth - turn });
        this.applyPose();
        if (gesture.grab) this.keepUnder(gesture.grab, middle.x, middle.y);
      }
    }
    this.events.onMove();
  }

  /** Zoom cu rotița mouse-ului (pe web): `factor` peste 1 depărtează camera. Punctul de sub cursor rămâne pe loc. */
  zoomAt(factor: number, x: number, y: number) {
    this.stopTween();
    const grab = this.grabAt(x, y);
    this.pose = this.clampPose({ ...this.pose, distance: this.pose.distance * factor });
    this.applyPose();
    if (grab) this.keepUnder(grab, x, y);
    this.events.onMove();
  }

  /** Degete ridicate (sau gestul întrerupt de sistem, `cancelled`). O atingere scurtă alege ținta de sub deget. */
  touchesUp(touches: readonly TouchPoint[], cancelled = false) {
    for (const touch of touches) {
      if (!this.pointers.has(touch.id)) continue;
      const single = this.pointers.size === 1;
      this.pointers.delete(touch.id);
      if (single && !this.moved && !cancelled) {
        const target = this.targetAt(touch.x, touch.y);
        if (target) {
          const rect = this.screenRect(target);
          if (rect) this.events.onSelect(target, rect);
        } else this.events.onTapEmpty();
      }
    }
    this.startGesture();
  }

  dispose() {
    this.disposed = true;
    this.jobs.clear();
    cancelAnimationFrame(this.frame);
    this.stopTween();
    this.flows.dispose();
    this.renderer.dispose();
  }
}
