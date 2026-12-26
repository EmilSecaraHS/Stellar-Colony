// Star Map: harta spațiului din jurul coloniei. În jurul fiecărei lumi sunt șase locuri ascunse în ceață; Antena le
// descoperă cu Stellar Energy, în ce ordine vrea jucătorul. Fiecare loc lasă un bonus pentru totdeauna, iar o zonă
// descoperită toată încă unul. Zonele vechi rămân deschise. Harta nu ține portalul pe loc: e locul unde energia
// strânsă are mereu ce cumpăra. Descoperirea propriu-zisă (`discover`) e în engine.ts, lângă meteoriți.
import {
  CACHE_SECONDS,
  MAP_SHARE,
  PLACE_GROWTH,
  PLACE_METEORITES,
  PLACE_OUTPUT,
  PLACE_SAP,
  PLACE_SCAN,
  PLACE_STARLIGHT,
  PLACE_STORAGE,
  PLACES_PER_ZONE,
  ZONE_OUTPUT,
} from '../data/balance';
import { LEVELS } from '../data/config';
import { PLACES, type Place, type PlaceReward } from '../data/places';
import type { GameState } from './engine';
import { Decimal } from './numbers';

/** O zonă pentru fiecare sector. */
export const ZONES = PLACES.length;
/** Câte locuri are toată harta. */
export const PLACE_COUNT = ZONES * PLACES_PER_ZONE;

type Found = Pick<GameState, 'found'>;
type Explorer = Found & Pick<GameState, 'sector' | 'antenna'>;

/** Locurile au un număr pe toată harta: zona lor și poziția în jurul lumii. */
export const placeId = (zone: number, slot: number) => zone * PLACES_PER_ZONE + slot;
export const zoneOf = (id: number) => Math.floor(id / PLACES_PER_ZONE);
export const isPlace = (id: number) => Number.isInteger(id) && id >= 0 && id < PLACE_COUNT;
export const placeOf = (id: number): Place => PLACES[zoneOf(id)][id % PLACES_PER_ZONE];

/** Antena fiecărui sector deschide zona lui; zonele lumilor terminate rămân deschise. */
export const isZoneOpen = (s: Pick<GameState, 'sector' | 'antenna'>, zone: number) => zone >= 0 && zone < ZONES && (zone < s.sector || (zone === s.sector && s.antenna));
/** Harta apare odată cu prima Antenă și rămâne. */
export const isMapOpen = (s: Pick<GameState, 'sector' | 'antenna'>) => isZoneOpen(s, 0);
/** Câte zone sunt deschise. */
export const openZones = (s: Pick<GameState, 'sector' | 'antenna'>) => Math.min(s.sector + (s.antenna ? 1 : 0), ZONES);

// ---------- bonusurile ----------

export interface MapBonus {
  /** De câte ori crește producția tuturor clădirilor. */
  output: number;
  /** Cu cât se înmulțește prețul meteoriților. */
  meteorites: number;
  /** De câte ori ține mai mult depozitul nucleului. */
  storage: number;
  /** Cu cât se înmulțește prețul locurilor de pe hartă. */
  scan: number;
  starlight: number;
  sap: number;
  /** Câte locuri sunt descoperite în fiecare zonă. */
  zones: readonly number[];
}

function sum(found: readonly number[]): MapBonus {
  const zones = Array.from({ length: ZONES }, () => 0);
  const count: Record<PlaceReward, number> = { output: 0, meteorites: 0, storage: 0, cache: 0, scan: 0, starlight: 0, sap: 0 };
  for (const id of found) {
    zones[zoneOf(id)]++;
    count[placeOf(id).reward]++;
  }
  const charted = zones.filter((places) => places === PLACES_PER_ZONE).length;
  return {
    output: PLACE_OUTPUT ** count.output * ZONE_OUTPUT ** charted,
    meteorites: PLACE_METEORITES ** count.meteorites,
    storage: 1 + PLACE_STORAGE * count.storage,
    scan: PLACE_SCAN ** count.scan,
    starlight: PLACE_STARLIGHT ** count.starlight,
    sap: PLACE_SAP ** count.sap,
    zones,
  };
}

/** Bonusurile se citesc de zeci de ori pe cadru, dar lista de locuri se schimbă rar: se calculează o dată pentru fiecare listă. */
const cache = new WeakMap<readonly number[], MapBonus>();
export function mapBonus(s: Found): MapBonus {
  let bonus = cache.get(s.found);
  if (!bonus) cache.set(s.found, (bonus = sum(s.found)));
  return bonus;
}

/** Câte locuri sunt descoperite într-o zonă (0 … PLACES_PER_ZONE). */
export const foundIn = (s: Found, zone: number) => mapBonus(s).zones[zone] ?? 0;
export const isCharted = (s: Found, zone: number) => foundIn(s, zone) >= PLACES_PER_ZONE;
export const isMapDone = (s: Found) => s.found.length >= PLACE_COUNT;

const percent = (value: number) => `${Math.round(value * 100)}%`;

/** Ce aduce un loc, pe scurt, pentru cardul lui. */
export function rewardText(reward: PlaceReward): string {
  switch (reward) {
    case 'output':
      return `All output +${percent(PLACE_OUTPUT - 1)}`;
    case 'meteorites':
      return `Meteorites cost ${percent(1 - PLACE_METEORITES)} less`;
    case 'storage':
      return `Core storage +${percent(PLACE_STORAGE)}`;
    case 'cache':
      return `${CACHE_SECONDS}s of output at once`;
    case 'scan':
      return `Star Map costs ${percent(1 - PLACE_SCAN)} less`;
    case 'starlight':
      return `Starlight +${percent(PLACE_STARLIGHT - 1)}`;
    case 'sap':
      return `Sap +${percent(PLACE_SAP - 1)}`;
  }
}

// ---------- prețurile ----------

/** Tot ce costă finalul unui sector: Antena lui și toți meteoriții, fără reduceri. */
export function sectorCost(zone: number): number {
  const { antennaCost, meteorites } = LEVELS[zone];
  return antennaCost + (meteorites.firstCost * (meteorites.growth ** meteorites.count - 1)) / (meteorites.growth - 1);
}
const GROWTH_SUM = (PLACE_GROWTH ** PLACES_PER_ZONE - 1) / (PLACE_GROWTH - 1);

/** Prețul următorului loc dintr-o zonă, oricare ar fi ales; null dacă zona e închisă sau descoperită toată. */
export function placeCost(s: Explorer, zone: number): Decimal | null {
  if (!isZoneOpen(s, zone) || isCharted(s, zone)) return null;
  const share = (MAP_SHARE * PLACE_GROWTH ** foundIn(s, zone)) / GROWTH_SUM;
  return new Decimal(sectorCost(zone)).times(share * mapBonus(s).scan).ceil();
}

/** Un loc se poate descoperi acum: zona e deschisă, locul e încă în ceață și ajunge energia. */
export function canDiscover(s: Explorer & Pick<GameState, 'energy'>, id: number): boolean {
  if (!isPlace(id) || s.found.includes(id)) return false;
  const cost = placeCost(s, zoneOf(id));
  return cost !== null && s.energy.gte(cost);
}

/** În câte zone își permite jucătorul locul următor. */
export function countDiscoveries(s: Explorer & Pick<GameState, 'energy'>): number {
  let count = 0;
  for (let zone = 0; zone < openZones(s); zone++) {
    const cost = placeCost(s, zone);
    if (cost !== null && s.energy.gte(cost)) count++;
  }
  return count;
}
