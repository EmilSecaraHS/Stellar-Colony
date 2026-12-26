// Setările ușor de schimbat, într-un singur loc. Valorile economiei sunt în balance.ts.
import type { FactoryId, Owner } from './balance';

// ---------- camera ----------

/**
 * Înclinarea camerei: unghiul dintre privirea ei și solul asteroidului, în grade. 90 = drept de sus;
 * cu cât e mai mic, cu atât privirea e mai culcată și se vede mai mult din orizontul curbat.
 * E unghiul modului „Fixed”, cel de la pornire; jucătorul îl poate schimba din setări (View mode).
 */
export const CAMERA_TILT_DEG = 35;

/** Limitele glisorului din modul „Custom angle”, în grade. */
export const CUSTOM_TILT_MIN = 20;
export const CUSTOM_TILT_MAX = 75;

/** Modul „Free cam”: cât se poate culca sau ridica privirea (deasupra solului) și cât de aproape sau departe merge camera. */
export const FREE_TILT_MIN = 14;
export const FREE_TILT_MAX = 86;
export const FREE_DISTANCE_MIN = 2.2;
export const FREE_DISTANCE_MAX = 90;

/** Rotirea camerei în jurul verticalei, în grade: 0 = nucleul sus, 45 = colonia văzută pe diagonală. */
export const CAMERA_YAW_DEG = 45;

/** Unghiul de vedere vertical al camerei, în grade. */
export const CAMERA_FOV_DEG = 40;

/**
 * Distanța camerei față de punctul privit, în unități de scenă: la pornire și limitele zoom-ului.
 * Pe telefon se schimbă ciupind ecranul, pe desktop cu rotița. De aproape se vede o singură clădire,
 * de departe întreg asteroidul.
 */
export const CAMERA_DISTANCE = 13;
export const CAMERA_DISTANCE_MIN = 2.6;
export const CAMERA_DISTANCE_MAX = 75;
/** Când jocul aduce o țintă în fața camerei, zoom-ul rămâne între aceste distanțe, ca ținta să se vadă bine. */
export const FOCUS_DISTANCE_MIN = 6;
export const FOCUS_DISTANCE_MAX = 26;

// ---------- asteroidul (scena 3D) ----------

/**
 * Raza asteroidului, în unități de scenă (o unitate = 100 px din planul hărții, deci o parcelă are 1,28).
 * Colonia stă pe calota de sus; cu cât raza e mai mică, cu atât suprafața se curbează mai tare.
 */
export const ASTEROID_RADIUS = 22;

/** Rezoluția maximă a randării (raportul de pixeli), ca jocul să rămână fluid pe telefoanele cu ecran dens. */
export const RENDER_MAX_PIXEL_RATIO = 2;

/**
 * De la ce distanță a camerei clădirile trec pe modelul simplificat (LOD). E dincolo de zoom-ul maxim, ca și de
 * departe colonia să arate întreagă; de coborât doar dacă un telefon slab are nevoie.
 */
export const LOD_DISTANCE = 110;
/** De la ce distanță etichetele clădirilor își ascund numele. */
export const LABEL_NAMES_UNTIL = 22;
/** De la ce distanță dispar cu totul etichetele și valorile de pe conducte: colonia e prea mică pentru ele. */
export const LABELS_UNTIL = 40;

// ---------- plăcile locațiilor ----------

/**
 * Mărimile plăcilor pe planul hărții, înainte de perspectivă. Fabricile de bază sunt pătrate,
 * iar cele de tier înalt (și nucleul) sunt dreptunghiuri verticale.
 */
export const TILE_PRESETS = {
  /** Compactă: pentru telefoane, cu multe locații vizibile deodată. */
  A: { square: { width: 96, height: 96 }, tall: { width: 96, height: 128 } },
  /** Echilibrată: detaliile imaginii se văd bine și placa rămâne ușor de apăsat. */
  B: { square: { width: 128, height: 128 }, tall: { width: 128, height: 176 } },
  /** Mare: pentru tabletă și desktop, unde imaginea fabricii e vedeta. */
  C: { square: { width: 160, height: 160 }, tall: { width: 160, height: 224 } },
} as const;

export type TilePresetName = keyof typeof TILE_PRESETS;
export const TILE_PRESET: TilePresetName = 'B';

/** Spațiul dintre plăci, pe planul hărții (16–24 px). */
export const TILE_GAP = 20;
/** Rotunjirea colțurilor plăcilor (8–12 px). */
export const TILE_RADIUS = 10;
/** De la a câta fabrică (numărând de la 1) plăcile devin dreptunghiuri verticale. */
export const TALL_FROM_TIER = 5;

// ---------- nivelurile (sectoarele) ----------

/**
 * Cât durează nivelul 1, în minute de joc activ, pentru un jucător care cumpără bine. Ritmul economiei
 * se potrivește după această valoare (PACE din balance.ts); `npm run simulate` verifică rezultatul.
 */
export const LEVEL1_TARGET_MINUTES = 28;

export interface Meteorites {
  /** Câți meteoriți sunt răspândiți pe hartă după ce se construiește Antena. */
  count: number;
  /** Prețul primului meteorit cules. */
  firstCost: number;
  /** De câte ori costă fiecare meteorit mai mult decât cel dinainte. */
  growth: number;
}

export interface Level {
  /** Numele sectorului, pe harta sectoarelor. */
  name: string;
  /**
   * Pragul de Stellar Energy al sectorului (toată energia strânsă de la începutul jocului).
   * Bara din HUD arată drumul spre el până la construirea Antenei.
   */
  checkpoint: number;
  /** Prețul Antenei, ultima unitate a sectorului. Se deschide după ultima fabrică. */
  antennaCost: number;
  /** Etapa de după Antenă. Când sunt culeși toți, apare portalul spre sectorul următor. */
  meteorites: Meteorites;
}

/**
 * Nivelurile, în ordine. Un sector: fabricile, apoi Antena, apoi meteoriții, apoi portalul.
 * Prin portal, colonia trece în sectorul următor: clădirile rămân cum sunt și primesc ×2
 * (SECTOR_BOOST din balance.ts), iar Antena și meteoriții o iau de la capăt.
 * Sectorul 1 are 10 meteoriți; fiecare sector următor are cu 2 mai mulți. Sezonul Living Worlds o ia de la 20.
 */
export const LEVELS: readonly Level[] = [
  { name: 'Abandoned Asteroid', checkpoint: 1e23, antennaCost: 3e21, meteorites: { count: 10, firstCost: 5e21, growth: 1.35 } },
  { name: 'Frost Belt', checkpoint: 9.5e27, antennaCost: 9.5e26, meteorites: { count: 12, firstCost: 1.9e27, growth: 1.3 } },
  { name: 'Iron Moon', checkpoint: 4.1e32, antennaCost: 6.3e31, meteorites: { count: 14, firstCost: 1.3e32, growth: 1.25 } },
  { name: 'Crimson Nebula', checkpoint: 3.2e33, antennaCost: 2e33, meteorites: { count: 16, firstCost: 1.3e33, growth: 1.2 } },
  { name: 'Galactic Rim', checkpoint: 1.8e35, antennaCost: 6e33, meteorites: { count: 18, firstCost: 3.3e33, growth: 1.2 } },
  { name: 'Star Nursery', checkpoint: 1.2e36, antennaCost: 1.9e34, meteorites: { count: 20, firstCost: 3.8e33, growth: 1.2 } },
  { name: 'Time Ruins', checkpoint: 1.6e37, antennaCost: 8.9e35, meteorites: { count: 22, firstCost: 1.7e35, growth: 1.2 } },
  { name: 'Song Halls', checkpoint: 2.4e38, antennaCost: 1.4e37, meteorites: { count: 24, firstCost: 2.9e36, growth: 1.2 } },
  { name: 'Prism Heaven', checkpoint: 3.6e39, antennaCost: 2e38, meteorites: { count: 26, firstCost: 4e37, growth: 1.2 } },
  { name: 'The First Light', checkpoint: 7.1e40, antennaCost: 2.6e39, meteorites: { count: 28, firstCost: 5.4e38, growth: 1.2 } },
  { name: 'Violet Abyss', checkpoint: 1.6e42, antennaCost: 3.5e40, meteorites: { count: 30, firstCost: 6.9e39, growth: 1.2 } },
  { name: 'Jungle Moon', checkpoint: 6.8e43, antennaCost: 3.4e42, meteorites: { count: 20, firstCost: 1.2e42, growth: 1.2 } },
  { name: 'Coral Deep', checkpoint: 9.8e44, antennaCost: 7e43, meteorites: { count: 22, firstCost: 2.3e43, growth: 1.2 } },
  { name: 'Mushroom Hollow', checkpoint: 1.7e46, antennaCost: 9.2e44, meteorites: { count: 24, firstCost: 3e44, growth: 1.2 } },
  { name: 'Firefly Marsh', checkpoint: 2.6e47, antennaCost: 1e46, meteorites: { count: 26, firstCost: 3.5e45, growth: 1.2 } },
  { name: 'Pollen Storm', checkpoint: 4.4e48, antennaCost: 1.3e47, meteorites: { count: 28, firstCost: 4.4e46, growth: 1.2 } },
  { name: 'Butterfly Vale', checkpoint: 8.8e49, antennaCost: 1.4e48, meteorites: { count: 30, firstCost: 4.9e47, growth: 1.2 } },
  { name: 'The Great Tree', checkpoint: 2.3e51, antennaCost: 1.6e49, meteorites: { count: 32, firstCost: 5.3e48, growth: 1.2 } },
];

export interface Season {
  title: string;
  /** Sezonul construiește Genesis Engine: fiecare sector al lui are un inel de terminat (vezi src/game/genesis.ts). */
  genesis?: true;
  /** Sezonul crește Copacul-lume: fiecare sector al lui are o parte a copacului (vezi src/game/worldTree.ts). */
  tree?: true;
  /** Sectoarele sezonului, de la 0. */
  sectors: readonly number[];
}

/**
 * Sezoanele: grupuri de sectoare cu o poveste comună. Sezonul 1 urcă de pe asteroidul părăsit până la marginea
 * galaxiei. Dincolo de ea e locul unde se nasc stelele: acolo toate lumile terminate lucrează împreună la Genesis
 * Engine, iar în Violet Abyss, în fața găurii negre, colonia aprinde o stea nouă. La lumina ei se trezesc planetele
 * vii din sezonul 3, unde fabricile sunt crescute, nu construite, iar agenții îngrijesc Copacul-lume. Un sezon nou se
 * adaugă aici, cu sectoarele lui în LEVELS.
 */
export const SEASONS: readonly Season[] = [
  { title: 'The Way Out', sectors: [0, 1, 2, 3, 4] },
  { title: 'Heart of Creation', sectors: [5, 6, 7, 8, 9, 10], genesis: true },
  { title: 'Living Worlds', sectors: [11, 12, 13, 14, 15, 16, 17], tree: true },
];

/** Inelele Genesis Engine, câte unul pentru fiecare sector al sezonului. */
export const RING_NAMES: readonly string[] = ['Cradle Ring', 'Hour Ring', 'Choir Ring', 'Prism Ring', 'Dawn Ring', 'Abyss Ring'];

/** Părțile Copacului-lume, câte una pentru fiecare sector al sezonului, de la rădăcini la coroană. */
export const TREE_PARTS: readonly string[] = ['Roots', 'Trunk', 'Boughs', 'Leaves', 'Buds', 'Blossoms', 'Crown'];

// ---------- capitolele: misiunile și upgrade-urile ----------

/** O misiune: o țintă de atins, cu bară de progres în panoul de misiuni. */
export type Mission =
  /** Deblochează o fabrică. */
  | { kind: 'unlock'; unit: FactoryId }
  /** Duce o fabrică sau nucleul la un nivel. */
  | { kind: 'level'; unit: Owner; level: number }
  /** Strânge atâta Stellar Energy de la începutul jocului. */
  | { kind: 'earn'; amount: number }
  /** Ajunge la atâta Stellar Energy pe secundă. */
  | { kind: 'income'; amount: number }
  /** Construiește Antena sectorului capitolului. */
  | { kind: 'antenna' }
  /** Culege toți meteoriții sectorului capitolului. */
  | { kind: 'meteorites' }
  /** Descoperă toate locurile de pe Star Map din zona sectorului capitolului. */
  | { kind: 'chart' }
  /** Aprinde tot orașul sectorului capitolului. */
  | { kind: 'city' }
  /** Termină inelul din Genesis Engine al sectorului capitolului. */
  | { kind: 'ring' }
  /** Duce un avanpost, oricare, la un nivel. */
  | { kind: 'outpost'; level: number }
  /** Crește partea din Copacul-lume a sectorului capitolului. */
  | { kind: 'part' }
  /** Antrenează un agent, oricare, până la un nivel. */
  | { kind: 'train'; level: number };

/** Un upgrade din panoul Perks, cu treapta lui (de la 1): de exemplu a doua treaptă de producție a nucleului. */
export type ChapterUpgrade =
  | { kind: 'multiplier'; owner: Owner; tier: number }
  | { kind: 'speed'; owner: FactoryId; tier: number }
  | { kind: 'storage'; tier: number }
  | { kind: 'revenue'; tier: number };

export interface Chapter {
  title: string;
  /** Sectoarele (nivelurile) capitolului, de la 0. Capitolul e cel curent cât timp colonia e într-unul din ele. */
  sectors: readonly number[];
  missions: readonly Mission[];
  upgrades: readonly ChapterUpgrade[];
}

const unlock = (unit: FactoryId): Mission => ({ kind: 'unlock', unit });
const level = (unit: Owner, target: number): Mission => ({ kind: 'level', unit, level: target });
const earn = (amount: number): Mission => ({ kind: 'earn', amount });
const perSecond = (amount: number): Mission => ({ kind: 'income', amount });
const ANTENNA_MISSION: Mission = { kind: 'antenna' };
const METEORITES_MISSION: Mission = { kind: 'meteorites' };
const CHART_MISSION: Mission = { kind: 'chart' };
const CITY_MISSION: Mission = { kind: 'city' };
const RING_MISSION: Mission = { kind: 'ring' };
const outpost = (target: number): Mission => ({ kind: 'outpost', level: target });
const PART_MISSION: Mission = { kind: 'part' };
const train = (target: number): Mission => ({ kind: 'train', level: target });
const output = (owner: Owner, tier: number): ChapterUpgrade => ({ kind: 'multiplier', owner, tier });
const speed = (owner: FactoryId, tier: number): ChapterUpgrade => ({ kind: 'speed', owner, tier });

/**
 * Capitolele, în ordine: fiecare e o perioadă a jocului (capitolul 1 = sectorul 1). Panoul de misiuni arată
 * capitolul curent; cele trecute se pot deschide din tab-uri, iar cele viitoare apar blocate.
 */
export const CHAPTERS: readonly Chapter[] = [
  {
    title: 'First Light',
    sectors: [0],
    missions: [
      unlock('f2'),
      level('f1', 25),
      unlock('f3'),
      unlock('f4'),
      level('core', 25),
      earn(1e9),
      unlock('f5'),
      unlock('f6'),
      unlock('f7'),
      perSecond(1e15),
      unlock('f8'),
      ANTENNA_MISSION,
      METEORITES_MISSION,
      CITY_MISSION,
      CHART_MISSION,
    ],
    upgrades: [
      { kind: 'revenue', tier: 1 },
      output('f1', 1),
      output('core', 1),
      { kind: 'storage', tier: 1 },
      output('f2', 1),
      speed('f1', 1),
      output('f3', 1),
      { kind: 'revenue', tier: 2 },
    ],
  },
  {
    title: 'Into the Cold',
    sectors: [1],
    missions: [level('f5', 100), level('f6', 100), level('f7', 100), level('f8', 100), level('core', 150), earn(2e27), ANTENNA_MISSION, METEORITES_MISSION, CITY_MISSION, CHART_MISSION],
    upgrades: [output('f7', 5), speed('f7', 3), output('f8', 3), speed('f8', 2), output('f7', 6), output('f8', 4)],
  },
  {
    title: 'Iron and Fire',
    sectors: [2],
    missions: [level('f5', 200), level('f6', 200), level('f7', 200), level('f8', 150), level('core', 200), perSecond(3.3e30), ANTENNA_MISSION, METEORITES_MISSION, CITY_MISSION, CHART_MISSION],
    upgrades: [output('f8', 5), speed('f8', 3), output('f8', 6)],
  },
  {
    title: 'The Red Veil',
    sectors: [3],
    missions: [level('f8', 200), earn(4e34), perSecond(1e32), ANTENNA_MISSION, METEORITES_MISSION, CITY_MISSION, CHART_MISSION],
    upgrades: [],
  },
  {
    title: 'Edge of the Galaxy',
    sectors: [4],
    missions: [earn(5e35), perSecond(3.4e32), ANTENNA_MISSION, METEORITES_MISSION, CITY_MISSION, CHART_MISSION],
    upgrades: [],
  },
  {
    title: 'Where Stars Are Born',
    sectors: [5],
    missions: [outpost(5), perSecond(4.2e33), ANTENNA_MISSION, METEORITES_MISSION, CITY_MISSION, CHART_MISSION, RING_MISSION],
    upgrades: [],
  },
  {
    title: 'The Oldest Clock',
    sectors: [6],
    missions: [outpost(10), perSecond(9e34), ANTENNA_MISSION, METEORITES_MISSION, CITY_MISSION, CHART_MISSION, RING_MISSION],
    upgrades: [],
  },
  {
    title: 'A Song for the Dark',
    sectors: [7],
    missions: [outpost(15), perSecond(1.6e36), ANTENNA_MISSION, METEORITES_MISSION, CITY_MISSION, CHART_MISSION, RING_MISSION],
    upgrades: [],
  },
  {
    title: 'Every Color at Once',
    sectors: [8],
    missions: [outpost(20), perSecond(2.9e37), ANTENNA_MISSION, METEORITES_MISSION, CITY_MISSION, CHART_MISSION, RING_MISSION],
    upgrades: [],
  },
  {
    title: 'Let There Be Light',
    sectors: [9],
    missions: [outpost(30), perSecond(5.4e38), ANTENNA_MISSION, METEORITES_MISSION, CITY_MISSION, CHART_MISSION, RING_MISSION],
    upgrades: [],
  },
  {
    title: 'Song of the Void',
    sectors: [10],
    missions: [outpost(40), perSecond(1e40), ANTENNA_MISSION, METEORITES_MISSION, CITY_MISSION, CHART_MISSION, RING_MISSION],
    upgrades: [],
  },
  ...[
    { title: 'Grown, Not Built', level: 5, income: 2.2e41 },
    { title: 'Under Two Tides', level: 10, income: 3.4e42 },
    { title: 'The Quiet Underground', level: 15, income: 4.5e43 },
    { title: 'Lights in the Reeds', level: 20, income: 6.5e44 },
    { title: 'A Storm of Gold', level: 25, income: 9e45 },
    { title: 'A Thousand Wings', level: 30, income: 1.3e47 },
    { title: 'The Tree That Holds the Sky', level: 40, income: 1.7e48 },
  ].map(
    ({ title, level: target, income }, i): Chapter => ({
      title,
      sectors: [11 + i],
      missions: [train(target), perSecond(income), ANTENNA_MISSION, METEORITES_MISSION, CITY_MISSION, CHART_MISSION, PART_MISSION],
      upgrades: [],
    }),
  ),
];

// ---------- numele fabricilor ----------

export interface NamedBuilding {
  name: string;
  /** O propoziție care leagă clădirea de cea dinainte. */
  lore: string;
}

export interface NameSet {
  title: string;
  /** Nucleul: adună tot ce produc fabricile și îl eliberează ca Stellar Energy. */
  core: NamedBuilding;
  /** Antena: ultima unitate a sectorului; găsește meteoriții de cules. */
  antenna: NamedBuilding;
  /** Cele 8 fabrici, în ordinea deblocării: fiecare e un pas tehnologic peste cea dinainte. */
  factories: readonly [NamedBuilding, NamedBuilding, NamedBuilding, NamedBuilding, NamedBuilding, NamedBuilding, NamedBuilding, NamedBuilding];
}

/** Cele cinci seturi de nume, toate pe aceeași poveste. Jocul folosește setul ales în NAME_SET. */
export const NAME_SETS = {
  1: {
    title: 'Industrial space',
    core: { name: 'Colony Core', lore: 'The Colony Core gathers what every factory makes and releases it to the colony as Stellar Energy.' },
    antenna: { name: 'Deep-Space Antenna', lore: 'The Deep-Space Antenna listens past the asteroid and finds the meteorites drifting around it. Harvest them all to open the way on.' },
    factories: [
      { name: 'Rock Forge', lore: "The Rock Forge crushes the asteroid's raw stone and smelts the colony's first usable metal." },
      { name: 'Solar Smelter', lore: "The Solar Smelter focuses starlight on the Forge's crude metal and melts it into pure alloy." },
      { name: 'Ion Refinery', lore: "The Ion Refinery purifies the molten alloy into charged ions, ready to feed the colony's first reactor." },
      { name: 'Plasma Reactor', lore: "The Plasma Reactor ignites the Refinery's ions into a plasma hot enough to power a city." },
      { name: 'Graviton Tower', lore: "The Graviton Tower bends the Reactor's plasma with artificial gravity and squeezes out energy no flame could." },
      { name: 'Quantum Matrix', lore: "The Quantum Matrix folds the Tower's gravity waves into lattices of probability, each one a battery." },
      { name: 'Stellar Heart', lore: "The Stellar Heart pours the Matrix's lattices into a captive star that beats at the colony's center." },
      { name: 'Singularity Gate', lore: 'The Singularity Gate draws on the Stellar Heart to tear open a doorway to the next sector.' },
    ],
  },
  2: {
    title: 'Technological alchemy',
    core: { name: 'Great Athanor', lore: "The Great Athanor, the alchemists' undying furnace, gathers every work and turns it into Stellar Energy." },
    antenna: { name: 'Astrolabe Spire', lore: 'The Astrolabe Spire reads the sky and marks every meteorite worth gathering for the next great work.' },
    factories: [
      { name: 'Ore Workshop', lore: 'In the Ore Workshop, the first colonists hammer asteroid ore into ingots by hand.' },
      { name: 'Crucible of Light', lore: "The Crucible of Light melts the Workshop's ingots in a pool of captured sunlight." },
      { name: 'Ether Distillery', lore: "The Ether Distillery boils the Crucible's liquid light down to a shimmering ether." },
      { name: 'Photon Alembic', lore: "The Photon Alembic condenses the Distillery's ether into pure photons, drop by drop." },
      { name: 'Nebula Furnace', lore: "The Nebula Furnace burns the Alembic's photons inside a cloud of newborn gas." },
      { name: 'Antimatter Laboratory', lore: "The Antimatter Laboratory distills the Furnace's fire into its mirror image, antimatter." },
      { name: 'Cosmic Sanctuary', lore: "The Cosmic Sanctuary balances matter against the Laboratory's antimatter in perfect silence." },
      { name: 'Altar of Infinity', lore: "The Altar of Infinity offers the Sanctuary's balance to the void and receives endless energy back." },
    ],
  },
  3: {
    title: 'Colony and expansion',
    core: { name: 'Command Base', lore: 'The Command Base gathers everything the colony makes and releases it as Stellar Energy.' },
    antenna: { name: 'Long-Range Array', lore: 'The Long-Range Array scans the sector and maps the meteorites the colony needs before it can move on.' },
    factories: [
      { name: 'Prospector Outpost', lore: 'The Prospector Outpost marks the first rich veins on the abandoned asteroid.' },
      { name: 'Extraction Station', lore: 'The Extraction Station drills the veins the Outpost found and lifts their ore to the surface.' },
      { name: 'Energy Hub', lore: "The Energy Hub turns the Station's ore into power and wires it across the young colony." },
      { name: 'Orbital Citadel', lore: "The Orbital Citadel rises on the Hub's power, a fortress that harvests energy from orbit." },
      { name: 'Collector Ring', lore: 'The Collector Ring reaches out from the Citadel to catch every stray ray around the asteroid.' },
      { name: 'Dyson Sphere', lore: 'The Dyson Sphere closes the Ring into a shell around a star and drinks all of its light.' },
      { name: 'Galactic Nexus', lore: 'The Galactic Nexus links the Sphere to distant stars and pulls their energy across the dark.' },
      { name: 'Architect of the Universe', lore: 'The Architect of the Universe uses the Nexus to shape new stars where none existed.' },
    ],
  },
  4: {
    title: 'Minimal and modern',
    core: { name: 'Hub Zero', lore: 'Hub Zero gathers every output and releases it as Stellar Energy.' },
    antenna: { name: 'Signal Mast', lore: 'Signal Mast finds the meteorites nearby. Collect them all to open the next sector.' },
    factories: [
      { name: 'Alpha Mine', lore: 'Alpha Mine cuts the first raw matter out of the asteroid.' },
      { name: 'Beta Cell', lore: "Beta Cell stores Alpha's matter as compact, stable charge." },
      { name: 'Gamma Core', lore: "Gamma Core fuses Beta's charge into a dense, radiant core." },
      { name: 'Delta Turbine', lore: "Delta Turbine spins Gamma's radiance into a steady current." },
      { name: 'Epsilon Prism', lore: "Epsilon Prism splits Delta's current into beams of pure light." },
      { name: 'Zeta Vortex', lore: "Zeta Vortex twists Epsilon's beams into a spiral that feeds itself." },
      { name: 'Omega Crown', lore: "Omega Crown rings Zeta's spiral with a halo of fusion." },
      { name: 'Absolute Echo', lore: "Absolute Echo repeats Omega's halo forever, with nothing lost." },
    ],
  },
  5: {
    title: 'Mythic cosmos',
    core: { name: 'The Pantheon', lore: "The Pantheon gathers the gods' works and grants them to the colony as Stellar Energy." },
    antenna: { name: 'Hermes’ Beacon', lore: 'Hermes’ Beacon calls the wandering stones down to the asteroid. Gather them and the way opens.' },
    factories: [
      { name: "Titans' Hammer", lore: "The Titans' Hammer splits the asteroid's rock with blows that echo through space." },
      { name: "Prometheus' Fire", lore: "Prometheus' Fire lights the rock the Hammer broke and gives the colony its first flame." },
      { name: "Aurora's Fountain", lore: "Aurora's Fountain cools Prometheus' Fire into rivers of colored light." },
      { name: 'Eye of the Storm', lore: "The Eye of the Storm whirls the Fountain's light into a tempest of pure charge." },
      { name: 'Throne of Constellations', lore: "The Throne of Constellations commands the Storm's charge to flow like starlight." },
      { name: 'Seal of Eternity', lore: "The Seal of Eternity locks the Throne's starlight so it never fades." },
      { name: 'Primordial Light', lore: 'The Primordial Light breaks the Seal and releases the first light of the universe.' },
      { name: "Creator's Dream", lore: 'The Creator\'s Dream turns the Primordial Light into worlds yet to come.' },
    ],
  },
} as const satisfies Record<number, NameSet>;

export type NameSetId = keyof typeof NAME_SETS;
/** Setul de nume folosit în joc (1–5): nucleul, Antena și fabricile primului sector. */
export const NAME_SET: NameSetId = 1;

/**
 * Fabricile fiecărui sector, în ordinea din LEVELS. La trecerea prin portal, fabricile își păstrează nivelurile,
 * dar sunt reconstruite pentru lumea nouă: alt nume, altă poveste și alt model 3D (src/scene/factories).
 */
export const SECTOR_FACTORIES: readonly NameSet['factories'][] = [
  // 1 · Abandoned Asteroid
  NAME_SETS[NAME_SET].factories,
  // 2 · Frost Belt: gheață, aburi și aurore
  [
    { name: 'Ice Drill', lore: "The Ice Drill bores through the belt's frozen crust and hauls up its oldest, bluest ice." },
    { name: 'Thermal Melter', lore: "The Thermal Melter floods the Drill's ice with heat and turns it back into water." },
    { name: 'Cryo Distillery', lore: "The Cryo Distillery splits the Melter's water and chills it into liquid fuel." },
    { name: 'Frostfire Reactor', lore: "The Frostfire Reactor burns the Distillery's fuel with a flame that is cold to the touch." },
    { name: 'Aurora Spire', lore: "The Aurora Spire lifts the Reactor's flame into the sky and weaves it into ribbons of light." },
    { name: 'Crystal Lattice', lore: "The Crystal Lattice freezes the Spire's ribbons into crystals that never lose their charge." },
    { name: 'Winter Star', lore: "The Winter Star woke when the Lattice's crystals rang together: a sun that shines without heat." },
    { name: 'Glacier Gate', lore: "The Glacier Gate opens in the Winter Star's light, an arch of ice with another sky behind it." },
  ],
  // 3 · Iron Moon: oțel, magneți și mașini grele
  [
    { name: 'Scrap Crusher', lore: "The Scrap Crusher grinds the moon's rusted plains into clean iron." },
    { name: 'Arc Furnace', lore: "The Arc Furnace melts the Crusher's iron with bolts of lightning." },
    { name: 'Rolling Mill', lore: "The Rolling Mill presses the Furnace's steel into long, glowing plates." },
    { name: 'Turbine Hall', lore: "The Turbine Hall spins blades cut from the Mill's plates and powers half the moon." },
    { name: 'Magnet Tower', lore: "The Magnet Tower feeds on the Hall's current and pulls charged dust out of Ferrum's storms." },
    { name: 'Gyro Engine', lore: "The Gyro Engine spins the Tower's dust into rings that never slow down." },
    { name: 'Fusion Anvil', lore: "The Fusion Anvil hammers the Engine's rings together until their atoms give way." },
    { name: 'Titan Railgate', lore: "The Titan Railgate fires the Anvil's energy through a ring of iron, straight across space." },
  ],
  // 4 · Crimson Nebula: lavă, obsidian și rubin
  [
    { name: 'Magma Well', lore: 'The Magma Well reaches into the glowing cracks and draws up liquid fire.' },
    { name: 'Ember Kiln', lore: "The Ember Kiln bakes the Well's fire into bricks that stay hot for a century." },
    { name: 'Crimson Alembic', lore: "The Crimson Alembic drips the Kiln's heat through red glass until only light is left." },
    { name: 'Nebula Burner', lore: "The Nebula Burner feeds the Alembic's light with gas drawn from the red sky." },
    { name: 'Obsidian Spire', lore: "The Obsidian Spire catches the Burner's sparks and sharpens them on its black edges." },
    { name: 'Ruby Prism', lore: "The Ruby Prism splits the Spire's sparks into beams that charge one another." },
    { name: 'Phoenix Nest', lore: "In the Phoenix Nest, the Prism's beams burn out and are reborn, brighter every time." },
    { name: 'Inferno Gate', lore: "The Inferno Gate stands in the Phoenix's fire and opens a road through the nebula's heart." },
  ],
  // 5 · Galactic Rim: aur, comete și temple
  [
    { name: 'Golden Quarry', lore: "The Golden Quarry follows the bright veins and cuts out the rim's living gold." },
    { name: 'Sun Mirror', lore: "The Sun Mirror melts the Quarry's gold with light gathered from the whole galaxy." },
    { name: 'Stardust Loom', lore: "The Stardust Loom spins the Mirror's molten gold into threads of stardust." },
    { name: 'Comet Forge', lore: "The Comet Forge ties the Loom's threads to passing comets and sets them alight." },
    { name: 'Celestial Obelisk', lore: "The Celestial Obelisk calls the Forge's comets into a slow procession around its peak." },
    { name: 'Astral Archive', lore: "The Astral Archive writes the Obelisk's orbits into cubes of light, so nothing is forgotten." },
    { name: 'Pulsar Throne', lore: 'The Pulsar Throne reads the Archive and beats in time with every star on the rim.' },
    { name: 'Eternity Gate', lore: "The Eternity Gate opens on the Throne's pulse and looks out beyond the galaxy." },
  ],
  // 6 · Star Nursery: nori pastel și stele abia născute
  [
    { name: 'Dust Cradle', lore: "The Dust Cradle rocks the nursery's loose dust until it settles into a warm, sleepy ball." },
    { name: 'Nebula Churn', lore: "The Nebula Churn whips the Cradle's dust into thick pink cloud, the food of young stars." },
    { name: 'Dew Collector', lore: "The Dew Collector catches the bright drops that fall when the Churn's clouds cool down." },
    { name: 'Spark Incubator', lore: "The Spark Incubator keeps the Collector's drops warm until one of them starts to glow." },
    { name: 'Lullaby Tower', lore: "The Lullaby Tower sings the Incubator's sparks to sleep, so they grow without burning out." },
    { name: 'Cloud Carousel', lore: "The Cloud Carousel turns the Tower's sleeping sparks round and round until they learn to orbit." },
    { name: 'Newborn Star', lore: 'The Newborn Star climbed down from the Carousel one morning and opened its eyes.' },
    { name: 'Moonlit Gate', lore: "The Moonlit Gate waits for the Newborn's first smile, then swings open on a silver crescent." },
  ],
  // 7 · Time Ruins: nisip, bronz și ceasuri mai vechi decât lumea
  [
    { name: 'Sand Dredger', lore: 'The Sand Dredger digs up the hours buried under the ruins, one bucket at a time.' },
    { name: 'Sundial Furnace', lore: "The Sundial Furnace bakes the Dredger's sand with the light of a noon that never ends." },
    { name: 'Clepsydra Works', lore: "The Clepsydra Works melts the Furnace's glass into slow drops and counts every one." },
    { name: 'Pendulum Reactor', lore: "The Pendulum Reactor swings on the Clepsydra's rhythm and draws power from each tick." },
    { name: 'Clock Tower', lore: "The Clock Tower gathers the Pendulum's ticks and strikes hours that have not happened yet." },
    { name: 'Astrolabe Vault', lore: "The Astrolabe Vault locks the Tower's lost hours inside rings that know every sky." },
    { name: 'Frozen Moment', lore: 'The Frozen Moment is an explosion the Vault stopped halfway: all of its power, still waiting.' },
    { name: 'Yesterday Gate', lore: 'The Yesterday Gate walks back through the Frozen Moment, to the day before the ruins fell.' },
  ],
  // 8 · Song Halls: indigo, argint și muzică
  [
    { name: 'Drum Quarry', lore: 'The Drum Quarry beats the ground until the rock underneath answers in rhythm.' },
    { name: 'Bell Foundry', lore: "The Bell Foundry casts the Quarry's rhythm into silver and rings it across the halls." },
    { name: 'Flute Distillery', lore: "The Flute Distillery lets the Bell's echo rise through its pipes and bottles the purest notes." },
    { name: 'Bass Reactor', lore: "The Bass Reactor turns the Distillery's notes down so low that the air itself makes power." },
    { name: 'Organ Spire', lore: "The Organ Spire breathes in the Reactor's thunder and plays it back as a hymn." },
    { name: 'Harp Matrix', lore: "The Harp Matrix weaves the Spire's hymn into strings of light, each tuned to one star." },
    { name: 'Choir Star', lore: "The Choir Star rose when the Harp's strings all sounded at once, and it has not stopped singing." },
    { name: 'Silence Gate', lore: 'The Silence Gate opens in the pause between two notes of the Choir, where every song begins.' },
  ],
  // 9 · Prism Heaven: sticlă albă și toate culorile
  [
    { name: 'Color Mill', lore: 'The Color Mill grinds white light into six bright powders, and spills a little of each.' },
    { name: 'Rainbow Press', lore: "The Rainbow Press rolls the Mill's powders into ribbons long enough to wrap a moon." },
    { name: 'Bubble Refinery', lore: "The Bubble Refinery blows the Press's ribbons into bubbles, and keeps the ones that never pop." },
    { name: 'Kaleidoscope Reactor', lore: "The Kaleidoscope Reactor spins the Refinery's bubbles into patterns that never repeat." },
    { name: 'Spectrum Lighthouse', lore: "The Spectrum Lighthouse sends the Reactor's patterns out to sea, one color for every ship." },
    { name: 'Chroma Cube', lore: "The Chroma Cube twists the Lighthouse's beams into place and solves itself every night." },
    { name: 'Diamond Sun', lore: 'The Diamond Sun is what the Cube was hiding: a light so clear that it holds every color.' },
    { name: 'Rainbow Gate', lore: "The Rainbow Gate stands where the Diamond's light bends, and for once you can reach the end." },
  ],
  // 10 · The First Light: marmură albă, aur și lumină
  [
    { name: 'Dawn Anvil', lore: 'The Dawn Anvil strikes the first spark of every morning, before there is a sky to hold it.' },
    { name: 'Halo Kiln', lore: "The Halo Kiln bakes the Anvil's sparks into rings of gold that never cool." },
    { name: 'Well of Light', lore: "The Well of Light fills with what the Kiln's halos leave behind, and it has no bottom." },
    { name: 'Seraph Engine', lore: 'The Seraph Engine beats six wings over the Well and lifts its light toward the heavens.' },
    { name: 'Dawn Spire', lore: "The Dawn Spire winds the Engine's light into a stair that only starlight can climb." },
    { name: 'Lotus Archive', lore: 'The Lotus Archive opens at the top of the Spire and remembers how each star was made.' },
    { name: 'Genesis Heart', lore: 'The Genesis Heart beats with everything the Archive knows. It is almost ready to shine.' },
    { name: 'Creation Gate', lore: 'The Creation Gate opens inside the Genesis Heart. Beyond it, there is only what you make.' },
  ],
  // 11 · Violet Abyss: ametist, eter și muzica golului
  [
    { name: 'Geode Cracker', lore: "The Geode Cracker splits the moon's violet geodes and sets the amethyst inside them free." },
    { name: 'Prism Crucible', lore: "The Prism Crucible melts the Cracker's amethyst into glass that remembers every color." },
    { name: 'Aether Fountain', lore: "The Aether Fountain draws cool aether out of the Crucible's glass and lets it rise in rings." },
    { name: 'Plasma Orchid', lore: "The Plasma Orchid drinks the Fountain's aether and opens its petals around a heart of plasma." },
    { name: 'Resonance Fork', lore: "The Resonance Fork hums with the Orchid's plasma until the whole violet sky sings along." },
    { name: 'Echo Hourglass', lore: "The Echo Hourglass catches the Fork's song and pours it back out, twice as loud." },
    { name: 'Eclipse Crown', lore: "The Eclipse Crown hangs a dark moon before the Hourglass's glow and wears the light around it." },
    { name: 'Void Gate', lore: "The Void Gate opens in the Eclipse's shadow, at the edge of the black hole, where the maps end." },
  ],
  // 12 · Jungle Moon: liane, frunze uriașe și plante care mușcă
  [
    { name: 'Vine Digger', lore: "The Vine Digger's roots grip the moon's soft soil and pull its sleeping energy up, bucket by bucket." },
    { name: 'Sunleaf Kiln', lore: "The Sunleaf Kiln spreads its giant leaves and dries the Digger's soil in borrowed sunlight." },
    { name: 'Pitcher Distillery', lore: "The Pitcher Distillery fills its cups with the Kiln's warm mist, and lets it turn sweet." },
    { name: 'Snapjaw Reactor', lore: 'The Snapjaw Reactor bites down on every spark that comes too close to the sweet cups.' },
    { name: 'Canopy Tower', lore: "The Canopy Tower carries the Snapjaw's heat up through three floors of leaves, to the first light of the day." },
    { name: 'Orchid Archive', lore: 'The Orchid Archive keeps one memory in each flower, and opens only the one you ask for.' },
    { name: 'Jungle Heart', lore: 'The Jungle Heart is a seed that never stopped beating. The whole forest keeps its rhythm.' },
    { name: 'Liana Gate', lore: 'The Liana Gate was braided by the forest itself. Pull the green curtain aside and step through.' },
  ],
  // 13 · Coral Deep: recif, perle și lumini din adânc
  [
    { name: 'Clam Quarry', lore: 'The Clam Quarry opens at high tide, and closes only when its basket is full of glittering sand.' },
    { name: 'Coral Kiln', lore: "The Coral Kiln bakes the Clam's sand into branches, each one a little redder than the last." },
    { name: 'Tide Pump', lore: 'The Tide Pump breathes in with one moon and out with the other, and never misses a wave.' },
    { name: 'Eel Reactor', lore: "The Eel Reactor is home to two electric eels. They race the Pump's water in circles, just for fun." },
    { name: 'Kelp Tower', lore: 'The Kelp Tower bends with every current, so no storm has ever broken it.' },
    { name: 'Nautilus Vault', lore: 'The Nautilus Vault stores each day of the reef in a new room, and moves into it at night.' },
    { name: 'Pearl Moon', lore: 'The Pearl Moon grew around a single grain of starlight. The tides have followed it ever since.' },
    { name: 'Whirlpool Gate', lore: 'The Whirlpool Gate spins at the bottom of the sea. What it swallows comes out dry, somewhere else.' },
  ],
  // 14 · Mushroom Hollow: pălării portocalii, spori și lumini sub pământ
  [
    { name: 'Truffle Digger', lore: 'The Truffle Digger follows its nose, and has never once come back with an empty barrow.' },
    { name: 'Puffball Kiln', lore: "The Puffball Kiln swells with the Digger's heat, then lets it all out in one golden puff." },
    { name: 'Dewcap Still', lore: 'The Dewcap Still collects what drips from its own hat, drop by patient drop.' },
    { name: 'Spore Reactor', lore: "The Spore Reactor shakes its hat, and every spore lights up on the Still's dew." },
    { name: 'Toadstool Tower', lore: 'The Toadstool Tower grew a new hat for every year it has spent in the dark.' },
    { name: 'Mycelium Matrix', lore: 'The Mycelium Matrix connects everything under the hollow. It knows what the roots are saying.' },
    { name: 'Glowcap Heart', lore: "The Glowcap Heart is the hollow's lantern. When it dims, the whole forest holds its breath." },
    { name: 'Fairy Ring Gate', lore: 'The Fairy Ring Gate opens for anyone who steps between its mushrooms without asking why.' },
  ],
  // 15 · Firefly Marsh: broaște, nuferi și licurici, noaptea
  [
    { name: 'Frog Dredger', lore: "The Frog Dredger's tongue reaches the bottom of the marsh, and comes back with glowing mud." },
    { name: 'Reed Furnace', lore: "The Reed Furnace burns the Frog's mud slowly, in seven cattails that whistle as they glow." },
    { name: 'Lily Refinery', lore: "The Lily Refinery floats on the Furnace's warm water and folds each drop into a petal." },
    { name: 'Firefly Reactor', lore: 'The Firefly Reactor is only a jar with its lid open. The fireflies stay because they like it.' },
    { name: 'Willow Tower', lore: 'The Willow Tower lets its lights hang down to the water, so nobody gets lost in the dark.' },
    { name: 'Dragonfly Loom', lore: 'The Dragonfly Loom weaves the paths of the night into a map that never stops moving.' },
    { name: 'Marsh Moon', lore: 'The Marsh Moon fell into the water long ago. The herons agreed not to tell the sky.' },
    { name: 'Mist Gate', lore: 'The Mist Gate has no doors, only fog between two old trees. The fireflies show the way.' },
  ],
  // 16 · Pollen Storm: albine, miere și flori-soare
  [
    { name: 'Bee Quarry', lore: "The Bee Quarry's workers cut gold dust out of the wind and carry it home on their knees." },
    { name: 'Honey Press', lore: "The Honey Press turns the bees' dust into the first slow, shining drops." },
    { name: 'Honey Fountain', lore: 'The Honey Fountain pours the same honey from cup to cup until it starts to glow.' },
    { name: 'Hive Reactor', lore: 'The Hive Reactor hums on one note. If it ever changes the tune, run.' },
    { name: 'Sunflower Tower', lore: 'The Sunflower Tower turns its head after the light, and finds it even inside the storm.' },
    { name: 'Honeycomb Matrix', lore: 'The Honeycomb Matrix fits every thought of the hive into six neat sides.' },
    { name: "Queen's Star", lore: "The Queen's Star wears a crown of stingers and makes the whole storm bow." },
    { name: 'Dandelion Gate', lore: 'The Dandelion Gate scatters whoever walks through it, and puts them together where the wind stops.' },
  ],
  // 17 · Butterfly Vale: omizi, mătase și aripi
  [
    { name: 'Caterpillar Drill', lore: 'The Caterpillar Drill eats its way through the hill, and is always hungry for the next one.' },
    { name: 'Silk Furnace', lore: "The Silk Furnace spins the Caterpillar's crumbs into one thread, too bright to look at." },
    { name: 'Dewdrop Refinery', lore: 'The Dewdrop Refinery hangs a whole morning on its web, and rings when the wind passes.' },
    { name: 'Cocoon Reactor', lore: 'The Cocoon Reactor will not tell you what is inside. It only says: soon.' },
    { name: 'Butterfly Mill', lore: 'The Butterfly Mill has wings instead of sails, and works best when the vale is dreaming.' },
    { name: 'Chrysalis Vault', lore: 'The Chrysalis Vault keeps nine secrets, and lets one of them fly away each spring.' },
    { name: 'Monarch Star', lore: "The Monarch Star beats its wings once, and all the vale's weather changes." },
    { name: 'Wing Gate', lore: 'The Wing Gate opens like a butterfly waking up. Be quick: it never stays open for long.' },
  ],
  // 18 · The Great Tree: scoarță, chihlimbar și frunze de aur
  [
    { name: 'Root Well', lore: 'The Root Well drinks from under every world at once, and it is never thirsty.' },
    { name: 'Amber Forge', lore: "The Amber Forge hardens the Well's sap into gold you can see the past through." },
    { name: 'Sap Fountain', lore: 'The Sap Fountain runs all year. The tree says it is happy to share.' },
    { name: 'Acorn Reactor', lore: 'The Acorn Reactor holds a whole forest under its cap, still waiting for its turn.' },
    { name: 'Owl Tower', lore: 'The Owl Tower has watched every colony arrive. It says yours is the first to plant something.' },
    { name: 'Ring Archive', lore: "The Ring Archive reads the tree's rings aloud. One of them, near the edge, is about you." },
    { name: 'Golden Fruit', lore: 'The Golden Fruit ripens once in the life of a galaxy. Your agents reached it on tiptoe.' },
    { name: 'Spring Gate', lore: 'The Spring Gate stands where the last branch ends. On the other side, everything is about to bloom.' },
  ],
];

/** Talentul unui agent pe planetele vii: mai multă sevă, mai multă energie sau flori de aur mai bogate. */
export type Talent = 'speed' | 'output' | 'luck';

/** Talentele cu care pornesc agenții, până alege jucătorul: o echipă amestecată merge cel mai bine. */
export const DEFAULT_TALENTS: Record<Owner, Talent> = {
  f1: 'speed',
  f2: 'output',
  f3: 'luck',
  f4: 'speed',
  f5: 'output',
  f6: 'luck',
  f7: 'speed',
  f8: 'output',
  core: 'luck',
};

/** Numele agenților, câte unul pentru fiecare clădire. Ei rămân aceiași în toate sectoarele; doar echipamentul se schimbă. */
export const AGENT_NAMES: Record<Owner, string> = {
  f1: 'Bolt',
  f2: 'Flare',
  f3: 'Drip',
  f4: 'Fuse',
  f5: 'Orbit',
  f6: 'Qubit',
  f7: 'Nova',
  f8: 'Echo',
  core: 'Atlas',
};
