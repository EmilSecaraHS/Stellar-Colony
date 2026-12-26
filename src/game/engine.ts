import {
  BLOOM_SECONDS,
  CACHE_SECONDS,
  CORE,
  FACTORIES,
  LEVEL_GROWTH,
  MAX_LEVEL,
  METEORITE_SAP_SECONDS,
  METEORITE_STARLIGHT_SECONDS,
  MILESTONES,
  MULTIPLIER_LEVELS,
  MULTIPLIERS,
  PACE,
  PERK_FACTOR,
  REVENUE_COSTS,
  REVENUES,
  SECTOR_BOOST,
  SPEED_LEVELS,
  SPEEDS,
  STORAGE_LEVELS,
  STORAGES,
  type FactoryId,
  type Owner,
} from '../data/balance';
import { LEVELS, type Talent } from '../data/config';
import { canLight, cityBonus, cityOf, lotCost } from './city';
import { gatherStarlight, genesisBoost, isRingDone, starlightRate } from './genesis';
import { Decimal } from './numbers';
import { canDiscover, mapBonus, placeCost, placeOf, zoneOf } from './starMap';
import { gatherSap, growBloom, isPartDone, isTreeOpen, sapRate, treeBoost } from './worldTree';

export const OWNERS: readonly Owner[] = [...FACTORIES.map((factory) => factory.id), CORE.id];
/** Antena: ultima unitate a sectorului. Nu produce; după ea urmează meteoriții. */
export const ANTENNA = 'antenna';
/** O unitate de pe hartă: o fabrică, nucleul sau Antena. */
export type UnitId = Owner | typeof ANTENNA;
export const UNITS: readonly UnitId[] = [...OWNERS, ANTENNA];
const ZERO = new Decimal(0);

export interface GameState {
  /** Stellar Energy: moneda jocului. */
  energy: Decimal;
  /** Toată energia câștigată de la început. */
  totalEarned: Decimal;
  /** Ce așteaptă în depozitul nucleului. */
  stock: Decimal;
  /** Ce s-a pierdut pentru că depozitul era plin. */
  lost: Decimal;
  levels: Record<Owner, number>;
  /** Cât din ciclul curent s-a făcut, între 0 și 1 (la nucleu: din intervalul curent). */
  progress: Record<Owner, number>;
  /** Câte perkuri de producție are fiecare fabrică și nucleul. */
  multipliers: Record<Owner, number>;
  /** Câte perkuri de viteză are fiecare fabrică. */
  speeds: Record<FactoryId, number>;
  storage: number;
  revenue: number;
  /** Sectorul (nivelul) curent, de la 0. Fiecare sector nou dublează producția. */
  sector: number;
  /** Antena sectorului curent e construită: a început culesul meteoriților. */
  antenna: boolean;
  /** Agenții angajați (vezi agents.ts): true = lucrează, false = opriți de jucător. Un agent neangajat lipsește. */
  agents: Partial<Record<Owner, boolean>>;
  /** Meteoriții culeși în sectorul curent, după locul lor pe hartă (0 … numărul lor − 1). */
  harvested: number[];
  /** Locurile descoperite pe Star Map, cu numărul lor de pe toată harta (vezi starMap.ts). Rămân pentru totdeauna. */
  found: number[];
  /** Bucățile aprinse din orașe, cu numărul lor din toate orașele (vezi city.ts). Rămân pentru totdeauna. */
  lots: number[];
  /** Starlight: moneda Genesis Engine, trimisă de lumile terminate (vezi genesis.ts). */
  starlight: Decimal;
  /** Nivelul avanpostului de pe fiecare lume terminată, după sector; unul care lipsește e la nivelul 1. */
  outposts: number[];
  /** Câte segmente ale Genesis Engine sunt forjate, din toate inelele. */
  segments: number;
  /** Seva: moneda Copacului-lume, strânsă de agenți pe planetele vii (vezi worldTree.ts). */
  sap: Decimal;
  /** Câți lăstari ai Copacului-lume au crescut, din toate părțile lui. */
  shoots: number;
  /** Nivelul de antrenament al fiecărui agent; unul care lipsește e la nivelul 1. */
  training: Partial<Record<Owner, number>>;
  /** Talentele alese de jucător; un agent care lipsește îl are pe cel de pornire. */
  talents: Partial<Record<Owner, Talent>>;
  /** De câte secunde crește floarea de aur. */
  bloom: number;
  /**
   * Unitățile devenite disponibile pe care jucătorul nu le-a deschis încă: au un punct roșu
   * în card și în meniul Info până la prima deschidere.
   */
  unseen: UnitId[];
}

/** Câte cicluri a terminat fiecare fabrică; la nucleu, câte loturi a eliberat. */
export type Tasks = Partial<Record<Owner, number>>;

const byOwner = <T>(value: (owner: Owner) => T) =>
  Object.fromEntries(OWNERS.map((owner) => [owner, value(owner)])) as Record<Owner, T>;

export function createInitialState(): GameState {
  return {
    energy: ZERO,
    totalEarned: ZERO,
    stock: ZERO,
    lost: ZERO,
    levels: byOwner((owner) => (owner === FACTORIES[0].id || owner === CORE.id ? 1 : 0)),
    progress: byOwner(() => 0),
    multipliers: byOwner(() => 0),
    speeds: Object.fromEntries(FACTORIES.map((factory) => [factory.id, 0])) as Record<FactoryId, number>,
    storage: 0,
    revenue: 0,
    sector: 0,
    antenna: false,
    agents: {},
    harvested: [],
    found: [],
    lots: [],
    starlight: ZERO,
    outposts: [],
    segments: 0,
    sap: ZERO,
    shoots: 0,
    training: {},
    talents: {},
    bloom: 0,
    // A doua fabrică e disponibilă de la început: are punctul roșu până o deschide jucătorul.
    unseen: [FACTORIES[1].id],
  };
}

export const isCore = (owner: Owner): owner is typeof CORE.id => owner === CORE.id;
export const findFactory = (id: FactoryId) => FACTORIES.find((factory) => factory.id === id)!;

const factoryIndex = (owner: Owner) => FACTORIES.findIndex((factory) => factory.id === owner);
/** Fabrica dinaintea unei fabrici; null pentru prima fabrică și pentru nucleu. */
export function previousFactory(owner: Owner): FactoryId | null {
  const index = factoryIndex(owner);
  return index > 0 ? FACTORIES[index - 1].id : null;
}
/** Unitatea de după o fabrică: fabrica următoare sau, după ultima, Antena; null pentru nucleu. */
export function nextUnit(owner: Owner): FactoryId | typeof ANTENNA | null {
  const index = factoryIndex(owner);
  if (index < 0) return null;
  return index < FACTORIES.length - 1 ? FACTORIES[index + 1].id : ANTENNA;
}

/** Adaugă o unitate la cele nedeschise (punctul roșu). */
const withUnseen = (s: GameState, unit: UnitId): GameState =>
  s.unseen.includes(unit) ? s : { ...s, unseen: [...s.unseen, unit] };

/**
 * O unitate se poate cumpăra: e deja deblocată sau e următoarea la rând. Fabricile se deblochează
 * în ordine, fiecare după cea dinaintea ei.
 */
export function isAvailable(s: GameState, owner: Owner): boolean {
  if (s.levels[owner] > 0) return true;
  const previous = previousFactory(owner);
  return previous === null || s.levels[previous] > 0;
}

/** Jucătorul a deschis unitatea: punctul roșu dispare. */
export function markSeen(s: GameState, unit: UnitId): GameState {
  return s.unseen.includes(unit) ? { ...s, unseen: s.unseen.filter((other) => other !== unit) } : s;
}
const product = (values: readonly number[], count: number) => values.slice(0, count).reduce((total, v) => total * v, 1);

/** Câte stele are o clădire la nivelul dat (0–5). */
export const starsAt = (level: number) => MILESTONES.filter((milestone) => level >= milestone.level).length;
/** Următoarea stea, sau null după ultima. */
export const nextMilestone = (level: number) => MILESTONES.find((milestone) => level < milestone.level) ?? null;
/** Nivelul ultimei stele atinse (0 înainte de prima). */
export const lastMilestoneLevel = (level: number) => (starsAt(level) === 0 ? 0 : MILESTONES[starsAt(level) - 1].level);
const starOutput = (level: number) => MILESTONES.slice(0, starsAt(level)).reduce((total, m) => total * m.output, 1);
const starSpeed = (level: number) => MILESTONES.slice(0, starsAt(level)).reduce((total, m) => total * m.speed, 1);

export const sectorBoost = (s: GameState) => SECTOR_BOOST ** s.sector;
export const multiplierOf = (s: GameState, owner: Owner) => product(MULTIPLIERS, s.multipliers[owner]);
/** De câte ori e mai rapid ciclul: perkurile de viteză (doar la fabrici) și stelele. */
export const speedOf = (s: GameState, owner: Owner) =>
  starSpeed(s.levels[owner]) * (isCore(owner) ? 1 : product(SPEEDS, s.speeds[owner]));
export const revenueMultiplier = (s: GameState) => product(REVENUES, s.revenue);
export const storageMultiplier = (s: GameState) => product(STORAGES, s.storage) * mapBonus(s).storage;

/** Secunde pe ciclu; la nucleu, intervalul la care eliberează un lot din depozit. */
export function taskTime(s: GameState, owner: Owner): number {
  return (isCore(owner) ? CORE.interval : findFactory(owner).cycle) / speedOf(s, owner);
}

/** Producția pe ciclu; la nucleu, cât eliberează din depozit pe interval. */
export function perTask(s: GameState, owner: Owner): Decimal {
  const level = s.levels[owner];
  if (level === 0) return ZERO;
  const boost = starOutput(level) * multiplierOf(s, owner) * sectorBoost(s) * genesisBoost(s) * treeBoost(s) * mapBonus(s).output * cityBonus(s).output * PACE;
  if (isCore(owner)) return Decimal.pow(CORE.levelGrowth, level - 1).times(CORE.rate * CORE.interval * boost);
  const factory = findFactory(owner);
  return new Decimal((factory.unlockCost / factory.payback) * factory.cycle).times(level * boost);
}

export const perSecond = (s: GameState, owner: Owner) => perTask(s, owner).div(taskTime(s, owner));
export const production = (s: GameState) =>
  FACTORIES.reduce((total, factory) => total.plus(perSecond(s, factory.id)), ZERO);
export const throughput = (s: GameState) => perSecond(s, CORE.id);
export const storageCapacity = (s: GameState) => throughput(s).times(CORE.storageSeconds * storageMultiplier(s));
export const isStorageFull = (s: GameState) => s.stock.gte(storageCapacity(s).times(0.999));

/** Energie pe secundă cât jocul e deschis: nucleul eliberează cel mult cât scoate din depozit. */
export const income = (s: GameState) => Decimal.min(production(s), throughput(s)).times(revenueMultiplier(s));

/** Rotunjește un preț în sus, fără ca erorile mici de calcul să-l urce cu încă o unitate. */
function ceilPrice(value: Decimal): Decimal {
  return value.lt(1e15) ? new Decimal(Math.ceil(value.toNumber() * (1 - 1e-12))) : value.ceil();
}

/** Prețul pentru a trece de la `level` la `level + 1`. Nucleul pornește de la nivelul 1. */
export function levelCost(owner: Owner, level: number): Decimal {
  if (isCore(owner)) return ceilPrice(Decimal.pow(CORE.growth, level - 1).times(CORE.cost));
  return ceilPrice(Decimal.pow(LEVEL_GROWTH, level).times(findFactory(owner).unlockCost));
}

export function costFor(owner: Owner, level: number, count: number): Decimal {
  let total = ZERO;
  for (let i = 0; i < count; i++) total = total.plus(levelCost(owner, level + i));
  return total;
}

/** Câte niveluri se pot cumpăra cu `money` și cât costă. */
export function maxAffordable(owner: Owner, level: number, money: Decimal) {
  let count = 0;
  let cost = ZERO;
  while (level + count < MAX_LEVEL) {
    const next = cost.plus(levelCost(owner, level + count));
    if (next.gt(money)) break;
    cost = next;
    count++;
  }
  return { count, cost };
}

/** Prețul următoarei cumpărări a unei unități (deblocarea sau nivelul următor); null dacă nu se poate cumpăra nimic. */
export function nextCost(s: GameState, owner: Owner): Decimal | null {
  const level = s.levels[owner];
  if (level >= MAX_LEVEL || !isAvailable(s, owner)) return null;
  return levelCost(owner, level);
}

/** Balanța ajunge pentru următoarea cumpărare: placa și butonul unității strălucesc. */
export function canAfford(s: GameState, owner: Owner): boolean {
  const cost = nextCost(s, owner);
  return cost !== null && s.energy.gte(cost);
}

/**
 * Întoarce aceeași stare dacă nivelul e maxim, fabrica nu e încă la rând sau nu e destulă energie.
 * Deblocarea unei fabrici o face disponibilă pe următoarea, care primește punctul roșu.
 */
export function buyLevels(s: GameState, owner: Owner, count = 1): GameState {
  const level = s.levels[owner];
  const n = Math.min(count, MAX_LEVEL - level);
  if (n <= 0 || !isAvailable(s, owner)) return s;
  const cost = costFor(owner, level, n);
  if (s.energy.lt(cost)) return s;
  const after = { ...s, energy: s.energy.minus(cost), levels: { ...s.levels, [owner]: level + n } };
  const next = level === 0 ? nextUnit(owner) : null;
  if (next === null) return after;
  if (next === ANTENNA) return isAntennaAvailable(after) ? withUnseen(after, ANTENNA) : after;
  return after.levels[next] === 0 ? withUnseen(after, next) : after;
}

export type PerkTarget =
  | { kind: 'multiplier'; owner: Owner }
  | { kind: 'speed'; owner: FactoryId }
  | { kind: 'storage' }
  | { kind: 'revenue' };

export interface PerkOffer {
  value: number;
  cost: Decimal;
  tier: number;
  tiers: number;
}

const perkCost = (owner: Owner, referenceLevel: number) => levelCost(owner, referenceLevel).times(PERK_FACTOR);

function ladder(s: GameState, target: PerkTarget) {
  switch (target.kind) {
    case 'multiplier':
      return {
        values: MULTIPLIERS,
        bought: s.multipliers[target.owner],
        cost: (tier: number) => perkCost(target.owner, MULTIPLIER_LEVELS[tier]),
      };
    case 'speed':
      return {
        values: SPEEDS,
        bought: s.speeds[target.owner],
        cost: (tier: number) => perkCost(target.owner, SPEED_LEVELS[tier]),
      };
    case 'storage':
      return { values: STORAGES, bought: s.storage, cost: (tier: number) => perkCost(CORE.id, STORAGE_LEVELS[tier]) };
    case 'revenue':
      return { values: REVENUES, bought: s.revenue, cost: (tier: number) => new Decimal(REVENUE_COSTS[tier]) };
  }
}

/** Următorul perk dintr-o scară, sau null dacă s-au cumpărat toate. */
export function perkOffer(s: GameState, target: PerkTarget): PerkOffer | null {
  const { values, bought, cost } = ladder(s, target);
  if (bought >= values.length) return null;
  return { value: values[bought], cost: cost(bought), tier: bought, tiers: values.length };
}

/** Efectul tuturor perkurilor cumpărate dintr-o scară, de exemplu ×6 după ×2 și ×3. */
export function perkTotal(s: GameState, target: PerkTarget): number {
  const { values, bought } = ladder(s, target);
  return product(values, bought);
}

/** Perkurile unei fabrici se pot cumpăra doar după ce e deblocată. */
export const isPerkLocked = (s: GameState, target: PerkTarget) =>
  (target.kind === 'multiplier' || target.kind === 'speed') && s.levels[target.owner] === 0;

export function canBuyPerk(s: GameState, target: PerkTarget): boolean {
  const offer = perkOffer(s, target);
  return offer !== null && !isPerkLocked(s, target) && s.energy.gte(offer.cost);
}

/** Întoarce aceeași stare dacă perkul nu se poate cumpăra. */
export function buyPerk(s: GameState, target: PerkTarget): GameState {
  const offer = perkOffer(s, target);
  if (!offer || !canBuyPerk(s, target)) return s;
  const energy = s.energy.minus(offer.cost);
  const bought = offer.tier + 1;
  switch (target.kind) {
    case 'multiplier':
      return { ...s, energy, multipliers: { ...s.multipliers, [target.owner]: bought } };
    case 'speed':
      return { ...s, energy, speeds: { ...s.speeds, [target.owner]: bought } };
    case 'storage':
      return { ...s, energy, storage: bought };
    case 'revenue':
      return { ...s, energy, revenue: bought };
  }
}

const levelOf = (index: number) => LEVELS[Math.min(index, LEVELS.length - 1)];
const checkpoint = (index: number) => new Decimal(levelOf(index).checkpoint);

/** Pragul sectorului curent: toată energia strânsă de la începutul jocului. */
export const sectorGoal = (s: GameState) => checkpoint(s.sector);
export const hasNextSector = (s: GameState) => s.sector < LEVELS.length - 1;

// ---------- Antena și meteoriții: finalul fiecărui sector ----------

export const antennaCost = (s: GameState) => new Decimal(levelOf(s.sector).antennaCost);
/** Antena se poate construi după ultima fabrică, o dată pe sector. */
export const isAntennaAvailable = (s: GameState) => !s.antenna && FACTORIES.every((factory) => s.levels[factory.id] > 0);
export const canBuildAntenna = (s: GameState) => isAntennaAvailable(s) && s.energy.gte(antennaCost(s));

/** Întoarce aceeași stare dacă Antena nu se poate construi acum. */
export function buildAntenna(s: GameState): GameState {
  if (!canBuildAntenna(s)) return s;
  return { ...s, energy: s.energy.minus(antennaCost(s)), antenna: true };
}

/** Câți meteoriți are sectorul curent. */
export const meteoriteCount = (s: GameState) => levelOf(s.sector).meteorites.count;

/** Prețul următorului meteorit (fiecare costă mai mult decât cel dinainte, iar Star Map îi ieftinește); null dacă nu se poate culege niciunul. */
export function meteoriteCost(s: GameState): Decimal | null {
  const { count, firstCost, growth } = levelOf(s.sector).meteorites;
  if (!s.antenna || s.harvested.length >= count) return null;
  return ceilPrice(Decimal.pow(growth, s.harvested.length).times(firstCost * mapBonus(s).meteorites));
}

export const canHarvest = (s: GameState) => {
  const cost = meteoriteCost(s);
  return cost !== null && s.energy.gte(cost);
};

/** Cât Starlight aduce un meteorit cules acum; 0 în afara sezonului cu Genesis Engine. */
export const meteoriteStarlight = (s: GameState) => starlightRate(s) * METEORITE_STARLIGHT_SECONDS;
/** Câtă sevă aduce un meteorit cules acum; 0 în afara planetelor vii. */
export const meteoriteSap = (s: GameState) => sapRate(s) * METEORITE_SAP_SECONDS;

/** Culege meteoritul de pe locul `index`. Întoarce aceeași stare dacă nu se poate. */
export function harvest(s: GameState, index: number): GameState {
  const cost = meteoriteCost(s);
  if (cost === null || s.energy.lt(cost)) return s;
  if (!Number.isInteger(index) || index < 0 || index >= meteoriteCount(s) || s.harvested.includes(index)) return s;
  return { ...s, energy: s.energy.minus(cost), harvested: [...s.harvested, index], starlight: s.starlight.plus(meteoriteStarlight(s)), sap: s.sap.plus(meteoriteSap(s)) };
}

/**
 * Descoperă un loc de pe Star Map. O rezervă aduce pe loc producția din CACHE_SECONDS: energie și, în sezonul lor,
 * Starlight sau sevă. Întoarce aceeași stare dacă nu se poate.
 */
export function discover(s: GameState, id: number): GameState {
  const cost = canDiscover(s, id) ? placeCost(s, zoneOf(id)) : null;
  if (cost === null) return s;
  const after = { ...s, energy: s.energy.minus(cost), found: [...s.found, id] };
  if (placeOf(id).reward !== 'cache') return after;
  const energy = income(after).times(CACHE_SECONDS);
  return {
    ...after,
    energy: after.energy.plus(energy),
    totalEarned: after.totalEarned.plus(energy),
    starlight: after.starlight.plus(starlightRate(after) * CACHE_SECONDS),
    sap: after.sap.plus(sapRate(after) * CACHE_SECONDS),
  };
}

/** Aprinde o bucată dintr-un oraș. Întoarce aceeași stare dacă nu se poate. */
export function lightLot(s: GameState, id: number): GameState {
  const cost = canLight(s, id) ? lotCost(s, cityOf(id)) : null;
  return cost === null ? s : { ...s, energy: s.energy.minus(cost), lots: [...s.lots, id] };
}

/** Antena e construită și toți meteoriții sunt culeși. */
export const isHarvestDone = (s: GameState) => s.antenna && s.harvested.length >= meteoriteCount(s);
/** Tot ce cere sectorul e gata: meteoriții și inelul lui din Genesis Engine sau partea lui din Copacul-lume. */
export const isSectorComplete = (s: GameState) => isHarvestDone(s) && isRingDone(s) && isPartDone(s);
/** Portalul spre sectorul următor e deschis. După ultimul sector nu mai apare. */
export const isPortalOpen = (s: GameState) => isSectorComplete(s) && hasNextSector(s);

export type SectorStage = 'build' | 'meteorites' | 'ring' | 'tree' | 'portal' | 'done';

/**
 * Etapa sectorului: fabricile și Antena, meteoriții, inelul (în sezonul cu Genesis Engine) sau partea copacului (pe
 * planetele vii), portalul deschis sau, după ultimul sector, gata. Inelul și copacul cresc de la început; sunt etape
 * doar dacă au rămas ultimele.
 */
export function sectorStage(s: GameState): SectorStage {
  if (!s.antenna) return 'build';
  if (s.harvested.length < meteoriteCount(s)) return 'meteorites';
  if (!isRingDone(s)) return 'ring';
  if (!isPartDone(s)) return 'tree';
  return hasNextSector(s) ? 'portal' : 'done';
}

/**
 * Cât din drumul spre prag s-a făcut, între 0 și 1, în ordine de mărime: energia crește exponențial,
 * așa că bara înaintează uniform în timp, nu doar în ultimele minute.
 */
export function sectorProgress(s: GameState): number {
  const from = s.sector === 0 ? 0 : checkpoint(s.sector - 1).log10();
  const to = sectorGoal(s).log10();
  const now = Decimal.max(s.totalEarned, 1).log10();
  return Math.min(Math.max((now - from) / (to - from), 0), 1);
}

/**
 * Trecerea prin portal în sectorul următor: clădirile rămân cum sunt, iar producția lor se dublează.
 * Antena și meteoriții o iau de la capăt; Antena e disponibilă imediat, deci primește punctul roșu.
 */
export function travel(s: GameState): GameState {
  if (!isPortalOpen(s)) return s;
  return withUnseen({ ...s, sector: s.sector + 1, antenna: false, harvested: [] }, ANTENNA);
}

function earn(s: GameState, released: Decimal): { state: GameState; earned: Decimal } {
  const earned = released.times(revenueMultiplier(s));
  return { state: { ...s, energy: s.energy.plus(earned), totalEarned: s.totalEarned.plus(earned) }, earned };
}

/**
 * Avansează jocul cu `seconds` secunde, cât e deschis. Fabricile trimit producția în depozitul nucleului,
 * iar nucleul eliberează la fiecare interval un lot ca Stellar Energy. Valorile invalide sunt ignorate.
 * Pentru pași mari, se cheamă de mai multe ori cu pași mici (vezi session.ts).
 */
export function step(s: GameState, seconds: number): { state: GameState; tasks: Tasks; earned: Decimal } {
  if (!Number.isFinite(seconds) || seconds <= 0) return { state: s, tasks: {}, earned: ZERO };
  const progress = { ...s.progress };
  const tasks: Tasks = {};
  const capacity = storageCapacity(s);
  let stock = s.stock;
  let lost = s.lost;

  for (const factory of FACTORIES) {
    if (s.levels[factory.id] === 0) continue;
    progress[factory.id] += seconds / taskTime(s, factory.id);
    const done = Math.floor(progress[factory.id]);
    if (done === 0) continue;
    progress[factory.id] -= done;
    const made = perTask(s, factory.id).times(done);
    const kept = Decimal.min(made, Decimal.max(capacity.minus(stock), 0));
    stock = stock.plus(kept);
    lost = lost.plus(made.minus(kept));
    tasks[factory.id] = done;
  }

  progress[CORE.id] += seconds / taskTime(s, CORE.id);
  const shipments = Math.floor(progress[CORE.id]);
  progress[CORE.id] -= shipments;
  const shipped = shipments > 0 ? Decimal.min(stock, perTask(s, CORE.id).times(shipments)) : ZERO;
  if (shipped.gt(0)) tasks[CORE.id] = shipments;

  const { state, earned } = earn({ ...s, progress, stock: stock.minus(shipped), lost }, shipped);
  const gathered = gatherSap(gatherStarlight(state, seconds), seconds);
  return { state: growBloom(gathered, seconds, () => income(gathered)), tasks, earned };
}

/**
 * Cât jucătorul e plecat, nucleul doar strânge în depozit, până se umple. Restul se pierde.
 * Avanposturile trimit Starlight, iar agenții strâng sevă, cât timp ar încăpea în depozit producția nucleului.
 * Floarea de aur se deschide și îl așteaptă pe jucător.
 */
export function away(s: GameState, seconds: number) {
  if (!Number.isFinite(seconds) || seconds <= 0) return { state: s, gathered: ZERO, lost: ZERO, starlight: ZERO, sap: ZERO };
  const room = Decimal.max(storageCapacity(s).minus(s.stock), 0);
  const made = production(s).times(seconds);
  const gathered = Decimal.min(made, room);
  const lost = made.minus(gathered);
  const stored = { ...s, stock: s.stock.plus(gathered), lost: s.lost.plus(lost) };
  const worked = Math.min(seconds, CORE.storageSeconds * storageMultiplier(s));
  const next = gatherSap(gatherStarlight(stored, worked), worked);
  const state = isTreeOpen(s) ? { ...next, bloom: Math.max(next.bloom, Math.min(next.bloom + seconds, BLOOM_SECONDS)) } : next;
  return { state, gathered, lost, starlight: next.starlight.minus(s.starlight).plus(0), sap: next.sap.minus(s.sap).plus(0) };
}

/**
 * La revenire, nucleul eliberează pe loc din ce a strâns cât ar fi putut elibera în acel timp.
 * Restul rămâne în depozit, așa că plecările scurte nu ocolesc limita nucleului.
 */
export function sellGathered(s: GameState, gathered: Decimal, seconds: number) {
  const sold = Decimal.min(Decimal.min(gathered, s.stock), throughput(s).times(Math.max(seconds, 0)));
  const { state, earned } = earn({ ...s, stock: s.stock.minus(sold) }, sold);
  return { state, sold, earned };
}
