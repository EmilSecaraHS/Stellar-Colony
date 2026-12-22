// Recomandările: ce merită cumpărat acum ca să ajungi mai repede la prag. Le folosesc bara de sus și simularea.
import { CORE, FACTORIES, MAX_LEVEL, type Owner } from '../data/balance';
import {
  costFor,
  income,
  nextMilestone,
  OWNERS,
  production,
  revenueMultiplier,
  throughput,
  type GameState,
} from './engine';
import type { Decimal } from './numbers';

/**
 * Cât valorează o stare pentru jucător: venitul, cu un minim „netezit” între producție și ce eliberează nucleul.
 * Când cele două sunt aproape egale, creșterea oricăreia aduce ceva, așa că alegerile nu se blochează.
 */
export function value(state: GameState): number {
  const p = production(state).toNumber();
  const t = throughput(state).toNumber();
  if (p === 0 || t === 0) return 0;
  const top = Math.max(p, t);
  const softMin = top * ((p / top) ** -6 + (t / top) ** -6) ** (-1 / 6);
  return softMin * revenueMultiplier(state);
}

/** Secunde până se scoate prețul din câștig, plus secunde de așteptat până îl poți plăti. Mai mic e mai bine. */
export function score(state: GameState, cost: Decimal, after: GameState): number {
  const gain = value(after) - value(state);
  if (gain <= 0) return Infinity;
  const rate = Math.max(income(state).toNumber(), 1e-9);
  const price = cost.toNumber();
  return price / gain + Math.max(price - state.energy.toNumber(), 0) / rate;
}

export interface Recommendation {
  owner: Owner;
  /** Nivelul la care duce: următoarea stea sau, pentru o fabrică nouă, nivelul 1. */
  target: number;
  cost: Decimal;
  score: number;
}

/** Cele mai bune `count` ținte: următoarea stea a unei clădiri sau deblocarea fabricii următoare. */
export function recommendations(state: GameState, count = 3): Recommendation[] {
  const list: Recommendation[] = [];
  for (const owner of OWNERS) {
    const level = state.levels[owner];
    if (level === 0 || level >= MAX_LEVEL) continue;
    const target = nextMilestone(level)?.level ?? MAX_LEVEL;
    const cost = costFor(owner, level, target - level);
    const after = { ...state, levels: { ...state.levels, [owner]: target } };
    list.push({ owner, target, cost, score: score(state, cost, after) });
  }
  const next = FACTORIES.find((factory) => state.levels[factory.id] === 0);
  if (next) {
    const cost = costFor(next.id, 0, 1);
    const after = { ...state, levels: { ...state.levels, [next.id]: 1 } };
    list.push({ owner: next.id, target: 1, cost, score: score(state, cost, after) });
  }
  return list
    .filter((item) => Number.isFinite(item.score))
    .sort((a, b) => a.score - b.score || (a.owner === CORE.id ? 1 : -1))
    .slice(0, count);
}
