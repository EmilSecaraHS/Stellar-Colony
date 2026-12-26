// Genesis Engine: construcția uriașă din sezonul „Heart of Creation”. Fiecare lume terminată e un avanpost care
// trimite Starlight; cu Starlight se forjează segmentele inelelor, iar fiecare segment crește producția coloniei.
// Fiecare hartă a sezonului are inelul ei, iar portalul se deschide abia după ce inelul e întreg.
import {
  OUTPOST_COST,
  OUTPOST_GROWTH,
  OUTPOST_MAX_LEVEL,
  OUTPOST_RATE,
  OUTPOST_STAR,
  OUTPOST_WORLD_COST,
  OUTPOST_WORLD_RATE,
  SEGMENT_BOOST,
  SEGMENT_COST,
  SEGMENT_GROWTH,
  SEGMENTS_PER_RING,
} from '../data/balance';
import { SEASONS } from '../data/config';
import type { GameState } from './engine';
import { Decimal } from './numbers';
import { mapBonus } from './starMap';

/** Sectoarele sezonului cu Genesis Engine, în ordine: fiecare construiește un inel. */
export const GENESIS_SECTORS: readonly number[] = SEASONS.find((season) => season.genesis)?.sectors ?? [];
export const RINGS = GENESIS_SECTORS.length;
export const SEGMENTS = RINGS * SEGMENTS_PER_RING;

type Genesis = Pick<GameState, 'sector' | 'starlight' | 'outposts' | 'segments'>;

/** Câte inele se pot construi până în sectorul dat (cu tot cu al lui). */
export const ringsAt = (sector: number) => GENESIS_SECTORS.filter((item) => item <= sector).length;
/** Construcția lucrează doar în sezonul ei; după el rămân steaua aprinsă și bonusul segmentelor. */
export const isGenesisOpen = (s: Pick<GameState, 'sector'>) => GENESIS_SECTORS.includes(s.sector);

// ---------- avanposturile ----------

/** Câte avanposturi are colonia: toate lumile terminate până acum. */
export const outpostCount = (s: Pick<GameState, 'sector'>) => (isGenesisOpen(s) ? s.sector : 0);
export const outpostLevel = (s: Pick<GameState, 'outposts'>, world: number) => s.outposts[world] ?? 1;

/** Starlight pe secundă de la o lume, la un nivel. La fiecare OUTPOST_STAR niveluri, producția se dublează. */
export const outpostRate = (world: number, level: number) =>
  OUTPOST_RATE * OUTPOST_WORLD_RATE ** world * level * 2 ** Math.floor(level / OUTPOST_STAR);

/** Starlight pe secundă, de la toate lumile terminate, cu bonusul locurilor de pe Star Map. */
export function starlightRate(s: Pick<GameState, 'sector' | 'outposts' | 'found'>): number {
  let total = 0;
  for (let world = 0; world < outpostCount(s); world++) total += outpostRate(world, outpostLevel(s, world));
  return total * mapBonus(s).starlight;
}

/** Prețul nivelului următor al unui avanpost, în Stellar Energy; null dacă nu există sau e la maximum. */
export function outpostCost(s: Pick<GameState, 'sector' | 'outposts'>, world: number): Decimal | null {
  const level = outpostLevel(s, world);
  if (!Number.isInteger(world) || world < 0 || world >= outpostCount(s) || level >= OUTPOST_MAX_LEVEL) return null;
  return Decimal.pow(OUTPOST_GROWTH, level - 1).times(OUTPOST_COST * OUTPOST_WORLD_COST ** world).ceil();
}

export const canUpgradeOutpost = (s: GameState, world: number) => {
  const cost = outpostCost(s, world);
  return cost !== null && s.energy.gte(cost);
};

/** Întoarce aceeași stare dacă avanpostul nu se poate îmbunătăți acum. */
export function upgradeOutpost(s: GameState, world: number): GameState {
  const cost = outpostCost(s, world);
  if (cost === null || s.energy.lt(cost)) return s;
  const outposts = Array.from({ length: outpostCount(s) }, (_, i) => outpostLevel(s, i) + (i === world ? 1 : 0));
  return { ...s, energy: s.energy.minus(cost), outposts };
}

/** Avanpostul la care următorul nivel aduce cel mai mult Starlight pentru prețul lui; null dacă toate sunt la maximum. */
export function bestOutpost(s: GameState): number | null {
  let best: { world: number; worth: number } | null = null;
  for (let world = 0; world < outpostCount(s); world++) {
    const cost = outpostCost(s, world);
    if (cost === null) continue;
    const level = outpostLevel(s, world);
    // Se numără și saltul de la steaua următoare: altfel, chiar înainte de ea, nivelurile par mai slabe decât sunt.
    const star = Math.min((Math.floor(level / OUTPOST_STAR) + 1) * OUTPOST_STAR, OUTPOST_MAX_LEVEL);
    let total = 0;
    for (let i = level; i < star; i++) total += OUTPOST_GROWTH ** (i - level);
    const worth = Math.max(
      (outpostRate(world, level + 1) - outpostRate(world, level)) / cost.toNumber(),
      (outpostRate(world, star) - outpostRate(world, level)) / (cost.toNumber() * total),
    );
    if (!best || worth > best.worth) best = { world, worth };
  }
  return best?.world ?? null;
}

/** Ce aduc avanposturile în `seconds` secunde. În afara sezonului, starea rămâne aceeași. */
export function gatherStarlight(s: GameState, seconds: number): GameState {
  const rate = starlightRate(s);
  return rate > 0 && seconds > 0 ? { ...s, starlight: s.starlight.plus(rate * seconds) } : s;
}

// ---------- inelele ----------

/** De câte ori crește producția tuturor clădirilor datorită segmentelor construite. */
export const genesisBoost = (s: Pick<GameState, 'segments'>) => SEGMENT_BOOST ** s.segments;
/** Câte segmente are inelul sectorului curent (0 … SEGMENTS_PER_RING). */
export const ringSegments = (s: Genesis) => Math.min(Math.max(s.segments - (ringsAt(s.sector) - 1) * SEGMENTS_PER_RING, 0), SEGMENTS_PER_RING);
/** Inelul sectorului curent e întreg. În afara sezonului nu e nimic de construit. */
export const isRingDone = (s: Pick<GameState, 'sector' | 'segments'>) => s.segments >= ringsAt(s.sector) * SEGMENTS_PER_RING;
export const isGenesisDone = (s: Pick<GameState, 'segments'>) => RINGS > 0 && s.segments >= SEGMENTS;

/** Prețul segmentului următor, în Starlight; null când inelul e întreg. */
export function segmentCost(s: Pick<GameState, 'sector' | 'segments'>): Decimal | null {
  return isRingDone(s) ? null : Decimal.pow(SEGMENT_GROWTH, s.segments).times(SEGMENT_COST).ceil();
}

export const canForge = (s: GameState) => {
  const cost = segmentCost(s);
  return cost !== null && s.starlight.gte(cost);
};

/** Forjează segmentul următor. Întoarce aceeași stare dacă nu se poate. */
export function forgeSegment(s: GameState): GameState {
  const cost = segmentCost(s);
  if (cost === null || s.starlight.lt(cost)) return s;
  return { ...s, starlight: s.starlight.minus(cost), segments: s.segments + 1 };
}
