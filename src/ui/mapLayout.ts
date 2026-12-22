// Geometria hărții: plăcile, legăturile, traseele pentru animații și decorul. Totul e calculat, fără DOM,
// din mărimea plăcilor aleasă în config.ts.
import { FACTORIES, CORE, type FactoryId, type Owner } from '../data/balance';
import { TALL_FROM_TIER, TILE_GAP, TILE_PRESET, TILE_PRESETS, type TilePresetName } from '../data/config';

export type Point = readonly [number, number];

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Culoarul din mijloc, între cele două coloane de plăci. */
const LANE = 56;
/** Sol liber de jur împrejurul coloniei: locul pe care îl decorăm mai târziu. */
export const PAD = 520;
/** Spațiul de deasupra nucleului, unde stă releul. */
const TOP = PAD + 170;
const BOTTOM = PAD + 190;

/** Fabricile de tier înalt au plăci dreptunghiulare verticale (tier = poziția în listă, de la 1). */
export const isTall = (tier: number) => tier >= TALL_FROM_TIER;

type TileSizes = (typeof TILE_PRESETS)[TilePresetName];

/** Așezarea plăcilor pentru o mărime: nucleul sus, apoi câte două fabrici pe rând, de o parte și de alta a culoarului. */
export function layoutFor(size: TileSizes) {
  const centerX = PAD + size.square.width + TILE_GAP + LANE / 2;
  const tiles = {} as Record<Owner, Rect>;
  tiles[CORE.id] = { x: centerX - size.tall.width / 2, y: TOP, width: size.tall.width, height: size.tall.height };

  let y = TOP + size.tall.height + TILE_GAP;
  for (let row = 0; row * 2 < FACTORIES.length; row++) {
    const pair = FACTORIES.slice(row * 2, row * 2 + 2);
    const sizes = pair.map((_, i) => (isTall(row * 2 + i + 1) ? size.tall : size.square));
    const rowHeight = Math.max(...sizes.map((tile) => tile.height));
    pair.forEach((factory, i) => {
      const { width, height } = sizes[i];
      const x = i === 0 ? centerX - LANE / 2 - TILE_GAP - width : centerX + LANE / 2 + TILE_GAP;
      tiles[factory.id] = { x, y: y + (rowHeight - height) / 2, width, height };
    });
    y += rowHeight + TILE_GAP;
  }
  return { centerX, tiles, world: { width: 2 * centerX, height: y - TILE_GAP + BOTTOM } };
}

const SIZE = TILE_PRESETS[TILE_PRESET];
const LAYOUT = layoutFor(SIZE);
export const CENTER_X = LAYOUT.centerX;
export const TILES: Record<Owner, Rect> = LAYOUT.tiles;
export const WORLD = LAYOUT.world;

/** Antena: ultima unitate a sectorului, pe o parcelă pătrată deasupra nucleului, în capătul coloniei. */
export const ANTENNA_TILE: Rect = {
  x: CENTER_X - SIZE.square.width / 2,
  y: TOP - TILE_GAP - SIZE.square.height,
  width: SIZE.square.width,
  height: SIZE.square.height,
};

/** Mijlocul Antenei, unde ajunge tot ce eliberează nucleul. */
export const RELAY: Point = [CENTER_X, ANTENNA_TILE.y + ANTENNA_TILE.height / 2];

/** Colonia: dreptunghiul care cuprinde toate parcelele, fără solul liber din jur. */
export const COLONY: Rect = (() => {
  const rects = [...Object.values(TILES), ANTENNA_TILE];
  const x = Math.min(...rects.map((r) => r.x));
  const y = Math.min(...rects.map((r) => r.y));
  const right = Math.max(...rects.map((r) => r.x + r.width));
  const bottom = Math.max(...rects.map((r) => r.y + r.height));
  return { x, y, width: right - x, height: bottom - y };
})();

/** Portalul spre sectorul următor: sub ultimul rând de fabrici, în capătul conductei mari. */
export const PORTAL: Point = [CENTER_X, COLONY.y + COLONY.height + 150];

const hubRect = TILES[CORE.id];
const HUB_BOTTOM: Point = [CENTER_X, hubRect.y + hubRect.height];
const HUB_TOP: Point = [CENTER_X, hubRect.y];

/** Marginea plăcii dinspre culoar, la jumătatea înălțimii: de aici pleacă legătura spre conducta mare. */
export function outlet(id: FactoryId): Point {
  const rect = TILES[id];
  const left = rect.x < CENTER_X;
  return [left ? rect.x + rect.width : rect.x, rect.y + rect.height / 2];
}

/** Legăturile scurte, de la fiecare placă până la conducta mare din culoar. */
export const BRANCHES = FACTORIES.map((factory) => {
  const from = outlet(factory.id);
  return { id: factory.id, from, to: [CENTER_X, from[1]] as Point };
});

/** Conducta mare: din dreptul ultimului rând până sub placa din capăt. */
export const TRUNK: readonly [Point, Point] = [
  [CENTER_X, Math.max(...BRANCHES.map((branch) => branch.to[1]))],
  HUB_BOTTOM,
];

export interface Route {
  points: readonly Point[];
  /** Distanța de la început până la fiecare punct. */
  lengths: readonly number[];
}

export function makeRoute(points: readonly Point[]): Route {
  const lengths = [0];
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1];
    const [bx, by] = points[i];
    lengths.push(lengths[i - 1] + Math.hypot(bx - ax, by - ay));
  }
  return { points, lengths };
}

export const routeLength = (route: Route) => route.lengths[route.lengths.length - 1];

/** Punctul aflat la `distance` de la începutul traseului. */
export function pointAt(route: Route, distance: number): Point {
  const { points, lengths } = route;
  if (distance <= 0) return points[0];
  if (distance >= routeLength(route)) return points[points.length - 1];
  let lo = 1;
  let hi = lengths.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (lengths[mid] < distance) lo = mid + 1;
    else hi = mid;
  }
  const f = (distance - lengths[lo - 1]) / (lengths[lo] - lengths[lo - 1] || 1);
  return [
    points[lo - 1][0] + (points[lo][0] - points[lo - 1][0]) * f,
    points[lo - 1][1] + (points[lo][1] - points[lo - 1][1]) * f,
  ];
}

/** Traseul fiecărei locații: legătura până la conducta mare, apoi în sus, până în placa din capăt. */
export const ROUTES = Object.fromEntries(
  BRANCHES.map((branch) => [branch.id, makeRoute([branch.from, branch.to, HUB_BOTTOM])]),
) as Record<FactoryId, Route>;

/** Traseul a ce trimite placa din capăt, până sus. */
export const COIN_ROUTE = makeRoute([HUB_TOP, RELAY]);

/** Numere pseudo-aleatoare repetabile, ca harta să arate la fel la fiecare pornire. */
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Un obiect de decor: poziția, raza și o valoare aleatoare pentru variație (culoare, formă). */
export interface Spot {
  x: number;
  y: number;
  r: number;
  pick: number;
}

export interface Patch {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  light: boolean;
}

const near = (rect: Rect, x: number, y: number, pad: number) =>
  x > rect.x - pad && x < rect.x + rect.width + pad && y > rect.y - pad && y < rect.y + rect.height + pad;

/** Decorul nu acoperă parcelele, culoarul din mijloc, Antena sau locul portalului. */
export function isClear(x: number, y: number, r: number): boolean {
  if ([...Object.values(TILES), ANTENNA_TILE].some((rect) => near(rect, x, y, r + 14))) return false;
  if (Math.abs(x - CENTER_X) < LANE / 2 + r + 10 && y > RELAY[1] - 40 && y < TRUNK[0][1] + 40) return false;
  return Math.hypot(x - PORTAL[0], y - PORTAL[1]) > 110 + r;
}

/** Cât de departe de marginea hărții și de colonie cad meteoriții, și cât stau unul de altul. */
const METEORITE_EDGE = 150;
const METEORITE_COLONY_GAP = 90;
const METEORITE_SPACING = 190;

/**
 * Locurile meteoriților unui sector: răspândiți pe solul liber din jurul coloniei, mereu aceleași pentru
 * același sector. Primul e cel mai aproape de nucleu, ca butonul din HUD să ducă întâi la el.
 */
export function meteoriteSpots(sector: number, count: number): Point[] {
  const rand = seeded(1009 + sector * 7919);
  const core = TILES[CORE.id];
  const hub: Point = [core.x + core.width / 2, core.y + core.height / 2];
  const spots: Point[] = [];
  for (let spacing = METEORITE_SPACING; spots.length < count && spacing > 40; spacing *= 0.85) {
    for (let i = 0; i < 6000 && spots.length < count; i++) {
      const x = METEORITE_EDGE + rand() * (WORLD.width - 2 * METEORITE_EDGE);
      const y = METEORITE_EDGE + rand() * (WORLD.height - 2 * METEORITE_EDGE);
      if (near(COLONY, x, y, METEORITE_COLONY_GAP) || !isClear(x, y, 50)) continue;
      if (spots.some(([sx, sy]) => Math.hypot(sx - x, sy - y) < spacing)) continue;
      spots.push([x, y]);
    }
  }
  return spots.sort((a, b) => Math.hypot(a[0] - hub[0], a[1] - hub[1]) - Math.hypot(b[0] - hub[0], b[1] - hub[1]));
}

export function makeDecor(seed = 11): { patches: Patch[]; spots: Spot[] } {
  const rand = seeded(seed);
  const patches = Array.from({ length: 40 }, () => ({
    cx: rand() * WORLD.width,
    cy: rand() * WORLD.height,
    rx: 60 + rand() * 90,
    ry: 40 + rand() * 60,
    light: rand() <= 0.5,
  }));

  const spots: Spot[] = [];
  for (let i = 0; i < 4000 && spots.length < 260; i++) {
    const x = 12 + rand() * (WORLD.width - 24);
    const y = 24 + rand() * (WORLD.height - 40);
    const r = 12 + rand() * 16;
    const pick = rand();
    if (!isClear(x, y, r)) continue;
    if (spots.some((spot) => Math.hypot(spot.x - x, spot.y - y) < spot.r + r)) continue;
    spots.push({ x, y, r, pick });
  }
  spots.sort((a, b) => a.y - b.y);
  return { patches, spots };
}
