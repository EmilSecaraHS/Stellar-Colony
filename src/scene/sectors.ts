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
  /** Formațiunile de pe sol: epave, cristale, norișori, coloane… Fiecare bucată ia o nuanță dintre `colors`, luate la rând. */
  props: {
    shape: 'wreck' | 'crystal' | 'slab' | 'shard' | 'amethyst' | 'puff' | 'pillar' | 'pipe' | 'prism' | 'obelisk';
    colors: readonly string[];
    glow: string;
    glowPower: number;
  };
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
  // 6 · Star Nursery
  {
    planet: 'Lulla',
    ground: { light: '#b790ad', dark: '#5c456d', dust: '#ffe2ee', rim: 'rgba(255,240,247,0.6)', craterFill: '#ffcfe0', stains: { color: '#a9e4dc', count: 44 } },
    rock: '#c9a5c8',
    space: '#201840',
    light: { sky: '#ffe2f4', ground: '#4c3a66', ambient: 2, sun: '#fff0de', sunPower: 2.8 },
    stars: ['#ffd6e8', '#bfe4ff', '#fff8ec'],
    clouds: [
      { shape: 'soft', color: '#ff9ccb', size: 420, at: [-0.3, 0.9], opacity: 0.6 },
      { shape: 'wisps', color: '#8fd0ff', size: 340, at: [0.3, 0.92], opacity: 0.6 },
      { shape: 'soft', color: '#ffc39a', size: 260, at: [0.05, 0.7], opacity: 0.4 },
      { shape: 'soft', color: '#b79cff', size: 420, at: [0, 0.85], turn: 60, opacity: 0.6 },
      { shape: 'wisps', color: '#8ff0dc', size: 390, at: [0, 0.8], turn: 110, opacity: 0.5 },
      { shape: 'soft', color: '#ff9ccb', size: 420, at: [0, 0.85], turn: 160, opacity: 0.6 },
      { shape: 'wisps', color: '#ffcf9f', size: 390, at: [0, 0.8], turn: 210, opacity: 0.5 },
      { shape: 'soft', color: '#8fc4ff', size: 420, at: [0, 0.85], turn: 260, opacity: 0.6 },
      { shape: 'wisps', color: '#d0a4ff', size: 390, at: [0, 0.8], turn: 310, opacity: 0.6 },
    ],
    bodies: [
      { kind: 'gas', colors: ['#f7a9c6', '#ffd3b8', '#fff1dc', '#bfeadf', '#a9d6f7', '#fff1dc', '#ffc2d8', '#cdb6f5', '#f7a9c6'], swirl: 0.12, radius: 17, at: [0.4, 0.62], tilt: 0.4, halo: '#ffc4de', haloOpacity: 0.7, ring: { colors: ['#fff4e4', '#ffb3d2'], inner: 1.4, outer: 1.95, opacity: 0.6 } },
      { kind: 'gas', colors: ['#bfeadf', '#e8fff6', '#a9d6f7', '#d8f4ff'], swirl: 0.1, radius: 5, at: [-0.44, 0.6], tilt: 0.2, halo: '#c8fff0', haloOpacity: 0.5 },
      { kind: 'gas', colors: ['#cdb6f5', '#f0e4ff', '#ffc2d8', '#e2d0ff'], swirl: 0.12, radius: 13, at: [0.05, 0.82], turn: 180, tilt: 0.3, halo: '#e0c8ff', haloOpacity: 0.6 },
    ],
    belt: { color: '#ffe6f2', count: 1100, tilt: 0.35, spread: 0.08 },
    debris: { color: '#d8b6d8', count: 50 },
    props: { shape: 'puff', colors: ['#ffc4dc', '#fff3e4', '#bfe4ff', '#c4f0e2'], glow: '#ff9ccb', glowPower: 0.22 },
  },
  // 7 · Time Ruins
  {
    planet: 'Chronos',
    ground: { light: '#a8844f', dark: '#46311b', dust: '#f4deae', rim: 'rgba(255,238,200,0.5)', craterFill: '#dab877', veins: { line: '#27b0a2', core: '#d6fff4', glow: '#138478', count: 12 } },
    rock: '#c09a62',
    space: '#04161a',
    light: { sky: '#ffe4b4', ground: '#2b1d10', ambient: 1.7, sun: '#ffdfa6', sunPower: 3.5 },
    stars: ['#ffe0a0', '#9fe8dc', '#fff6e0'],
    clouds: [
      { shape: 'soft', color: '#c07a2a', size: 420, at: [0.3, 0.75], opacity: 0.55 },
      { shape: 'wisps', color: '#1f9c94', size: 380, at: [-0.35, 0.92], opacity: 0.65 },
      { shape: 'soft', color: '#0f6a70', size: 420, at: [0, 0.9], turn: 60, opacity: 0.7 },
      { shape: 'wisps', color: '#d8963e', size: 390, at: [0, 0.75], turn: 110, opacity: 0.5 },
      { shape: 'soft', color: '#17857f', size: 420, at: [0, 0.85], turn: 160, opacity: 0.65 },
      { shape: 'wisps', color: '#c07a2a', size: 390, at: [0, 0.8], turn: 210, opacity: 0.55 },
      { shape: 'soft', color: '#0f6a70', size: 420, at: [0, 0.85], turn: 260, opacity: 0.7 },
      { shape: 'wisps', color: '#2ab0a4', size: 390, at: [0, 0.8], turn: 310, opacity: 0.5 },
    ],
    bodies: [
      { kind: 'gas', colors: ['#5a3a18', '#9a6a2c', '#e0b468', '#b07f3a', '#f4d898', '#c08e44', '#7e5522', '#e8c27a', '#5a3a18'], swirl: 0.05, radius: 18, at: [0.4, 0.63], tilt: 0.3, halo: '#ffcf80', haloOpacity: 0.7, ring: { colors: ['#ffe9b8', '#a8742c'], inner: 1.35, outer: 2.2, opacity: 0.8 } },
      { kind: 'rock', colors: ['#5c4426', '#b08c56', '#f0d8a4'], radius: 5, at: [-0.44, 0.6], tilt: 0.2, halo: '#ffe0a0', haloOpacity: 0.35 },
      { kind: 'gas', colors: ['#0e4a4a', '#1f8c86', '#7ed8ca', '#2aa096', '#0e4a4a'], swirl: 0.1, radius: 13, at: [0.05, 0.82], turn: 180, tilt: 0.3, halo: '#6ff0dc', haloOpacity: 0.55 },
    ],
    belt: { color: '#ffdf9c', count: 1500, tilt: 0.25, spread: 0.05 },
    debris: { color: '#b08a52', count: 60 },
    props: { shape: 'pillar', colors: ['#c4a672', '#f2dfb6'], glow: '#6a4a1c', glowPower: 0.15 },
  },
  // 8 · Song Halls
  {
    planet: 'Harmonia',
    ground: { light: '#3c4bb0', dark: '#11174e', dust: '#b0bcff', rim: 'rgba(208,218,255,0.5)', craterFill: '#2737b4', veins: { line: '#6f90ff', core: '#ffffff', glow: '#3a58ff', count: 26 } },
    rock: '#4f5cb8',
    space: '#050826',
    light: { sky: '#b2c0ff', ground: '#10153e', ambient: 1.85, sun: '#eff2ff', sunPower: 3 },
    stars: ['#c4d0ff', '#8fa8ff', '#ffffff'],
    clouds: [
      { shape: 'wisps', color: '#3a50ff', size: 400, at: [0.28, 0.85], opacity: 0.8 },
      { shape: 'soft', color: '#2a34d0', size: 420, at: [-0.35, 0.9], opacity: 0.8 },
      { shape: 'wisps', color: '#48c8ff', size: 260, at: [-0.05, 0.7], opacity: 0.4 },
      { shape: 'soft', color: '#2c3ce0', size: 420, at: [0, 0.85], turn: 60, opacity: 0.8 },
      { shape: 'wisps', color: '#6a78ff', size: 390, at: [0, 0.8], turn: 110, opacity: 0.7 },
      { shape: 'soft', color: '#2a34d0', size: 420, at: [0, 0.85], turn: 160, opacity: 0.8 },
      { shape: 'wisps', color: '#3f9cff', size: 390, at: [0, 0.8], turn: 210, opacity: 0.6 },
      { shape: 'soft', color: '#3a3ce8', size: 420, at: [0, 0.85], turn: 260, opacity: 0.8 },
      { shape: 'wisps', color: '#7a6cff', size: 390, at: [0, 0.8], turn: 310, opacity: 0.7 },
    ],
    bodies: [
      { kind: 'gas', colors: ['#1a2270', '#3a4cc8', '#1f2a86', '#8fa2ff', '#26339c', '#5a70ee', '#1f2a86', '#c8d2ff', '#26339c', '#4a5ede', '#1a2270'], swirl: 0.01, radius: 18, at: [0.4, 0.63], tilt: 0.5, halo: '#8aa0ff', haloOpacity: 0.8, ring: { colors: ['#eef2ff', '#5a70ee'], inner: 1.3, outer: 2.35, opacity: 0.85 } },
      { kind: 'rock', colors: ['#6470a8', '#b8c2ea', '#ffffff'], radius: 5, at: [-0.44, 0.6], tilt: 0.1, halo: '#d8e0ff', haloOpacity: 0.45 },
      { kind: 'gas', colors: ['#20308c', '#4f8cf0', '#a8d8ff', '#3a68d8', '#20308c'], swirl: 0.08, radius: 13, at: [0.05, 0.82], turn: 180, tilt: 0.3, halo: '#8fc0ff', haloOpacity: 0.55 },
    ],
    belt: { color: '#c8d4ff', count: 1300, tilt: 0.38, spread: 0.06 },
    debris: { color: '#5866c4', count: 55 },
    props: { shape: 'pipe', colors: ['#dfe5ff', '#7486f0'], glow: '#2c40d8', glowPower: 0.35 },
  },
  // 9 · Prism Heaven
  {
    planet: 'Iris',
    ground: { light: '#c3c4ee', dark: '#6467a6', dust: '#ffeefb', rim: 'rgba(255,255,255,0.75)', craterFill: '#e8f2ff', veins: { line: '#ff8ed2', core: '#ffffff', glow: '#86d2ff', count: 16 } },
    rock: '#d0d9ee',
    space: '#121d42',
    light: { sky: '#f2f7ff', ground: '#3d4370', ambient: 2, sun: '#ffffff', sunPower: 2.8 },
    stars: ['#ffd0e4', '#c0f0ff', '#ffffff'],
    clouds: [
      { shape: 'wisps', color: '#ff5f8a', size: 340, at: [-0.42, 0.85], opacity: 0.6 },
      { shape: 'wisps', color: '#ffd24d', size: 300, at: [-0.12, 0.95], opacity: 0.45 },
      { shape: 'wisps', color: '#4de0a8', size: 300, at: [0.16, 0.95], opacity: 0.45 },
      { shape: 'wisps', color: '#5a9cff', size: 340, at: [0.42, 0.88], opacity: 0.6 },
      { shape: 'soft', color: '#a070ff', size: 420, at: [0, 0.85], turn: 60, opacity: 0.6 },
      { shape: 'wisps', color: '#ff6fae', size: 390, at: [0, 0.8], turn: 110, opacity: 0.55 },
      { shape: 'soft', color: '#ff9a4d', size: 420, at: [0, 0.85], turn: 160, opacity: 0.45 },
      { shape: 'wisps', color: '#ffe15a', size: 390, at: [0, 0.8], turn: 210, opacity: 0.4 },
      { shape: 'soft', color: '#4dd8a0', size: 420, at: [0, 0.85], turn: 260, opacity: 0.45 },
      { shape: 'wisps', color: '#4fb8ff', size: 390, at: [0, 0.8], turn: 310, opacity: 0.6 },
    ],
    bodies: [
      { kind: 'gas', colors: ['#ff6f86', '#ffa86a', '#ffe486', '#96eaa6', '#74d4ff', '#8a9eff', '#cc8aff'], swirl: 0.04, radius: 18, at: [0.4, 0.62], tilt: 0.45, halo: '#ffffff', haloOpacity: 0.75, ring: { colors: ['#ffffff', '#bfe0ff'], inner: 1.4, outer: 1.75, opacity: 0.6 } },
      { kind: 'rock', colors: ['#a8b4d8', '#e4ecff', '#ffffff'], radius: 5, at: [-0.44, 0.6], tilt: 0.1, halo: '#ffffff', haloOpacity: 0.5 },
      { kind: 'gas', colors: ['#8a9eff', '#74d4ff', '#c8fff0', '#ffd0e8', '#cc8aff'], swirl: 0.1, radius: 13, at: [0.05, 0.82], turn: 180, tilt: 0.3, halo: '#e8f4ff', haloOpacity: 0.6 },
    ],
    belt: { color: '#ffffff', count: 1200, tilt: 0.4, spread: 0.06 },
    debris: { color: '#c8d4f0', count: 50 },
    props: { shape: 'prism', colors: ['#ff6f86', '#ffa86a', '#ffe486', '#86e69a', '#66ccff', '#a88aff'], glow: '#ffffff', glowPower: 0.12 },
  },
  // 10 · The First Light
  {
    planet: 'Aurea',
    ground: { light: '#dccca6', dark: '#8b7142', dust: '#fffbee', rim: 'rgba(255,252,238,0.8)', craterFill: '#fff0c4', veins: { line: '#ffc93e', core: '#fff9e0', glow: '#ffad1a', count: 30 } },
    rock: '#efe4c8',
    space: '#36280f',
    light: { sky: '#fff6e0', ground: '#6a4f22', ambient: 1.95, sun: '#fff2d0', sunPower: 3 },
    stars: ['#ffe6a8', '#fff6dc', '#ffffff'],
    clouds: [
      { shape: 'soft', color: '#ffd98a', size: 460, at: [-0.25, 0.85], opacity: 0.75 },
      { shape: 'wisps', color: '#fff2cc', size: 400, at: [0.3, 0.9], opacity: 0.6 },
      { shape: 'soft', color: '#ffb84d', size: 300, at: [0, 0.7], opacity: 0.45 },
      { shape: 'wisps', color: '#ffe6a8', size: 420, at: [0, 0.82], turn: 55, opacity: 0.65 },
      { shape: 'soft', color: '#ffc860', size: 440, at: [0, 0.85], turn: 110, opacity: 0.65 },
      { shape: 'wisps', color: '#fff2cc', size: 420, at: [0, 0.8], turn: 160, opacity: 0.6 },
      { shape: 'soft', color: '#ffd98a', size: 440, at: [0, 0.85], turn: 210, opacity: 0.65 },
      { shape: 'wisps', color: '#ffcf70', size: 420, at: [0, 0.8], turn: 260, opacity: 0.6 },
      { shape: 'soft', color: '#ffe0a0', size: 440, at: [0, 0.85], turn: 310, opacity: 0.65 },
    ],
    bodies: [
      { kind: 'gas', colors: ['#e8b850', '#fff0c8', '#ffd878', '#fffaf0', '#f4c866', '#fff6e0', '#e8b850'], swirl: 0.08, radius: 17, at: [0.41, 0.62], tilt: 0.35, halo: '#fff0c0', haloOpacity: 0.9, ring: { colors: ['#ffffff', '#ffc94a'], inner: 1.35, outer: 1.9, opacity: 0.8 } },
      { kind: 'rock', colors: ['#c8a868', '#fff0d0', '#ffffff'], radius: 5, at: [-0.44, 0.6], tilt: 0.1, halo: '#fff4d8', haloOpacity: 0.5 },
      { kind: 'gas', colors: ['#ffd878', '#fffaf0', '#ffe8b0', '#fff6e0'], swirl: 0.1, radius: 13, at: [0.05, 0.82], turn: 180, tilt: 0.3, halo: '#fff4d0', haloOpacity: 0.7 },
    ],
    belt: { color: '#fff4d4', count: 1400, tilt: 0.3, spread: 0.07 },
    debris: { color: '#f0dfb4', count: 55 },
    props: { shape: 'obelisk', colors: ['#fffaf0', '#ffe6a4', '#ffc94a'], glow: '#ffb52e', glowPower: 0.22 },
  },
  // 11 · Violet Abyss
  {
    planet: 'Amethys',
    ground: { light: '#573a86', dark: '#1f1138', dust: '#b48ce6', rim: 'rgba(232,206,255,0.42)', craterFill: '#5a2a9c', veins: { line: '#b43cff', core: '#ffd6ff', glow: '#8a1ce0', count: 30 } },
    rock: '#5d4390',
    space: '#0b0418',
    light: { sky: '#cfa8ff', ground: '#220c40', ambient: 1.8, sun: '#ffe4f6', sunPower: 3 },
    stars: ['#f0c8ff', '#b48cff', '#fff4ff'],
    clouds: [
      { shape: 'wisps', color: '#a030ff', size: 380, at: [0.3, 0.9], opacity: 0.85 },
      { shape: 'soft', color: '#6a1ee0', size: 420, at: [-0.35, 0.9], opacity: 0.75 },
      { shape: 'wisps', color: '#ff4fd8', size: 270, at: [0.05, 0.72], opacity: 0.45 },
      { shape: 'wisps', color: '#b040ff', size: 400, at: [0, 0.8], turn: 60, opacity: 0.75 },
      { shape: 'soft', color: '#7424e8', size: 420, at: [0, 0.85], turn: 110, opacity: 0.75 },
      { shape: 'wisps', color: '#e040d8', size: 390, at: [0, 0.8], turn: 160, opacity: 0.6 },
      { shape: 'wisps', color: '#8a38ff', size: 410, at: [0, 0.85], turn: 210, opacity: 0.75 },
      { shape: 'soft', color: '#5c1cd0', size: 420, at: [0, 0.85], turn: 260, opacity: 0.75 },
      { shape: 'wisps', color: '#c048ff', size: 390, at: [0, 0.8], turn: 310, opacity: 0.7 },
    ],
    bodies: [
      { kind: 'gas', colors: ['#3a1470', '#6a2cc0', '#b078f0', '#7c3ad4', '#e4c0ff', '#9450e4', '#5a22a8', '#c894fa', '#47188a'], swirl: 0.13, storm: '#ff6ad8', radius: 25, at: [0.36, 0.79], tilt: 0.4, halo: '#b468ff', haloOpacity: 0.85 },
      // Gaura neagră: o sferă fără lumină, cu discul de materie aprinsă în jurul ei.
      { kind: 'gas', colors: ['#020106', '#04020a', '#020106'], swirl: 0, radius: 8, at: [-0.6, 0.74], tilt: 0.5, halo: '#ff9af0', haloOpacity: 0.95, ring: { colors: ['#fff0fc', '#c040ff'], inner: 1.25, outer: 2.5, opacity: 1 } },
      { kind: 'rock', colors: ['#3a2264', '#7a54b4', '#c0a0ec'], radius: 11, at: [0.05, 0.82], turn: 180, tilt: 0.2, halo: '#c89aff', haloOpacity: 0.45 },
    ],
    belt: { color: '#e4b8ff', count: 1300, tilt: 0.3, spread: 0.07 },
    debris: { color: '#6a4aa4', count: 60 },
    props: { shape: 'amethyst', colors: ['#7c34e8', '#d8a0ff'], glow: '#6414d8', glowPower: 0.6 },
  },
];

/** Echipamentul agenților (roboțeii de lângă clădiri): ce poartă și culorile lui. */
export interface AgentGear {
  shape: 'helmet' | 'hood' | 'cog' | 'horns' | 'crown' | 'wizard' | 'nightcap' | 'pharaoh' | 'headphones' | 'unicorn' | 'halo';
  body: string;
  gear: string;
}

const AGENT_GEAR: readonly AgentGear[] = [
  { shape: 'helmet', body: '#c3cad8', gear: '#ffb63d' },
  { shape: 'hood', body: '#fff4e6', gear: '#ff7440' },
  { shape: 'cog', body: '#9aa1b0', gear: '#d9702f' },
  { shape: 'horns', body: '#b98a86', gear: '#ff3f63' },
  { shape: 'crown', body: '#f3e9d0', gear: '#f0b93f' },
  { shape: 'nightcap', body: '#fff0f4', gear: '#6fb6ff' },
  { shape: 'pharaoh', body: '#e6bd72', gear: '#17a596' },
  { shape: 'headphones', body: '#e2e7fb', gear: '#5468ff' },
  { shape: 'unicorn', body: '#ffffff', gear: '#ff62ac' },
  { shape: 'halo', body: '#fffaf0', gear: '#ffc53a' },
  { shape: 'wizard', body: '#e6daf8', gear: '#ff56c4' },
];

/** Inelele Genesis Engine, de la cel dinăuntru spre cel din afară: metalul lor. La inelul de prismă, fiecare segment are altă culoare. */
export const RING_COLORS: readonly (readonly string[])[] = [
  ['#ff9ccb'],
  ['#e0a040'],
  ['#7f93ff'],
  ['#ff5f6d', '#ffa24d', '#ffe15a', '#6fe08a', '#4fd8e0', '#4fa0ff', '#a97bff', '#ff7ad0'],
  ['#fff3cf'],
  ['#b765ff'],
];

export const agentGearOf = (sector: number): AgentGear => AGENT_GEAR[sector % AGENT_GEAR.length];

export const lookOf = (sector: number): SectorLook => SECTOR_LOOKS[sector % SECTOR_LOOKS.length];
