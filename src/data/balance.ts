// Valorile de balans. Ritmul se verifică cu `npm run simulate`; numele și povestea fabricilor sunt în config.ts.
import { LEVEL1_TARGET_MINUTES } from './config';

export const MAX_LEVEL = 200;
/** Creșterea prețului de la un nivel la următorul, la toate fabricile. */
export const LEVEL_GROWTH = 1.15;

export interface Milestone {
  level: number;
  /** De câte ori crește producția pe ciclu. */
  output: number;
  /** De câte ori se scurtează ciclul. */
  speed: number;
}

/** Cele cinci stele ale fiecărei clădiri. Efectele se cumulează. */
export const MILESTONES: readonly Milestone[] = [
  { level: 25, output: 2, speed: 1 },
  { level: 50, output: 1, speed: 2 },
  { level: 100, output: 3, speed: 1 },
  { level: 150, output: 1, speed: 2 },
  { level: 200, output: 5, speed: 1 },
];

/** Fiecare sector nou dublează producția tuturor clădirilor, inclusiv a nucleului. */
export const SECTOR_BOOST = 2;

/**
 * Cât durează nivelul 1 cu valorile de mai jos și PACE = 1, după `npm run simulate`.
 * Dacă schimbi economia, rulează simularea și pune aici valoarea pe care o propune.
 */
export const CALIBRATED_LEVEL1_MINUTES = 27.1;
/** Toată producția se înmulțește cu PACE, ca nivelul 1 să dureze cât LEVEL1_TARGET_MINUTES din config.ts. */
export const PACE = CALIBRATED_LEVEL1_MINUTES / LEVEL1_TARGET_MINUTES;

/** Perkurile se cumulează, în ordine: primele trei perkuri de producție dau ×2 × ×3 × ×5 = ×30. */
export const MULTIPLIERS: readonly number[] = [2, 3, 5, 10, 100, 200];
export const SPEEDS: readonly number[] = [2, 2, 2];
/** Perkurile rețelei se aplică la toată energia eliberată de nucleu. */
export const REVENUES: readonly number[] = [2, 3];
/** Fiecare perk de depozit dublează cât încape în nucleu. */
export const STORAGES: readonly number[] = [2, 2, 2];

/** Un perk costă de atâtea ori prețul unui nivel de referință al fabricii sau al nucleului. */
export const PERK_FACTOR = 20;
export const MULTIPLIER_LEVELS: readonly number[] = [25, 50, 75, 100, 140, 175];
export const SPEED_LEVELS: readonly number[] = [40, 90, 140];
export const STORAGE_LEVELS: readonly number[] = [30, 80, 130];
export const REVENUE_COSTS: readonly number[] = [1e6, 1e16];

/** Fabricile, în ordinea deblocării. Numele, povestea și imaginile sunt în altă parte; aici e doar economia. */
export const FACTORIES = [
  {
    id: 'f1',
    /** Prețul de deblocare. Prima fabrică pornește deblocată, iar aici e prețul de bază al nivelurilor ei. */
    unlockCost: 10,
    /** În câte secunde își scoate fabrica prețul de deblocare, la nivelul 1. */
    payback: 4,
    /** Secunde pe ciclu de producție, fără perkuri și stele. */
    cycle: 1,
  },
  { id: 'f2', unlockCost: 300, payback: 4, cycle: 2 },
  { id: 'f3', unlockCost: 1.5e4, payback: 6, cycle: 3 },
  { id: 'f4', unlockCost: 1e6, payback: 8, cycle: 4 },
  { id: 'f5', unlockCost: 5e8, payback: 11, cycle: 6 },
  { id: 'f6', unlockCost: 3e11, payback: 14, cycle: 8 },
  { id: 'f7', unlockCost: 2e14, payback: 18, cycle: 11 },
  { id: 'f8', unlockCost: 1e19, payback: 23, cycle: 15 },
] as const;

export type FactoryId = (typeof FACTORIES)[number]['id'];
export type Owner = FactoryId | 'core';

/** Pâlnia: strânge producția tuturor fabricilor și o eliberează ca Stellar Energy, la interval. */
export const CORE = {
  id: 'core',
  /** Prețul nivelului 2; fiecare nivel următor costă de `growth` ori mai mult. Ieftin la început, ca nucleul să nu țină pe loc primele minute. */
  cost: 100,
  growth: 1.27,
  /** La câte secunde eliberează un lot din depozit, fără stele. */
  interval: 5,
  /** Unități pe secundă la nivelul 1; fiecare nivel le înmulțește cu `levelGrowth`. */
  rate: 120,
  levelGrowth: 1.245,
  /** Depozitul ține cât eliberează nucleul în atâtea secunde (o oră). */
  storageSeconds: 3600,
} as const;

// ---------- Genesis Engine (sezonul Heart of Creation) ----------

/** Fiecare inel are câte un segment pentru fiecare fabrică a coloniei. */
export const SEGMENTS_PER_RING = 8;
/** De câte ori crește toată producția la fiecare segment. */
export const SEGMENT_BOOST = 1.25;
/** Prețul primului segment, în Starlight, și de câte ori costă mai mult fiecare următor. */
export const SEGMENT_COST = 6000;
export const SEGMENT_GROWTH = 1.18;

/** Un avanpost la nivelul 1, pe prima lume: Starlight pe secundă. Lumile mai noi trimit mai mult și costă mai mult. */
export const OUTPOST_RATE = 1.8;
export const OUTPOST_WORLD_RATE = 1.5;
/** Prețul nivelului 2 pe prima lume, în Stellar Energy. */
export const OUTPOST_COST = 6.6e33;
export const OUTPOST_WORLD_COST = 2.2;
export const OUTPOST_GROWTH = 1.35;
/** La fiecare atâtea niveluri, producția avanpostului se dublează. */
export const OUTPOST_STAR = 10;
export const OUTPOST_MAX_LEVEL = 200;
/** În sezon, fiecare meteorit cules aduce și Starlight, cât trimit avanposturile în atâtea secunde. */
export const METEORITE_STARLIGHT_SECONDS = 30;

// ---------- Copacul-lume (sezonul Living Worlds) ----------

/** Fiecare parte a copacului are câte un lăstar pentru fiecare fabrică a coloniei. */
export const SHOOTS_PER_PART = 8;
/** De câte ori crește toată producția la fiecare lăstar. */
export const SHOOT_BOOST = 1.2;
/** Prețul primului lăstar, în sevă, și de câte ori costă mai mult fiecare următor. */
export const SHOOT_COST = 17000;
export const SHOOT_GROWTH = 1.135;

/** Sevă pe secundă de la un agent la nivelul 1. */
export const SAP_RATE = 1;
/** Prețul nivelului 2 al unui agent, în Stellar Energy. */
export const TRAIN_COST = 8e39;
export const TRAIN_GROWTH = 1.4;
/** La fiecare atâtea niveluri, un agent strânge de două ori mai multă sevă. */
export const TRAIN_STAR = 10;
export const TRAIN_MAX_LEVEL = 100;
/** Cât adaugă talentul unui agent la nivelul 1 și cu fiecare nivel. */
export const TALENT_BASE = 0.25;
export const TALENT_LEVEL = 0.01;
/** Norocul lucrează doar la floarea de aur, deci cântărește mai mult. */
export const LUCK_WEIGHT = 1.5;

/** La câte secunde se deschide floarea de aur și cât așteaptă atingerea jucătorului, înainte să o culeagă agenții. */
export const BLOOM_SECONDS = 150;
export const BLOOM_WAIT_SECONDS = 30;
/** Câte secunde de energie și de sevă aduce floarea culeasă de agenți, fără talente la noroc. */
export const BLOOM_REWARD_SECONDS = 15;
/** De câte ori mai mult aduce dacă o atinge jucătorul. */
export const BLOOM_TAP = 2;
/** În sezon, fiecare meteorit cules aduce și sevă, cât strâng agenții în atâtea secunde. */
export const METEORITE_SAP_SECONDS = 30;

// ---------- agenții ----------

/** Un agent costă de atâtea ori prețul nivelului de referință al clădirii lui (cam cât deblocarea fabricii următoare). */
export const AGENT_FACTOR = 10;
export const AGENT_LEVEL = 10;
/** La câte secunde ia un agent o decizie: cel mult un nivel cumpărat. */
export const AGENT_SECONDS = 0.5;
/** Agentul nu cumpără niveluri care se amortizează în mai mult de atâtea secunde: banii rămân pentru perkuri și deblocări. */
export const AGENT_PAYBACK = 60;
/** Un nivel care costă cel mult atâta din balanță e mărunțiș: agentul îl cumpără oricând. */
export const AGENT_POCKET = 0.01;
