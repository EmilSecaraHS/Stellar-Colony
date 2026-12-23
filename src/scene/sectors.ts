// Înfățișarea fiecărui sector: solul, lumina, cerul, planeta și formațiunile de pe sol. Doar date, fără WebGL.
// Descrierea fiecărui sector (ideea, planeta, culorile) e în docs/art/levels.md.

/** O planetă, o lună sau un soare de pe cer. */
export interface BodyLook {
  /** `gas`: benzi de nori; `lava`: crustă neagră cu crăpături aprinse; `rock`: lună cu cratere. */
  kind: 'gas' | 'lava' | 'rock';
  /** Culorile suprafeței: la `gas`, de la polul de sud la cel de nord; la celelalte, de la închis la deschis. */
  colors: readonly string[];
  /** Cât se învolburează benzile (0 = drepte). */
  swirl?: number;
  /** Furtuna mare, ca o pată ovală. */
  storm?: string;
  /** Calote de gheață la poli. */
  caps?: string;
  radius: number;
  /** Locul pe cer, în privirea de la pornire: −1 … 1 pe orizontală și pe verticală (0,44 e orizontul). */
  at: readonly [number, number];
  /** Cu câte grade e rotit pe orizont față de privirea de la pornire: se vede când jucătorul rotește harta. */
  turn?: number;
  /** Înclinarea axei, în radiani. */
  tilt: number;
  /** Atmosfera din jurul discului. */
  halo: string;
  haloOpacity: number;
  ring?: { colors: readonly [string, string]; inner: number; outer: number; opacity: number };
}

/** Un nor al nebuloasei: textura comună (`soft` = ceață, `wisps` = fuioare), colorată. */
export interface CloudLook {
  shape: 'soft' | 'wisps';
  color: string;
  size: number;
  at: readonly [number, number];
  turn?: number;
  opacity: number;
}

export interface SectorLook {
  /** Numele planetei din document. */
  planet: string;
  ground: {
    light: string;
    dark: string;
    dust: string;
    /** Marginea luminată a craterelor. */
    rim: string;
    /** Ce s-a strâns pe fundul craterelor (gheață, cenușă); lipsește = umbră. */
    craterFill?: string;
    /** Pete mari de altă culoare: chiciură, rugină. */
    stains?: { color: string; count: number };
    /** Crăpături sau filoane: culoarea liniei, a miezului și a luminii din jur. */
    veins?: { line: string; core: string; glow: string; count: number };
  };
  /** Pietrele de pe sol. */
  rock: string;
  /** Fundalul cerului și ceața de la orizont. */
  space: string;
  light: { sky: string; ground: string; ambient: number; sun: string; sunPower: number };
  stars: readonly [string, string, string];
  clouds: readonly CloudLook[];
  bodies: readonly BodyLook[];
  /** O bandă de puncte strălucitoare peste tot cerul: gheață sau stele. */
  belt?: { color: string; count: number; tilt: number; spread: number };
  galaxy?: { core: string; arms: string; size: number; at: readonly [number, number] };
  /** Bolovani care plutesc deasupra orizontului. */
  debris: { color: string; count: number };
  /** Formațiunile de pe sol: epave, cristale, plăci de fier. */
  props: { shape: 'wreck' | 'crystal' | 'slab' | 'shard'; colors: readonly [string, string]; glow: string; glowPower: number };
}

export const SECTOR_LOOKS: readonly SectorLook[] = [
  // 1 · Abandoned Asteroid
  {
    planet: 'Azura',
    ground: { light: '#3a3449', dark: '#1c1925', dust: '#6f6684', rim: 'rgba(200,214,245,0.32)' },
    rock: '#4c455c',
    space: '#06070d',
    light: { sky: '#9aa8ff', ground: '#1c1526', ambient: 1.75, sun: '#fff0dc', sunPower: 3.1 },
    stars: ['#ffd9a8', '#a9c4ff', '#e9eefb'],
    clouds: [
      { shape: 'soft', color: '#5a3fd0', size: 330, at: [-0.5, 0.95], opacity: 0.55 },
      { shape: 'wisps', color: '#3f6bff', size: 260, at: [-0.1, 0.8], opacity: 0.5 },
      { shape: 'wisps', color: '#4a5cf0', size: 330, at: [0, 0.85], turn: 60, opacity: 0.5 },
      { shape: 'soft', color: '#a040a8', size: 320, at: [0, 0.85], turn: 120, opacity: 0.5 },
      { shape: 'wisps', color: '#7a48d8', size: 340, at: [0, 0.8], turn: 180, opacity: 0.55 },
      { shape: 'soft', color: '#3a55d8', size: 320, at: [0, 0.9], turn: 240, opacity: 0.5 },
      { shape: 'wisps', color: '#b04a9c', size: 320, at: [0, 0.8], turn: 300, opacity: 0.45 },
    ],
    bodies: [
      { kind: 'gas', colors: ['#1d2f63', '#2f4f96', '#86a9e8', '#3f66b4', '#b9d0fa', '#4a74c4', '#2a4385', '#6f95dc', '#1f3368'], swirl: 0.11, radius: 25, at: [0.4, 0.8], tilt: 0.42, halo: '#6f9bff', haloOpacity: 0.75 },
      { kind: 'rock', colors: ['#2f2a3a', '#5b536b', '#8f86a3'], radius: 7, at: [-0.42, 0.88], tilt: 0.2, halo: '#8f86c0', haloOpacity: 0.25 },
      { kind: 'gas', colors: ['#5a2f4a', '#a05a7a', '#d89ab0', '#8a4a6a', '#c07a98'], swirl: 0.1, radius: 11, at: [0.05, 0.82], turn: 180, tilt: 0.3, halo: '#e08ab8', haloOpacity: 0.5 },
    ],
    debris: { color: '#5a5268', count: 70 },
    props: { shape: 'wreck', colors: ['#59566a', '#7a6a5e'], glow: '#000000', glowPower: 0 },
  },
  // 2 · Frost Belt
  {
    planet: 'Glacia',
    ground: { light: '#3d5a72', dark: '#15222f', dust: '#a9cfe6', rim: 'rgba(224,246,255,0.55)', craterFill: '#a6d8ee', stains: { color: '#cfeefc', count: 46 } },
    rock: '#5b7c93',
    space: '#040b14',
    light: { sky: '#a8dcff', ground: '#16283a', ambient: 1.95, sun: '#eaf6ff', sunPower: 3 },
    stars: ['#d5f4ff', '#8fd0ff', '#f3fbff'],
    clouds: [
      { shape: 'wisps', color: '#23c7d9', size: 340, at: [-0.35, 0.9], opacity: 0.55 },
      { shape: 'soft', color: '#1f5fd0', size: 320, at: [0.3, 0.95], opacity: 0.5 },
      { shape: 'soft', color: '#2a78d8', size: 340, at: [0, 0.85], turn: 60, opacity: 0.5 },
      { shape: 'wisps', color: '#39e0c0', size: 340, at: [0, 0.8], turn: 120, opacity: 0.5 },
      { shape: 'soft', color: '#1f6fc8', size: 340, at: [0, 0.9], turn: 180, opacity: 0.5 },
      { shape: 'wisps', color: '#2fd0e0', size: 340, at: [0, 0.8], turn: 240, opacity: 0.5 },
      { shape: 'soft', color: '#2a90c0', size: 320, at: [0, 0.85], turn: 300, opacity: 0.45 },
    ],
    bodies: [
      { kind: 'gas', colors: ['#6fb7d6', '#8fd3ea', '#bfeaf6', '#9fdcee', '#d9f5fb', '#a5e0f0', '#86cbe4', '#c9eff8', '#7cc2dd'], swirl: 0.05, caps: '#f4fdff', radius: 23, at: [0.32, 0.8], tilt: 0.55, halo: '#9beaff', haloOpacity: 0.7, ring: { colors: ['#dff8ff', '#6fb9d8'], inner: 1.45, outer: 2.05, opacity: 0.75 } },
      { kind: 'rock', colors: ['#7ba3b8', '#b9d8e6', '#f0fbff'], radius: 6, at: [-0.45, 0.72], tilt: 0.1, halo: '#c8f2ff', haloOpacity: 0.35 },
      { kind: 'gas', colors: ['#1a3f7a', '#2f6fc0', '#6fb0ee', '#2a5ca8', '#8fc8f6'], swirl: 0.12, radius: 11, at: [0.05, 0.82], turn: 180, tilt: 0.3, halo: '#6ab4ff', haloOpacity: 0.55 },
    ],
    belt: { color: '#bfefff', count: 1500, tilt: 0.42, spread: 0.055 },
    debris: { color: '#a9d3e6', count: 46 },
    props: { shape: 'crystal', colors: ['#a9ecff', '#e2fbff'], glow: '#2f9fd0', glowPower: 0.45 },
  },
  // 3 · Iron Moon
  {
    planet: 'Ferrum',
    ground: { light: '#474a55', dark: '#191a20', dust: '#9a9eac', rim: 'rgba(222,226,238,0.4)', stains: { color: '#a4522a', count: 40 } },
    rock: '#5d6069',
    space: '#090807',
    light: { sky: '#b9c0d6', ground: '#241a14', ambient: 1.6, sun: '#ffdfb8', sunPower: 3.5 },
    stars: ['#ffd2a0', '#cfd6e6', '#f4f1ea'],
    clouds: [
      { shape: 'soft', color: '#8a4a22', size: 360, at: [0.2, 0.9], opacity: 0.42 },
      { shape: 'wisps', color: '#6d7890', size: 300, at: [-0.5, 0.95], opacity: 0.32 },
      { shape: 'wisps', color: '#70809c', size: 320, at: [0, 0.85], turn: 60, opacity: 0.35 },
      { shape: 'soft', color: '#7a4a30', size: 340, at: [0, 0.8], turn: 120, opacity: 0.42 },
      { shape: 'wisps', color: '#8a5a3a', size: 340, at: [0, 0.85], turn: 180, opacity: 0.42 },
      { shape: 'soft', color: '#4a566c', size: 340, at: [0, 0.9], turn: 240, opacity: 0.4 },
      { shape: 'wisps', color: '#94603a', size: 320, at: [0, 0.8], turn: 300, opacity: 0.4 },
    ],
    bodies: [
      { kind: 'gas', colors: ['#6a3a22', '#a8683c', '#e0b483', '#b4683a', '#f0d6ae', '#c98550', '#8a4a2a', '#e6c296', '#a05c34', '#5e3420'], swirl: 0.14, storm: '#d2502c', radius: 58, at: [0.3, 0.6], tilt: 0.28, halo: '#ff9d5c', haloOpacity: 0.5 },
      { kind: 'rock', colors: ['#3c3f48', '#737884', '#b4b8c2'], radius: 8, at: [-0.4, 0.86], tilt: 0.3, halo: '#c8ccd8', haloOpacity: 0.2 },
      { kind: 'rock', colors: ['#3a2018', '#7e4630', '#c08058'], radius: 11, at: [0.05, 0.82], turn: 180, tilt: 0.2, halo: '#d08a5c', haloOpacity: 0.3 },
    ],
    debris: { color: '#6c6a6a', count: 26 },
    props: { shape: 'slab', colors: ['#6f7480', '#8f4c2c'], glow: '#000000', glowPower: 0 },
  },
  // 4 · Crimson Nebula
  {
    planet: 'Ignis',
    ground: { light: '#4a2a31', dark: '#190d11', dust: '#a5656c', rim: 'rgba(255,190,176,0.34)', craterFill: '#2a0d10', veins: { line: '#ff5a2a', core: '#ffd08a', glow: '#ff3a1c', count: 34 } },
    rock: '#4a2a33',
    space: '#12040a',
    light: { sky: '#ff9fae', ground: '#2e0b12', ambient: 1.6, sun: '#ffc9a6', sunPower: 3 },
    stars: ['#ffb0a0', '#ffd6e0', '#fff0ee'],
    clouds: [
      { shape: 'wisps', color: '#ff2f4f', size: 380, at: [-0.3, 0.85], opacity: 0.95 },
      { shape: 'soft', color: '#c01848', size: 420, at: [0.3, 0.9], opacity: 0.8 },
      { shape: 'wisps', color: '#ff7a3a', size: 280, at: [0.15, 0.75], opacity: 0.6 },
      { shape: 'wisps', color: '#ff3a5c', size: 400, at: [0, 0.8], turn: 60, opacity: 0.85 },
      { shape: 'soft', color: '#c01850', size: 420, at: [0, 0.85], turn: 110, opacity: 0.8 },
      { shape: 'wisps', color: '#ff5a48', size: 400, at: [0, 0.8], turn: 160, opacity: 0.8 },
      { shape: 'wisps', color: '#e0305c', size: 410, at: [0, 0.85], turn: 210, opacity: 0.8 },
      { shape: 'soft', color: '#b81c48', size: 420, at: [0, 0.85], turn: 260, opacity: 0.8 },
      { shape: 'wisps', color: '#ff6a40', size: 390, at: [0, 0.8], turn: 310, opacity: 0.75 },
    ],
    bodies: [
      { kind: 'lava', colors: ['#160a0c', '#3a1a1c', '#ff5a1e', '#ffe08a'], radius: 27, at: [0.36, 0.79], tilt: 0.3, halo: '#ff5a34', haloOpacity: 0.8 },
      { kind: 'rock', colors: ['#2a1216', '#5e2c32', '#9a565a'], radius: 6, at: [-0.4, 0.9], tilt: 0.1, halo: '#ff8a80', haloOpacity: 0.3 },
      { kind: 'gas', colors: ['#ff7a2a', '#ffb45a', '#ffe0a0', '#ff9a40', '#ffd080'], swirl: 0.16, radius: 11, at: [0.05, 0.82], turn: 180, tilt: 0.2, halo: '#ff8a4a', haloOpacity: 0.95 },
    ],
    debris: { color: '#4a2228', count: 54 },
    props: { shape: 'shard', colors: ['#e01f48', '#ff5c7c'], glow: '#d0103c', glowPower: 0.7 },
  },
  // 5 · Galactic Rim
  {
    planet: 'Aurelia',
    ground: { light: '#4e472c', dark: '#1c1a10', dust: '#b8a866', rim: 'rgba(255,236,186,0.4)', veins: { line: '#c99432', core: '#ffe6a0', glow: '#b07a1c', count: 26 } },
    rock: '#5e5638',
    space: '#070610',
    light: { sky: '#ffe2b0', ground: '#241c0c', ambient: 1.7, sun: '#fff0c8', sunPower: 3.3 },
    stars: ['#ffdf9a', '#ffc861', '#fff6e0'],
    clouds: [
      { shape: 'soft', color: '#6a4cc0', size: 340, at: [0.35, 0.95], opacity: 0.4 },
      { shape: 'wisps', color: '#d09a38', size: 320, at: [-0.45, 0.85], opacity: 0.35 },
      { shape: 'wisps', color: '#7a5ad0', size: 340, at: [0, 0.85], turn: 60, opacity: 0.42 },
      { shape: 'soft', color: '#b0802c', size: 350, at: [0, 0.8], turn: 120, opacity: 0.42 },
      { shape: 'wisps', color: '#d0983c', size: 340, at: [0, 0.85], turn: 180, opacity: 0.4 },
      { shape: 'soft', color: '#5a48b0', size: 350, at: [0, 0.9], turn: 240, opacity: 0.45 },
      { shape: 'wisps', color: '#c08a3a', size: 330, at: [0, 0.8], turn: 300, opacity: 0.38 },
    ],
    bodies: [
      { kind: 'gas', colors: ['#7a5a26', '#b88c40', '#e8cc86', '#c99c4c', '#f6e6b6', '#d8b060', '#a87c36', '#ecd298', '#8a662c'], swirl: 0.05, radius: 20, at: [0.36, 0.76], tilt: 0.45, halo: '#ffd98a', haloOpacity: 0.5, ring: { colors: ['#ffeec0', '#a8803c'], inner: 1.3, outer: 2.35, opacity: 0.95 } },
      { kind: 'rock', colors: ['#5a4a2a', '#9c8450', '#e0cc94'], radius: 5, at: [0.02, 0.9], tilt: 0.1, halo: '#ffe0a0', haloOpacity: 0.3 },
      { kind: 'gas', colors: ['#3a2a6a', '#6a50b8', '#a890e8', '#58409a', '#c0acf4'], swirl: 0.1, radius: 11, at: [0.05, 0.82], turn: 180, tilt: 0.3, halo: '#a48aff', haloOpacity: 0.5 },
    ],
    belt: { color: '#ffe2a6', count: 2600, tilt: -0.5, spread: 0.13 },
    galaxy: { core: '#fff2cf', arms: '#e8a94a', size: 150, at: [-0.36, 0.82] },
    debris: { color: '#7a6c42', count: 30 },
    props: { shape: 'crystal', colors: ['#e6b24a', '#ffe09a'], glow: '#9a5c08', glowPower: 0.55 },
  },
];

/** Echipamentul agenților (roboțeii de lângă clădiri): ce poartă și culorile lui. */
export interface AgentGear {
  shape: 'helmet' | 'hood' | 'cog' | 'horns' | 'crown';
  body: string;
  gear: string;
}

const AGENT_GEAR: readonly AgentGear[] = [
  { shape: 'helmet', body: '#c3cad8', gear: '#ffb63d' },
  { shape: 'hood', body: '#fff4e6', gear: '#ff7440' },
  { shape: 'cog', body: '#9aa1b0', gear: '#d9702f' },
  { shape: 'horns', body: '#b98a86', gear: '#ff3f63' },
  { shape: 'crown', body: '#f3e9d0', gear: '#f0b93f' },
];

export const agentGearOf = (sector: number): AgentGear => AGENT_GEAR[sector % AGENT_GEAR.length];

export const lookOf = (sector: number): SectorLook => SECTOR_LOOKS[sector % SECTOR_LOOKS.length];
