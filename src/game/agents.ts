// Agenții: câte unul pentru fiecare fabrică și pentru nucleu. Odată angajat, agentul cumpără singur nivelurile
// clădirii lui, cât jocul e deschis. Deblocările, perkurile, Antena și meteoriții rămân ale jucătorului.
import { AGENT_FACTOR, AGENT_LEVEL, AGENT_PAYBACK, AGENT_POCKET, FACTORIES, MAX_LEVEL, type Owner } from '../data/balance';
import { value } from './advisor';
import { antennaCost, buyLevels, costFor, levelCost, meteoriteCost, nextCost, nextMilestone, OWNERS, type GameState } from './engine';
import type { Decimal } from './numbers';
import { isTreeOpen } from './worldTree';

/** Prețul angajării, o singură dată: agentul rămâne în colonie și în sectoarele următoare. */
export const agentCost = (owner: Owner): Decimal => levelCost(owner, AGENT_LEVEL).times(AGENT_FACTOR);

export const isHired = (s: GameState, owner: Owner) => s.agents[owner] !== undefined;
/** Agentul e angajat și lucrează (nu l-a oprit jucătorul). */
export const isWorking = (s: GameState, owner: Owner) => s.agents[owner] === true;

/** Agentul mai are ce face: clădirea lui are niveluri de cumpărat sau, pe planetele vii, are sevă de strâns. */
export const hasWork = (s: GameState, owner: Owner) => s.levels[owner] > 0 && (s.levels[owner] < MAX_LEVEL || isTreeOpen(s));
/** Un agent se poate angaja cât clădirea lui e deblocată și mai are ce face. */
export const canHire = (s: GameState, owner: Owner) => !isHired(s, owner) && hasWork(s, owner) && s.energy.gte(agentCost(owner));

/** Întoarce aceeași stare dacă agentul nu se poate angaja acum. Agentul nou începe imediat lucrul. */
export function hireAgent(s: GameState, owner: Owner): GameState {
  if (!canHire(s, owner)) return s;
  return { ...s, energy: s.energy.minus(agentCost(owner)), agents: { ...s.agents, [owner]: true } };
}

/** Oprește sau repornește un agent angajat. */
export function setWorking(s: GameState, owner: Owner, working: boolean): GameState {
  if (!isHired(s, owner) || isWorking(s, owner) === working) return s;
  return { ...s, agents: { ...s.agents, [owner]: working } };
}

/** Prețul următoarei deblocări: fabrica următoare, Antena sau meteoritul următor; null când nu mai e nimic de deblocat. */
export function nextUnlockCost(s: GameState): Decimal | null {
  const factory = FACTORIES.find((item) => s.levels[item.id] === 0);
  if (factory) return levelCost(factory.id, 0);
  return s.antenna ? meteoriteCost(s) : antennaCost(s);
}

/**
 * `count` niveluri în plus se amortizează repede și nu întârzie deblocarea următoare: ori rămân destui bani
 * pentru ea, ori, cu producția crescută, banii ei se strâng mai devreme decât fără ele.
 */
function pays(s: GameState, owner: Owner, count: number, goal: Decimal | null): boolean {
  const cost = costFor(owner, s.levels[owner], count);
  const now = value(s);
  const after = value({ ...s, levels: { ...s.levels, [owner]: s.levels[owner] + count } });
  if (cost.gt((after - now) * AGENT_PAYBACK)) return false;
  if (goal === null || s.energy.minus(cost).gte(goal)) return true;
  const missing = goal.minus(s.energy);
  return missing.gt(0) && missing.plus(cost).div(after).lt(missing.div(now));
}

/**
 * Agentul cumpără următorul nivel dacă e mărunțiș față de balanță sau dacă merită: singur ori împreună cu cele
 * până la steaua următoare. Altfel așteaptă, ca jucătorul să poată strânge pentru deblocări și perkuri.
 */
export function isWorthBuying(s: GameState, owner: Owner): boolean {
  const cost = nextCost(s, owner);
  if (cost === null || s.energy.lt(cost)) return false;
  if (cost.lte(s.energy.times(AGENT_POCKET))) return true;
  const goal = nextUnlockCost(s);
  const level = s.levels[owner];
  const star = nextMilestone(level)?.level ?? MAX_LEVEL;
  return pays(s, owner, 1, goal) || pays(s, owner, star - level, goal);
}

/** O tură a agenților: fiecare cumpără cel mult un nivel. Întoarce aceeași stare dacă nu cumpără niciunul. */
export function runAgents(s: GameState): GameState {
  let state = s;
  for (const owner of OWNERS) {
    if (isWorking(state, owner) && state.levels[owner] > 0 && isWorthBuying(state, owner)) state = buyLevels(state, owner, 1);
  }
  return state;
}
