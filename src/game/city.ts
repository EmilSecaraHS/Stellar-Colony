// Orașul din spatele coloniei: douăsprezece bucăți stinse, pe care jucătorul le aprinde cu Stellar Energy, de la
// începutul sectorului: întâi cartierele, în ce ordine vrea, apoi monumentul. Fiecare bucată mărește producția pentru
// totdeauna, iar un oraș întreg încă o dată. Fiecare lume are orașul ei; cele vechi se pot termina oricând. Orașul nu
// ține portalul pe loc. Aprinderea propriu-zisă (`lightLot`) e în engine.ts, lângă meteoriți.
import { CITY_OUTPUT, CITY_SHARE, FIRST_CITY_COST, FIRST_CITY_GROWTH, LOT_GROWTH, LOT_OUTPUT, LOTS_PER_CITY } from '../data/balance';
import { CITIES, type City } from '../data/cities';
import type { GameState } from './engine';
import { Decimal } from './numbers';
import { sectorCost } from './starMap';

/** Câte bucăți au toate orașele. */
export const LOT_COUNT = CITIES.length * LOTS_PER_CITY;
/** Locul monumentului, în vârful dealului. */
export const LANDMARK = LOTS_PER_CITY - 1;

type Lots = Pick<GameState, 'lots'>;
type Citizen = Lots & Pick<GameState, 'sector'>;

/** Bucățile au un număr din toate orașele: orașul lor și locul de pe deal. */
export const lotId = (city: number, slot: number) => city * LOTS_PER_CITY + slot;
export const cityOf = (id: number) => Math.floor(id / LOTS_PER_CITY);
export const slotOf = (id: number) => id % LOTS_PER_CITY;
export const isLot = (id: number) => Number.isInteger(id) && id >= 0 && id < LOT_COUNT;
export const isLandmark = (id: number) => slotOf(id) === LANDMARK;

/** Numele unei bucăți: al cartierului sau al monumentului. */
export function lotName(id: number): string {
  const { districts, landmark }: City = CITIES[cityOf(id)];
  return isLandmark(id) ? landmark.name : districts[slotOf(id)];
}

/** Orașul unui sector e deschis de la sosire și rămâne deschis. */
export const isCityOpen = (s: Pick<GameState, 'sector'>, city: number) => city >= 0 && city < CITIES.length && city <= s.sector;

// ---------- bonusurile ----------

export interface CityBonus {
  /** De câte ori crește producția tuturor clădirilor. */
  output: number;
  /** Câte bucăți sunt aprinse în fiecare oraș. */
  lit: readonly number[];
}

function sum(lots: readonly number[]): CityBonus {
  const lit = CITIES.map(() => 0);
  for (const id of lots) lit[cityOf(id)]++;
  return { output: LOT_OUTPUT ** lots.length * CITY_OUTPUT ** lit.filter((count) => count === LOTS_PER_CITY).length, lit };
}

/** Ca la Star Map: bonusul se citește de zeci de ori pe cadru, dar lista se schimbă rar. */
const cache = new WeakMap<readonly number[], CityBonus>();
export function cityBonus(s: Lots): CityBonus {
  let bonus = cache.get(s.lots);
  if (!bonus) cache.set(s.lots, (bonus = sum(s.lots)));
  return bonus;
}

/** Câte bucăți dintr-un oraș sunt aprinse (0 … LOTS_PER_CITY). */
export const litIn = (s: Lots, city: number) => cityBonus(s).lit[city] ?? 0;
export const isCityDone = (s: Lots, city: number) => litIn(s, city) >= LOTS_PER_CITY;
export const isLit = (s: Lots, id: number) => s.lots.includes(id);

// ---------- prețurile ----------

const GROWTH_SUM = (LOT_GROWTH ** LOTS_PER_CITY - 1) / (LOT_GROWTH - 1);

/**
 * Prețul următoarei bucăți dintr-un oraș, oricare ar fi aleasă; null dacă orașul e închis sau aprins tot. Primul oraș
 * crește odată cu fabricile, de la câteva mii până aproape de prețul Antenei; celelalte costă o parte din finalul sectorului lor.
 */
export function lotCost(s: Citizen, city: number): Decimal | null {
  if (!isCityOpen(s, city) || isCityDone(s, city)) return null;
  const lit = litIn(s, city);
  if (city === 0) return Decimal.pow(FIRST_CITY_GROWTH, lit).times(FIRST_CITY_COST).ceil();
  return new Decimal(sectorCost(city)).times((CITY_SHARE * LOT_GROWTH ** lit) / GROWTH_SUM).ceil();
}

/** Bucata se poate alege: orașul e deschis și ea e încă stinsă; monumentul așteaptă toate cartierele. */
export const isLotAvailable = (s: Citizen, id: number) => isLot(id) && isCityOpen(s, cityOf(id)) && !isLit(s, id) && (!isLandmark(id) || litIn(s, cityOf(id)) === LANDMARK);

/** Bucata se poate aprinde acum: e la rând și ajunge energia. */
export function canLight(s: Citizen & Pick<GameState, 'energy'>, id: number): boolean {
  if (!isLotAvailable(s, id)) return false;
  const cost = lotCost(s, cityOf(id));
  return cost !== null && s.energy.gte(cost);
}

/** Următoarea bucată stinsă a unui oraș, în ordinea locurilor, de la bucata `after` încolo; null dacă e aprins tot. */
export function nextLot(s: Citizen, city: number, after = -1): number | null {
  if (!isCityOpen(s, city)) return null;
  for (let i = 0; i < LANDMARK; i++) {
    const id = lotId(city, (slotOf(after) + 1 + i) % LANDMARK);
    if (!isLit(s, id)) return id;
  }
  return isCityDone(s, city) ? null : lotId(city, LANDMARK);
}

/** În orașul sectorului de acum se poate aprinde ceva. */
export function isCityReady(s: Citizen & Pick<GameState, 'energy'>, city = s.sector): boolean {
  const cost = lotCost(s, city);
  return cost !== null && s.energy.gte(cost);
}

/** Orașele deschise în care se poate aprinde ceva acum. */
export const countReadyCities = (s: Citizen & Pick<GameState, 'energy'>) => CITIES.filter((_, city) => isCityReady(s, city)).length;
