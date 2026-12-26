import { BLOOM_SECONDS, BLOOM_WAIT_SECONDS, CORE, FACTORIES, MAX_LEVEL, MULTIPLIERS, OUTPOST_MAX_LEVEL, REVENUES, SPEEDS, STORAGES, TRAIN_MAX_LEVEL, type Owner } from '../data/balance';
import { LEVELS, type Talent } from '../data/config';
import {
  ANTENNA,
  createInitialState,
  isAntennaAvailable,
  isAvailable,
  meteoriteCount,
  OWNERS,
  UNITS,
  type GameState,
  type UnitId,
} from './engine';
import { LOT_COUNT } from './city';
import { SEGMENTS } from './genesis';
import { Decimal } from './numbers';
import { PLACE_COUNT } from './starMap';
import { SHOOTS, TALENTS } from './worldTree';

/**
 * Versiunea 4: colonia, cu unitățile încă nedeschise (punctul roșu), Antena și meteoriții. O salvare din versiunea 3
 * se citește mai departe, cu valorile noi completate; la fel una fără Genesis Engine, fără Copacul-lume, fără Star Map sau fără orașe. Versiunile 1 și 2 erau pădurea.
 */
export const SAVE_VERSION = 4;
/** Cea mai veche versiune care se mai poate citi. */
const OLDEST_READABLE = 3;

/** O salvare dintr-o versiune mai veche a jocului, care nu se mai potrivește cu regulile de acum. */
export class OutdatedSaveError extends Error {}

export interface SaveData {
  state: GameState;
  /** Momentul (ms) până la care e calculată starea. */
  savedAt: number;
}

export function serializeSave({ state, savedAt }: SaveData): string {
  return JSON.stringify({
    version: SAVE_VERSION,
    savedAt,
    state: {
      energy: state.energy.toString(),
      totalEarned: state.totalEarned.toString(),
      stock: state.stock.toString(),
      lost: state.lost.toString(),
      levels: state.levels,
      progress: state.progress,
      multipliers: state.multipliers,
      speeds: state.speeds,
      storage: state.storage,
      revenue: state.revenue,
      sector: state.sector,
      antenna: state.antenna,
      agents: state.agents,
      harvested: state.harvested,
      found: state.found,
      lots: state.lots,
      starlight: state.starlight.toString(),
      outposts: state.outposts,
      segments: state.segments,
      sap: state.sap.toString(),
      shoots: state.shoots,
      training: state.training,
      talents: state.talents,
      bloom: state.bloom,
      unseen: state.unseen,
    },
  });
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

function parseAmount(value: unknown): Decimal {
  if (typeof value !== 'string' || !/^\d+(\.\d+)?(e[+-]?\d+)?$/i.test(value)) throw new Error('sumă invalidă');
  return new Decimal(value);
}

function parseCount(value: unknown, min: number, max: number): number {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < min || value > max) {
    throw new Error('număr invalid');
  }
  return value;
}

function parseProgress(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value >= 1) {
    throw new Error('progres invalid');
  }
  return value;
}

/** Citește un tabel pe clădiri. O cheie lipsă (de exemplu o fabrică nouă) primește valoarea de pornire. */
function parseTable<K extends string>(
  value: unknown,
  keys: readonly K[],
  defaults: Record<K, number>,
  parse: (item: unknown, key: K) => number,
): Record<K, number> {
  if (!isObject(value)) throw new Error('tabel invalid');
  return Object.fromEntries(keys.map((key) => [key, key in value ? parse(value[key], key) : defaults[key]])) as Record<
    K,
    number
  >;
}

/** Unitățile nedeschise; o salvare fără ele primește unitățile disponibile, dar încă blocate. */
function parseUnseen(value: unknown, state: GameState): UnitId[] {
  if (value === undefined) {
    const fresh: UnitId[] = OWNERS.filter((owner) => state.levels[owner] === 0 && isAvailable(state, owner));
    return isAntennaAvailable(state) ? [...fresh, ANTENNA] : fresh;
  }
  if (!Array.isArray(value) || !value.every((item) => (UNITS as readonly unknown[]).includes(item))) {
    throw new Error('listă invalidă');
  }
  return [...new Set(value as UnitId[])];
}

/** Agenții angajați; o salvare de dinaintea lor nu are niciunul. Doar o clădire deblocată poate avea agent. */
function parseAgents(value: unknown, state: GameState): GameState['agents'] {
  if (value === undefined) return {};
  if (!isObject(value)) throw new Error('agenți invalizi');
  const agents: GameState['agents'] = {};
  for (const [key, working] of Object.entries(value)) {
    const owner = OWNERS.find((item) => item === key);
    if (!owner || typeof working !== 'boolean' || state.levels[owner] === 0) throw new Error('agent invalid');
    agents[owner] = working;
  }
  return agents;
}

/** Un tabel pe agenți (antrenamentul sau talentele); o salvare de dinaintea lui nu are nimic în el. */
function parseCrew<T>(value: unknown, parse: (item: unknown) => T): Partial<Record<Owner, T>> {
  if (value === undefined) return {};
  if (!isObject(value)) throw new Error('tabel invalid');
  const table: Partial<Record<Owner, T>> = {};
  for (const [key, item] of Object.entries(value)) {
    const owner = OWNERS.find((other) => other === key);
    if (!owner) throw new Error('agent invalid');
    table[owner] = parse(item);
  }
  return table;
}

function parseTalent(value: unknown): Talent {
  const talent = TALENTS.find((item) => item === value);
  if (!talent) throw new Error('talent invalid');
  return talent;
}

function parseBloom(value: unknown): number {
  if (typeof value !== 'number' || !(value >= 0 && value <= BLOOM_SECONDS + BLOOM_WAIT_SECONDS)) throw new Error('floare invalidă');
  return value;
}

/** Meteoriții culeși: locuri diferite, între 0 și numărul meteoriților sectorului. */
function parseHarvested(value: unknown, state: GameState): number[] {
  if (value === undefined) return [];
  const count = meteoriteCount(state);
  if (!Array.isArray(value)) throw new Error('listă invalidă');
  const list = value.map((item) => parseCount(item, 0, count - 1));
  if (new Set(list).size !== list.length || (!state.antenna && list.length > 0)) throw new Error('meteoriți invalizi');
  return list;
}

/** Locurile descoperite pe Star Map: diferite, din toată harta; o salvare de dinaintea ei nu are niciunul. */
function parseFound(value: unknown): number[] {
  if (value === undefined) return [];
  if (!Array.isArray(value)) throw new Error('listă invalidă');
  const list = value.map((item) => parseCount(item, 0, PLACE_COUNT - 1));
  if (new Set(list).size !== list.length) throw new Error('locuri invalide');
  return list;
}

/** Bucățile aprinse din orașe: diferite, din toate orașele; o salvare de dinaintea lor nu are niciuna. */
function parseLots(value: unknown): number[] {
  if (value === undefined) return [];
  if (!Array.isArray(value)) throw new Error('listă invalidă');
  const list = value.map((item) => parseCount(item, 0, LOT_COUNT - 1));
  if (new Set(list).size !== list.length) throw new Error('cartiere invalide');
  return list;
}

/** Nivelurile avanposturilor, câte unul pe lume; o salvare de dinaintea lor nu are niciunul. */
function parseOutposts(value: unknown): number[] {
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.length > LEVELS.length) throw new Error('avanposturi invalide');
  return value.map((item) => parseCount(item, 1, OUTPOST_MAX_LEVEL));
}

/**
 * Aruncă OutdatedSaveError pentru o salvare dintr-o versiune mai veche a jocului
 * și o altă eroare dacă salvarea e coruptă sau dintr-o versiune necunoscută.
 */
export function parseSave(raw: string): SaveData {
  const data: unknown = JSON.parse(raw);
  if (!isObject(data) || typeof data.version !== 'number') throw new Error('salvare invalidă');
  if (data.version < OLDEST_READABLE) throw new OutdatedSaveError(`salvare din versiunea ${data.version}`);
  if (data.version > SAVE_VERSION) throw new Error('versiune necunoscută');
  const { savedAt, state } = data;
  if (typeof savedAt !== 'number' || !Number.isFinite(savedAt)) throw new Error('oră invalidă');
  if (!isObject(state)) throw new Error('stare invalidă');

  const initial = createInitialState();
  const factoryIds = FACTORIES.map((factory) => factory.id);
  const parsed: GameState = {
    ...initial,
    energy: parseAmount(state.energy),
    totalEarned: parseAmount(state.totalEarned),
    stock: parseAmount(state.stock),
    lost: parseAmount(state.lost),
    levels: parseTable(state.levels, OWNERS, initial.levels, (v, owner) => parseCount(v, owner === CORE.id ? 1 : 0, MAX_LEVEL)),
    progress: parseTable(state.progress, OWNERS, initial.progress, parseProgress),
    multipliers: parseTable(state.multipliers, OWNERS, initial.multipliers, (v) => parseCount(v, 0, MULTIPLIERS.length)),
    speeds: parseTable(state.speeds, factoryIds, initial.speeds, (v) => parseCount(v, 0, SPEEDS.length)),
    storage: parseCount(state.storage, 0, STORAGES.length),
    revenue: parseCount(state.revenue, 0, REVENUES.length),
    sector: 'sector' in state ? parseCount(state.sector, 0, LEVELS.length - 1) : 0,
    found: parseFound(state.found),
    lots: parseLots(state.lots),
    starlight: 'starlight' in state ? parseAmount(state.starlight) : initial.starlight,
    outposts: parseOutposts(state.outposts),
    segments: 'segments' in state ? parseCount(state.segments, 0, SEGMENTS) : 0,
    sap: 'sap' in state ? parseAmount(state.sap) : initial.sap,
    shoots: 'shoots' in state ? parseCount(state.shoots, 0, SHOOTS) : 0,
    training: parseCrew(state.training, (item) => parseCount(item, 1, TRAIN_MAX_LEVEL)),
    talents: parseCrew(state.talents, parseTalent),
    bloom: 'bloom' in state ? parseBloom(state.bloom) : 0,
  };
  if ('antenna' in state && typeof state.antenna !== 'boolean') throw new Error('antenă invalidă');
  parsed.antenna = state.antenna === true;
  parsed.agents = parseAgents(state.agents, parsed);
  parsed.harvested = parseHarvested(state.harvested, parsed);
  return { savedAt, state: { ...parsed, unseen: parseUnseen(state.unseen, parsed) } };
}
