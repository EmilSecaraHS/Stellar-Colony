// Simulează nivelurile (sectoarele) cu un jucător care cumpără optim, fără pauză. Rulare: `npm run simulate`.
// Jucătorul alege achiziția cu cel mai mic „timp de amortizare + timp de așteptare până o poate plăti”.
// După ultima fabrică urmează Antena și meteoriții, care nu aduc venit: jucătorul mai cumpără un upgrade
// doar dacă se amortizează mai repede decât ar strânge banii pentru tot ce a rămas din sector.
// Când a cules ultimul meteorit, trece prin portal. Cu IMPULSE_SECONDS > 0 cumpără pe loc
// și tot ce costă cel mult atâtea secunde de venit (un jucător grăbit).
// A doua simulare e un jucător relaxat, cu agenți: se uită pe joc la câteva secunde, angajează agenții, face
// deblocările și cumpără perkurile care merită; nivelurile le cumpără agenții, după ce sunt angajați.
// În sezonul cu Genesis Engine, amândoi îmbunătățesc avanposturile cât inelul ar dura mai mult decât Antena și
// meteoriții, altfel strâng pentru meteoriți; segmentele le forjează imediat ce ajunge Starlight.
// Pe planetele vii, amândoi antrenează agentul care scurtează cel mai mult ce a rămas din sector și cresc lăstarii
// imediat ce ajunge seva. Talentele rămân cele de pornire. Jucătorul optim atinge floarea de aur când se deschide; cel
// relaxat o lasă agenților.
// Star Map: amândoi descoperă locul cel mai ieftin când costă cel mult MAP_SECONDS secunde de venit; altfel îl lasă
// pentru mai târziu, când producția a crescut.
// Orașul: amândoi aprind următoarea bucată când costă cel mult CITY_SECONDS secunde de venit.
// Variabile: SIM_CITY (secunde de venit pentru o bucată din oraș; 0 = fără oraș, implicit 90), SIM_MAP (secunde de venit pentru un loc; 0 = fără hartă, implicit 180), SIM_MINUTES (implicit 700), SIM_STEP (secunde, implicit 1), IMPULSE_SECONDS (implicit 0),
// SIM_SECTOR (de la 1; începe acolo, cu toate clădirile la maximum: util la reglarea prețurilor unui sezon) și
// SIM_TALENTS (toți agenții cu același talent: speed, output sau luck).
import { expect, it } from 'vitest';
import {
  AGENT_SECONDS,
  BLOOM_SECONDS,
  FACTORIES,
  MAX_LEVEL,
  METEORITE_SAP_SECONDS,
  METEORITE_STARLIGHT_SECONDS,
  MULTIPLIERS,
  PACE,
  PLACES_PER_ZONE,
  REVENUES,
  SEGMENT_COST,
  SEGMENT_GROWTH,
  SEGMENTS_PER_RING,
  SHOOT_COST,
  SHOOT_GROWTH,
  SHOOTS_PER_PART,
  SPEEDS,
  TRAIN_GROWTH,
  TRAIN_STAR,
  type Owner,
} from '../src/data/balance';
import { LEVEL1_TARGET_MINUTES, LEVELS, type Talent } from '../src/data/config';
import { score } from '../src/game/advisor';
import { hireAgent, isHired, isWorking, runAgents } from '../src/game/agents';
import { lotCost, nextLot } from '../src/game/city';
import {
  antennaCost,
  buildAntenna,
  buyLevels,
  buyPerk,
  costFor,
  createInitialState,
  discover,
  harvest,
  hasNextSector,
  income,
  isAntennaAvailable,
  isAvailable,
  isCore,
  isSectorComplete,
  levelCost,
  lightLot,
  meteoriteCost,
  meteoriteCount,
  nextMilestone,
  OWNERS,
  perkOffer,
  production,
  step,
  throughput,
  travel,
  type GameState,
  type PerkTarget,
} from '../src/game/engine';
import { bestOutpost, canForge, forgeSegment, isGenesisOpen, isRingDone, outpostCost, ringsAt, starlightRate, upgradeOutpost } from '../src/game/genesis';
import type { Decimal } from '../src/game/numbers';
import { openZones, placeCost, placeId } from '../src/game/starMap';
import { bloomSeconds, canGrow, crewOf, growShoot, isBloomOpen, isTreeOpen, partsAt, pickBloom, sapRate, trainAgent, trainCost, trainingOf, treeBoost } from '../src/game/worldTree';
import { formatAmount } from '../src/ui/format';

const MINUTES = Number(process.env.SIM_MINUTES ?? 700);
const DT = Number(process.env.SIM_STEP ?? 1);
const IMPULSE_SECONDS = Number(process.env.IMPULSE_SECONDS ?? 0);
const FIRST_SECTOR = Number(process.env.SIM_SECTOR ?? 1) - 1;
const MAP_SECONDS = Number(process.env.SIM_MAP ?? 180);
const CITY_SECONDS = Number(process.env.SIM_CITY ?? 90);
const ONE_TALENT = process.env.SIM_TALENTS as Talent | undefined;
/** Jucătorul relaxat: la câte secunde se uită pe joc și câte niveluri cumpără dintr-o apăsare lungă, cât clădirea nu are agent. */
const GLANCE_SECONDS = 10;
const HOLD_LEVELS = 5;
const SHORT = Object.fromEntries([...FACTORIES.map((f, i) => [f.id, `F${i + 1}`]), ['core', 'Core']]) as Record<Owner, string>;

interface Option {
  cost: Decimal;
  buy: (state: GameState) => GameState;
  label: string;
}

function time(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

function options(state: GameState): Option[] {
  const list: Option[] = [];
  const perk = (target: PerkTarget, label: string) => {
    const offer = perkOffer(state, target);
    if (offer) list.push({ cost: offer.cost, buy: (s) => buyPerk(s, target), label: `${label} ×${offer.value}` });
  };
  for (const owner of OWNERS) {
    const level = state.levels[owner];
    // Fabricile se deblochează în ordine.
    if (!isAvailable(state, owner)) continue;
    if (level < MAX_LEVEL) {
      const label = level === 0 ? `deblocare ${SHORT[owner]}` : `${SHORT[owner]} +1`;
      list.push({ cost: levelCost(owner, level), buy: (s) => buyLevels(s, owner, 1), label });
      // Și „până la următoarea stea”, pe care jucătorul o vede în card și în recomandări.
      const target = nextMilestone(level)?.level ?? MAX_LEVEL;
      if (level > 0 && target - level > 1) {
        list.push({
          cost: costFor(owner, level, target - level),
          buy: (s) => buyLevels(s, owner, target - level),
          label: `${SHORT[owner]} → ${target}`,
        });
      }
    }
    if (level === 0) continue;
    perk({ kind: 'multiplier', owner }, `perk ${SHORT[owner]}`);
    if (!isCore(owner)) perk({ kind: 'speed', owner }, `viteză ${SHORT[owner]}`);
  }
  perk({ kind: 'revenue' }, 'rețea');
  return list;
}

function choose(state: GameState) {
  const rate = Math.max(income(state).toNumber(), 1e-9);
  let best: (Option & { score: number }) | null = null;
  let impulse: (Option & { score: number }) | null = null;
  for (const option of options(state)) {
    const value = score(state, option.cost, option.buy({ ...state, energy: option.cost }));
    if (!Number.isFinite(value)) continue;
    if (!best || value < best.score) best = { ...option, score: value };
    const cost = option.cost.toNumber();
    if (IMPULSE_SECONDS > 0 && cost <= IMPULSE_SECONDS * rate && state.energy.gte(option.cost) && (!impulse || value < impulse.score)) {
      impulse = { ...option, score: value };
    }
  }
  return impulse ?? best;
}

/** Următorul pas spre finalul sectorului: Antena sau un meteorit. */
function objective(state: GameState): Option | null {
  if (isAntennaAvailable(state)) return { cost: antennaCost(state), buy: buildAntenna, label: 'Antena' };
  const cost = meteoriteCost(state);
  if (cost === null) return null;
  const index = state.harvested.length;
  return { cost, buy: (s) => harvest(s, index), label: `meteoritul ${index + 1}` };
}

/** Star Map: cel mai ieftin loc ascuns, dacă nu costă mai mult de MAP_SECONDS secunde de venit; altfel null. */
function placeOption(state: GameState): Option | null {
  let best: { zone: number; cost: Decimal } | null = null;
  for (let zone = 0; zone < openZones(state); zone++) {
    const cost = placeCost(state, zone);
    if (cost !== null && (!best || cost.lt(best.cost))) best = { zone, cost };
  }
  if (!best || best.cost.toNumber() > MAP_SECONDS * income(state).toNumber()) return null;
  const { zone, cost } = best;
  const id = Array.from({ length: PLACES_PER_ZONE }, (_, slot) => placeId(zone, slot)).find((item) => !state.found.includes(item))!;
  return { cost, buy: (s) => discover(s, id), label: `locul ${id}` };
}

/** Orașul: bucata cea mai ieftină dintr-un oraș deschis, dacă nu costă mai mult de CITY_SECONDS secunde de venit; altfel null. */
function lotOption(state: GameState): Option | null {
  let best: { city: number; cost: Decimal } | null = null;
  for (let city = 0; city <= state.sector; city++) {
    const cost = lotCost(state, city);
    if (cost !== null && (!best || cost.lt(best.cost))) best = { city, cost };
  }
  if (!best || best.cost.toNumber() > CITY_SECONDS * income(state).toNumber()) return null;
  const id = nextLot(state, best.city)!;
  return { cost: best.cost, buy: (s) => lightLot(s, id), label: `cartierul ${id}` };
}

/** Cât mai costă tot ce a rămas din sector (Antena și meteoriții). */
function remaining(state: GameState): number {
  const { firstCost, growth } = LEVELS[state.sector].meteorites;
  let total = state.antenna ? 0 : antennaCost(state).toNumber();
  for (let i = state.harvested.length; i < meteoriteCount(state); i++) total += firstCost * growth ** i;
  return total;
}

/** Câte secunde mai cere inelul, la producția de acum a avanposturilor (cu tot cu ce aduc meteoriții rămași). */
function ringSeconds(state: GameState): number {
  let total = -state.starlight.toNumber();
  for (let i = state.segments; i < ringsAt(state.sector) * SEGMENTS_PER_RING; i++) total += SEGMENT_COST * SEGMENT_GROWTH ** i;
  return total / starlightRate(state) - (meteoriteCount(state) - state.harvested.length) * METEORITE_STARLIGHT_SECONDS;
}

/** În sezonul cu Genesis Engine: avanpostul de îmbunătățit acum, dacă inelul e cel care ține sectorul pe loc. */
function outpostOption(state: GameState): Option | null {
  if (!isGenesisOpen(state) || isRingDone(state)) return null;
  const rate = Math.max(income(state).toNumber(), 1e-9);
  if (!isSectorBuilt(state) && ringSeconds(state) <= remaining(state) / rate) return null;
  const world = bestOutpost(state);
  const cost = world === null ? null : outpostCost(state, world);
  if (world === null || cost === null) return null;
  // La final nu mai merită un nivel care costă mai mult timp decât scurtează.
  const after = upgradeOutpost({ ...state, energy: cost }, world);
  if (cost.toNumber() / rate > ringSeconds(state) - ringSeconds({ ...after, energy: state.energy }) && isSectorBuilt(state) && state.energy.lt(cost)) return null;
  return { cost, buy: (s) => upgradeOutpost(s, world), label: `avanpostul ${world + 1}` };
}

/** Cât mai cere sectorul, în secunde: energia și seva cresc deodată, deci hotărăște cea mai lentă; cealaltă contează puțin. */
function treeSeconds(state: GameState, rate: number, spent: number, tapped: boolean): number {
  const bloom = 1 + bloomSeconds(state, tapped) / BLOOM_SECONDS;
  const energy = state.energy.toNumber();
  let sap = -state.sap.toNumber();
  for (let i = state.shoots; i < partsAt(state.sector) * SHOOTS_PER_PART; i++) sap += SHOOT_COST * SHOOT_GROWTH ** i;
  const money = Math.max(remaining(state) + spent - energy, 0) / (rate * bloom);
  const tree = Math.max(sap / (sapRate(state) * bloom) - (meteoriteCount(state) - state.harvested.length) * METEORITE_SAP_SECONDS, 0) + Math.max(spent - energy, 0) / rate;
  return Math.max(money, tree) + 0.15 * (money + tree);
}

/** Pe planetele vii: agentul al cărui antrenament scurtează cel mai mult sectorul, pentru prețul lui; null dacă nu merită niciunul. */
function trainOption(state: GameState, tapped: boolean): Option | null {
  if (!isTreeOpen(state)) return null;
  const rate = income(state).toNumber();
  const boost = treeBoost(state);
  const now = treeSeconds(state, rate, 0, tapped);
  let best: { owner: Owner; cost: Decimal; worth: number } | null = null;
  for (const owner of crewOf(state)) {
    const cost = trainCost(state, owner);
    if (cost === null) continue;
    const level = trainingOf(state, owner);
    for (const target of [level + 1, (Math.floor(level / TRAIN_STAR) + 1) * TRAIN_STAR]) {
      const price = cost.toNumber() * ((TRAIN_GROWTH ** (target - level) - 1) / (TRAIN_GROWTH - 1));
      const after = { ...state, training: { ...state.training, [owner]: target } };
      const win = now - treeSeconds(after, (rate * treeBoost(after)) / boost, price, tapped);
      if (win > 0 && (!best || win / price > best.worth)) best = { owner, cost, worth: win / price };
    }
  }
  if (!best) return null;
  const { owner, cost } = best;
  return { cost, buy: (s) => trainAgent(s, owner), label: `antrenament ${SHORT[owner]}` };
}

/** Pe planetele vii lucrează toți agenții: cine nu i-a angajat până acum îi angajează la sosire. */
function arrive(state: GameState): GameState {
  if (!isTreeOpen(state)) return state;
  const crew = OWNERS.reduce((s, owner) => hireAgent(s, owner), state);
  return ONE_TALENT ? { ...crew, talents: Object.fromEntries(OWNERS.map((owner) => [owner, ONE_TALENT])) } : crew;
}

/** Colonia de la începutul simulării: una nouă sau una cu toate clădirile la maximum, în sectorul SIM_SECTOR. */
function start(): GameState {
  const fresh = createInitialState();
  if (FIRST_SECTOR === 0) return fresh;
  const all = <T>(value: T) => Object.fromEntries(OWNERS.map((owner) => [owner, value])) as Record<Owner, T>;
  return arrive({
    ...fresh,
    levels: all(MAX_LEVEL),
    multipliers: all(MULTIPLIERS.length),
    speeds: Object.fromEntries(FACTORIES.map((factory) => [factory.id, SPEEDS.length])) as GameState['speeds'],
    revenue: REVENUES.length,
    sector: FIRST_SECTOR,
    segments: Math.max(ringsAt(FIRST_SECTOR - 1), 0) * SEGMENTS_PER_RING,
    shoots: Math.max(partsAt(FIRST_SECTOR - 1), 0) * SHOOTS_PER_PART,
    energy: fresh.energy.plus(LEVELS[FIRST_SECTOR].antennaCost / 100),
    totalEarned: fresh.totalEarned.plus(LEVELS[FIRST_SECTOR - 1].checkpoint),
  });
}

const isSectorBuilt = (state: GameState) => state.antenna && state.harvested.length >= meteoriteCount(state);

/** Cea mai lungă pauză între două cumpărări, pe intervale de timp (minute). */
function gaps(purchases: number[], windows: [number, number][]) {
  return windows.map(([from, to]) => {
    const inside = purchases.filter((t) => t >= from * 60 && t <= to * 60);
    let longest = 0;
    for (let i = 1; i < inside.length; i++) longest = Math.max(longest, inside[i] - inside[i - 1]);
    return { from, to, count: inside.length, longest };
  });
}

it(`simulare: nivelurile, jucător ${IMPULSE_SECONDS > 0 ? 'grăbit' : 'care cumpără optim'}`, () => {
  let state = start();
  const lines: string[] = [];
  const purchases: number[] = [];
  const levelTimes: number[] = [];
  let levelIncome = 0;
  let coreLimited = 0;
  let level1 = 0;
  let elapsed = 0;
  const trace: string[] = [];

  for (let t = DT; t <= MINUTES * 60; t += DT) {
    elapsed = t;
    state = step(state, DT).state;
    if (t % 300 === 0) trace.push(`${time(t)} ${formatAmount(state.totalEarned)} (${formatAmount(income(state))}/s)`);
    if (production(state).gt(throughput(state))) coreLimited += DT;

    for (;;) {
      if (canForge(state)) {
        state = forgeSegment(state);
        purchases.push(t);
        continue;
      }
      if (canGrow(state) || isBloomOpen(state)) {
        state = canGrow(state) ? growShoot(state) : pickBloom(state, income(state));
        purchases.push(t);
        continue;
      }
      const best = choose(state);
      const extra = lotOption(state) ?? placeOption(state);
      const goal = extra ?? outpostOption(state) ?? trainOption(state, true) ?? objective(state);
      const rate = Math.max(income(state).toNumber(), 1e-9);
      // Un upgrade merită doar dacă se amortizează înainte ca jucătorul să strângă tot ce a rămas din sector.
      // O bucată din oraș e mărunțiș: se cumpără de cum ajung banii, fără să oprească upgrade-urile.
      const small = extra !== null && state.energy.gte(extra.cost);
      const saving = goal !== null && (small || !best || best.score > remaining(state) / rate || (IMPULSE_SECONDS > 0 && state.energy.gte(goal.cost)));
      const pick = saving ? goal : best;
      if (!pick || state.energy.lt(pick.cost)) break;
      state = pick.buy(state);
      purchases.push(t);
      if (pick.label.startsWith('deblocare') || (pick === goal && !/^(avanpost|antrenament|locul|cartierul)/.test(pick.label))) {
        lines.push(`${time(t)}  ${pick.label}   (venit ${formatAmount(income(state))}/s, total ${formatAmount(state.totalEarned)})`);
      }
    }

    while (isSectorComplete(state) && levelTimes.length < LEVELS.length - FIRST_SECTOR) {
      levelTimes.push(t);
      const previous = levelTimes.length > 1 ? levelTimes[levelTimes.length - 2] : 0;
      const parts = isTreeOpen(state) ? `agenții: ${OWNERS.map((owner) => trainingOf(state, owner)).join(' ')}` : OWNERS.map((owner) => `${SHORT[owner]} ${state.levels[owner]}`).join(' · ');
      lines.push(
        `${time(t)}  === nivelul ${FIRST_SECTOR + levelTimes.length} complet (+${time(t - previous)}): venit ${formatAmount(income(state))}/s, total ${formatAmount(state.totalEarned)} | harta ${state.found.length} · oraș ${state.lots.length} | ${parts}`,
      );
      if (levelTimes.length === 1) {
        level1 = t;
        levelIncome = income(state).toNumber();
      }
      if (!hasNextSector(state)) break;
      state = arrive(travel(state));
    }
    if (levelTimes.length === LEVELS.length - FIRST_SECTOR) break;
  }

  const windows = gaps(purchases, [
    [0, 2],
    [2, 5],
    [5, 10],
    [10, 20],
    [20, 30],
    [30, 60],
    [60, 138],
    [140, MINUTES],
  ]);
  console.log(
    [
      `Simulare: jucător ${IMPULSE_SECONDS > 0 ? `grăbit (${IMPULSE_SECONDS} s)` : 'care cumpără optim'}, PACE ${PACE.toFixed(3)}, ținta nivelului 1: ${LEVEL1_TARGET_MINUTES} min`,
      ...lines,
      `Total strâns (venit), la fiecare 5 minute: ${trace.join(' · ')}`,
      'Cea mai lungă pauză între cumpărări:',
      ...windows.map((w) => `  ${w.from}–${w.to} min: ${w.longest} s (${w.count} cumpărări)`),
      `Nucleul a limitat venitul ${Math.round((coreLimited / elapsed) * 100)}% din timp. La final: fabricile ${formatAmount(production(state))}/s, nucleul ${formatAmount(throughput(state))}/s.`,
      level1 > 0
        ? `Nivelul 1: ${time(level1)}. Ca să dureze exact ${LEVEL1_TARGET_MINUTES} min, CALIBRATED_LEVEL1_MINUTES = ${((level1 / 60) * PACE).toFixed(1)}.`
        : 'Nivelul 1 nu s-a terminat.',
    ].join('\n'),
  );

  if (IMPULSE_SECONDS > 0 || FIRST_SECTOR > 0) return;
  // Nivelul 1 durează cât ținta (±10%) și ajunge în zona ac–ad.
  expect(level1 / 60).toBeGreaterThan(LEVEL1_TARGET_MINUTES * 0.9);
  expect(level1 / 60).toBeLessThan(LEVEL1_TARGET_MINUTES * 1.1);
  expect(levelIncome).toBeGreaterThanOrEqual(1e21);
  // La început, ceva nou de cumpărat cel puțin la 30 de secunde.
  expect(windows[0].longest).toBeLessThanOrEqual(30);
  expect(windows[1].longest).toBeLessThanOrEqual(30);
  // Toate nivelurile se termină, iar de la nivelul 2 încolo fiecare durează cel puțin cât cel dinainte (±10%).
  expect(levelTimes).toHaveLength(LEVELS.length);
  const durations = levelTimes.map((t, i) => t - (i ? levelTimes[i - 1] : 0));
  for (let i = 2; i < durations.length; i++) expect(durations[i]).toBeGreaterThan(durations[i - 1] * 0.9);
}, 30 * 60_000);

it('simulare: nivelurile, jucător relaxat, cu agenți', () => {
  let state = start();
  const lines: string[] = [];
  const levelTimes: number[] = [];
  let taps = 0;

  for (let t = DT; t <= MINUTES * 60 && levelTimes.length < LEVELS.length - FIRST_SECTOR; t += DT) {
    state = step(state, DT).state;
    for (let i = 0; i < DT / AGENT_SECONDS; i++) state = runAgents(state);
    if (t % GLANCE_SECONDS !== 0) continue;

    // Cât un agent lipsește, nivelurile clădirii lui le cumpără jucătorul.
    const pass = (next: GameState, label?: string) => {
      if (next === state) return;
      taps++;
      state = next;
      if (label) lines.push(`${time(t)}  ${label}   (venit ${formatAmount(income(state))}/s)`);
    };
    for (const owner of OWNERS) {
      if (!isHired(state, owner)) pass(hireAgent(state, owner), `agentul ${SHORT[owner]}`);
      for (let i = 0; i < HOLD_LEVELS && !isWorking(state, owner) && state.levels[owner] > 0; i++) {
        const next = buyLevels(state, owner, 1);
        if (i === 0) pass(next);
        else state = next;
      }
    }
    const locked = FACTORIES.find((factory) => state.levels[factory.id] === 0);
    if (locked) pass(buyLevels(state, locked.id, 1), `deblocare ${SHORT[locked.id]}`);
    // Perkul cel mai bun: dacă merită, jucătorul strânge pentru el înainte de Antenă și de meteoriți.
    let saving = false;
    for (;;) {
      const perks = options(state)
        .filter((option) => /^(perk|viteză|rețea)/.test(option.label))
        .map((option) => ({ ...option, score: score(state, option.cost, option.buy({ ...state, energy: option.cost })) }))
        .sort((a, b) => a.score - b.score);
      saving = perks.length > 0 && perks[0].score <= remaining(state) / Math.max(income(state).toNumber(), 1e-9);
      if (!saving || state.energy.lt(perks[0].cost)) break;
      pass(perks[0].buy(state));
    }
    for (;;) {
      if (canForge(state)) {
        pass(forgeSegment(state));
        continue;
      }
      if (canGrow(state)) {
        pass(growShoot(state));
        continue;
      }
      const goal = saving ? null : (lotOption(state) ?? placeOption(state) ?? outpostOption(state) ?? trainOption(state, false) ?? objective(state));
      if (!goal || state.energy.lt(goal.cost)) break;
      pass(goal.buy(state), goal.label === 'Antena' ? goal.label : undefined);
    }
    if (isSectorComplete(state)) {
      levelTimes.push(t);
      lines.push(`${time(t)}  === nivelul ${FIRST_SECTOR + levelTimes.length} complet: ${taps} atingeri până acum | ${OWNERS.map((owner) => `${SHORT[owner]} ${state.levels[owner]}`).join(' · ')}`);
      if (hasNextSector(state)) state = arrive(travel(state));
    }
  }

  console.log(['Simulare: jucător relaxat, cu agenți', ...lines].join('\n'));
  if (FIRST_SECTOR > 0) return;
  // Agenții nu strică ritmul: cu ei, nivelul 1 ține aproape cât la jucătorul optim, nici mult mai puțin, nici mult mai mult.
  expect(levelTimes).toHaveLength(LEVELS.length);
  expect(levelTimes[0] / 60).toBeGreaterThan(LEVEL1_TARGET_MINUTES * 0.9);
  expect(levelTimes[0] / 60).toBeLessThan(LEVEL1_TARGET_MINUTES * 1.25);
}, 30 * 60_000);
