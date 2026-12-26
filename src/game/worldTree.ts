// Copacul-lume: construcția vie din sezonul „Living Worlds”. Pe planetele vii, agenții strâng sevă, iar cu seva cresc
// lăstarii copacului; fiecare lăstar crește producția coloniei. Fiecare hartă a sezonului crește o parte a copacului,
// iar portalul se deschide abia după ce partea e întreagă. Fiecare agent are un talent și urcă în nivel.
import {
  BLOOM_REWARD_SECONDS,
  BLOOM_SECONDS,
  BLOOM_TAP,
  BLOOM_WAIT_SECONDS,
  LUCK_WEIGHT,
  SAP_RATE,
  SHOOT_BOOST,
  SHOOT_COST,
  SHOOT_GROWTH,
  SHOOTS_PER_PART,
  TALENT_BASE,
  TALENT_LEVEL,
  TRAIN_COST,
  TRAIN_GROWTH,
  TRAIN_MAX_LEVEL,
  TRAIN_STAR,
  type Owner,
} from '../data/balance';
import { DEFAULT_TALENTS, SEASONS, type Talent } from '../data/config';
import type { GameState } from './engine';
import { Decimal } from './numbers';
import { mapBonus } from './starMap';

export const TALENTS: readonly Talent[] = ['speed', 'output', 'luck'];

/** Sectoarele sezonului cu Copacul-lume, în ordine: fiecare crește o parte a lui. */
export const TREE_SECTORS: readonly number[] = SEASONS.find((season) => season.tree)?.sectors ?? [];
export const PARTS = TREE_SECTORS.length;
export const SHOOTS = PARTS * SHOOTS_PER_PART;

type Crew = Pick<GameState, 'agents' | 'talents' | 'training'>;
type Grove = Crew & Pick<GameState, 'sector'>;

/** Câte părți ale copacului se pot crește până în sectorul dat (cu tot cu a lui). */
export const partsAt = (sector: number) => TREE_SECTORS.filter((item) => item <= sector).length;
export const isTreeOpen = (s: Pick<GameState, 'sector'>) => TREE_SECTORS.includes(s.sector);

// ---------- agenții: nivelul și talentul ----------

/** Agenții angajați. Pe planetele vii lucrează toți, și cei care nu mai au ce niveluri să cumpere. */
export const crewOf = (s: Pick<GameState, 'agents'>) => Object.keys(s.agents) as Owner[];
export const trainingOf = (s: Crew, owner: Owner) => s.training[owner] ?? 1;
/** Până alege jucătorul, fiecare agent are talentul lui de pornire. */
export const talentOf = (s: Crew, owner: Owner): Talent => s.talents[owner] ?? DEFAULT_TALENTS[owner];

/** Sevă pe secundă de la un agent, la un nivel. La fiecare TRAIN_STAR niveluri, se dublează. */
export const agentSap = (level: number) => SAP_RATE * level * 2 ** Math.floor(level / TRAIN_STAR);
/** Cât adaugă talentul unui agent, la un nivel: 0,25 înseamnă +25%. */
export const talentBonus = (talent: Talent, level: number) => (TALENT_BASE + TALENT_LEVEL * (level - 1)) * (talent === 'luck' ? LUCK_WEIGHT : 1);

/** Bonusul întregii echipe pentru un talent: ale agenților care îl au, adunate. */
export function teamBonus(s: Crew, talent: Talent): number {
  let total = 0;
  for (const owner of crewOf(s)) if (talentOf(s, owner) === talent) total += talentBonus(talent, trainingOf(s, owner));
  return total;
}

/** Sevă pe secundă, de la toți agenții, cu bonusul locurilor de pe Star Map. */
export function sapRate(s: Grove & Pick<GameState, 'found'>): number {
  if (!isTreeOpen(s)) return 0;
  return crewOf(s).reduce((total, owner) => total + agentSap(trainingOf(s, owner)), 0) * (1 + teamBonus(s, 'speed')) * mapBonus(s).sap;
}

/** Prețul nivelului următor al unui agent, în Stellar Energy; null dacă nu e angajat sau e la maximum. */
export function trainCost(s: Grove, owner: Owner): Decimal | null {
  const level = trainingOf(s, owner);
  if (!isTreeOpen(s) || s.agents[owner] === undefined || level >= TRAIN_MAX_LEVEL) return null;
  return Decimal.pow(TRAIN_GROWTH, level - 1).times(TRAIN_COST).ceil();
}

export const canTrain = (s: GameState, owner: Owner) => {
  const cost = trainCost(s, owner);
  return cost !== null && s.energy.gte(cost);
};

/** Întoarce aceeași stare dacă agentul nu se poate antrena acum. */
export function trainAgent(s: GameState, owner: Owner): GameState {
  const cost = trainCost(s, owner);
  if (cost === null || s.energy.lt(cost)) return s;
  return { ...s, energy: s.energy.minus(cost), training: { ...s.training, [owner]: trainingOf(s, owner) + 1 } };
}

/** Prețul schimbării talentului: prima alegere e gratuită, apoi costă cât nivelul următor al agentului. */
export function talentCost(s: Grove, owner: Owner): Decimal | null {
  if (!isTreeOpen(s) || s.agents[owner] === undefined) return null;
  return s.talents[owner] === undefined ? new Decimal(0) : Decimal.pow(TRAIN_GROWTH, trainingOf(s, owner) - 1).times(TRAIN_COST).ceil();
}

/** Dă agentului alt talent. Întoarce aceeași stare dacă îl are deja sau dacă nu ajunge energia. */
export function chooseTalent(s: GameState, owner: Owner, talent: Talent): GameState {
  const cost = talentCost(s, owner);
  if (cost === null || talentOf(s, owner) === talent || s.energy.lt(cost)) return s;
  return { ...s, energy: s.energy.minus(cost), talents: { ...s.talents, [owner]: talent } };
}

/**
 * Agentul la care antrenamentul crește cel mai mult colonia pentru prețul lui; null dacă nu e niciunul de antrenat.
 * Se numără în procente ce câștigă seva, producția și floarea de aur, ca talentele să se poată compara.
 */
export function bestTrainee(s: GameState): Owner | null {
  const worth = (state: GameState) => Math.log(sapRate(state)) + Math.log(1 + teamBonus(state, 'output')) + 2 * Math.log(1 + bloomSeconds(state, true) / BLOOM_SECONDS);
  const now = worth(s);
  let best: { owner: Owner; worth: number } | null = null;
  for (const owner of crewOf(s)) {
    if (trainCost(s, owner) === null) continue;
    const level = trainingOf(s, owner);
    // Se numără și saltul de la steaua următoare: altfel, chiar înainte de ea, nivelurile par mai slabe decât sunt.
    const star = Math.min((Math.floor(level / TRAIN_STAR) + 1) * TRAIN_STAR, TRAIN_MAX_LEVEL);
    let total = 0;
    for (let i = level; i < star; i++) total += TRAIN_GROWTH ** (i - 1);
    const at = (to: number) => worth({ ...s, training: { ...s.training, [owner]: to } }) - now;
    const value = Math.max(at(level + 1) / TRAIN_GROWTH ** (level - 1), at(star) / total);
    if (!best || value > best.worth) best = { owner, worth: value };
  }
  return best?.owner ?? null;
}

/** Adaugă seva strânsă de agenți în `seconds` secunde. În afara sezonului, starea rămâne aceeași. */
export function gatherSap(s: GameState, seconds: number): GameState {
  const rate = sapRate(s);
  return rate > 0 && seconds > 0 ? { ...s, sap: s.sap.plus(rate * seconds) } : s;
}

// ---------- floarea de aur ----------

/** Floarea e deschisă și așteaptă o atingere. */
export const isBloomOpen = (s: Pick<GameState, 'sector' | 'bloom'>) => isTreeOpen(s) && s.bloom >= BLOOM_SECONDS;
/** Câte secunde de producție (energie și sevă) aduce floarea: dublu dacă o culege jucătorul, nu agenții. */
export const bloomSeconds = (s: Crew, tapped: boolean) => BLOOM_REWARD_SECONDS * (1 + teamBonus(s, 'luck')) * (tapped ? BLOOM_TAP : 1);

/** Culege floarea de aur. `income` e venitul pe secundă de acum. Întoarce aceeași stare dacă nu e deschisă. */
export function pickBloom(s: GameState, income: Decimal, tapped = true): GameState {
  if (!isBloomOpen(s)) return s;
  const seconds = bloomSeconds(s, tapped);
  const energy = income.times(seconds);
  return { ...s, bloom: 0, energy: s.energy.plus(energy), totalEarned: s.totalEarned.plus(energy), sap: s.sap.plus(sapRate(s) * seconds) };
}

/** Crește floarea; dacă jucătorul nu o culege la timp, o culeg agenții. */
export function growBloom(s: GameState, seconds: number, income: () => Decimal): GameState {
  if (!isTreeOpen(s) || seconds <= 0) return s;
  const grown = { ...s, bloom: Math.min(s.bloom + seconds, BLOOM_SECONDS + BLOOM_WAIT_SECONDS) };
  return grown.bloom >= BLOOM_SECONDS + BLOOM_WAIT_SECONDS ? pickBloom(grown, income(), false) : grown;
}

// ---------- copacul ----------

/** De câte ori crește producția tuturor clădirilor datorită copacului și, pe planetele vii, agenților cu talent la producție. */
export const treeBoost = (s: Grove & Pick<GameState, 'shoots'>) => SHOOT_BOOST ** s.shoots * (isTreeOpen(s) ? 1 + teamBonus(s, 'output') : 1);
/** Doar partea copacului, fără agenți. */
export const shootBoost = (s: Pick<GameState, 'shoots'>) => SHOOT_BOOST ** s.shoots;
/** Câți lăstari are partea sectorului curent (0 … SHOOTS_PER_PART). */
export const partShoots = (s: Pick<GameState, 'sector' | 'shoots'>) => Math.min(Math.max(s.shoots - (partsAt(s.sector) - 1) * SHOOTS_PER_PART, 0), SHOOTS_PER_PART);
/** Partea sectorului curent e crescută. În afara sezonului nu e nimic de crescut. */
export const isPartDone = (s: Pick<GameState, 'sector' | 'shoots'>) => s.shoots >= partsAt(s.sector) * SHOOTS_PER_PART;
export const isTreeDone = (s: Pick<GameState, 'shoots'>) => PARTS > 0 && s.shoots >= SHOOTS;

/** Prețul lăstarului următor, în sevă; null când partea e întreagă. */
export function shootCost(s: Pick<GameState, 'sector' | 'shoots'>): Decimal | null {
  return isPartDone(s) ? null : Decimal.pow(SHOOT_GROWTH, s.shoots).times(SHOOT_COST).ceil();
}

export const canGrow = (s: GameState) => {
  const cost = shootCost(s);
  return cost !== null && s.sap.gte(cost);
};

/** Crește lăstarul următor. Întoarce aceeași stare dacă nu se poate. */
export function growShoot(s: GameState): GameState {
  const cost = shootCost(s);
  if (cost === null || s.sap.lt(cost)) return s;
  return { ...s, sap: s.sap.minus(cost), shoots: s.shoots + 1 };
}
