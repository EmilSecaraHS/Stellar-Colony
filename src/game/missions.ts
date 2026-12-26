// Progresul misiunilor și al upgrade-urilor din capitole. Totul se calculează din starea jocului,
// deci nu se salvează nimic în plus: o misiune făcută rămâne făcută, fiindcă nivelurile și totalurile doar cresc.
import { LOTS_PER_CITY, MULTIPLIERS, PLACES_PER_ZONE, REVENUES, SEGMENTS_PER_RING, SHOOTS_PER_PART, SPEEDS, STORAGES } from '../data/balance';
import { CHAPTERS, LEVELS, type Chapter, type ChapterUpgrade, type Mission } from '../data/config';
import {
  antennaCost,
  income,
  isAntennaAvailable,
  isAvailable,
  isPerkLocked,
  isHarvestDone,
  levelCost,
  meteoriteCount,
  perkOffer,
  type GameState,
  type PerkTarget,
} from './engine';
import { isCityDone, isCityOpen, litIn } from './city';
import { ringsAt, ringSegments } from './genesis';
import { Decimal } from './numbers';
import { foundIn, isCharted, isZoneOpen } from './starMap';
import { partsAt, partShoots } from './worldTree';

/** Starea unei misiuni sau a unui upgrade: blocat, în curs sau finalizat. */
export type Status = 'locked' | 'active' | 'done';

export interface Progress {
  status: Status;
  /** Cât s-a făcut, între 0 și 1. */
  fill: number;
}

export type ChapterState = 'past' | 'current' | 'future';

const DONE: Progress = { status: 'done', fill: 1 };
const LOCKED: Progress = { status: 'locked', fill: 0 };
const active = (fill: number): Progress => ({ status: 'active', fill: Math.min(Math.max(fill, 0), 1) });
const fraction = (value: Decimal, goal: Decimal) => value.div(goal).toNumber();
/** Pentru sume care cresc exponențial, bara înaintează în ordine de mărime. */
const magnitude = (value: Decimal, goal: number) => Decimal.max(value, 1).log10() / Math.log10(goal);

/** Capitolul în care e colonia acum (ultimul, după toate sectoarele din listă). */
export function chapterOf(sector: number): number {
  const index = CHAPTERS.findIndex((chapter) => chapter.sectors.includes(sector));
  return index >= 0 ? index : CHAPTERS.length - 1;
}

export function chapterState(s: GameState, index: number): ChapterState {
  const current = chapterOf(s.sector);
  return index < current ? 'past' : index === current ? 'current' : 'future';
}

/** Sectorul de care țin misiunile Antenei și ale meteoriților dintr-un capitol: primul sector al capitolului. */
export const chapterSector = (chapter: Chapter) => chapter.sectors[0];

/** Câți meteoriți are de cules sectorul unui capitol. */
export const chapterMeteorites = (chapter: Chapter) => LEVELS[Math.min(chapterSector(chapter), LEVELS.length - 1)].meteorites.count;

/** Nivelul celui mai antrenat agent. */
export const topTraining = (s: GameState) => Math.max(1, ...Object.values(s.training));

export function missionProgress(s: GameState, mission: Mission, chapter: Chapter): Progress {
  const sector = chapterSector(chapter);
  switch (mission.kind) {
    case 'unlock':
      if (s.levels[mission.unit] > 0) return DONE;
      return isAvailable(s, mission.unit) ? active(fraction(s.energy, levelCost(mission.unit, 0))) : LOCKED;
    case 'level': {
      const level = s.levels[mission.unit];
      if (level >= mission.level) return DONE;
      return level === 0 ? LOCKED : active(level / mission.level);
    }
    case 'earn':
      return s.totalEarned.gte(mission.amount) ? DONE : active(magnitude(s.totalEarned, mission.amount));
    case 'income': {
      const rate = income(s);
      return rate.gte(mission.amount) ? DONE : active(magnitude(rate, mission.amount));
    }
    case 'antenna':
      if (s.sector > sector || (s.sector === sector && s.antenna)) return DONE;
      return s.sector === sector && isAntennaAvailable(s) ? active(fraction(s.energy, antennaCost(s))) : LOCKED;
    case 'meteorites':
      if (s.sector > sector || (s.sector === sector && isHarvestDone(s))) return DONE;
      return s.sector === sector && s.antenna ? active(s.harvested.length / meteoriteCount(s)) : LOCKED;
    case 'chart':
      if (isCharted(s, sector)) return DONE;
      return isZoneOpen(s, sector) ? active(foundIn(s, sector) / PLACES_PER_ZONE) : LOCKED;
    case 'city':
      if (isCityDone(s, sector)) return DONE;
      return isCityOpen(s, sector) ? active(litIn(s, sector) / LOTS_PER_CITY) : LOCKED;
    case 'ring':
      if (s.segments >= ringsAt(sector) * SEGMENTS_PER_RING) return DONE;
      return s.sector === sector ? active(ringSegments(s) / SEGMENTS_PER_RING) : LOCKED;
    case 'outpost': {
      // Orice avanpost ajuns la nivelul cerut: cel mai înalt spune cât mai e.
      const top = Math.max(1, ...s.outposts);
      return top >= mission.level ? DONE : s.sector >= sector ? active(top / mission.level) : LOCKED;
    }
    case 'part':
      if (s.shoots >= partsAt(sector) * SHOOTS_PER_PART) return DONE;
      return s.sector === sector ? active(partShoots(s) / SHOOTS_PER_PART) : LOCKED;
    case 'train': {
      const top = topTraining(s);
      return top >= mission.level ? DONE : s.sector >= sector ? active(top / mission.level) : LOCKED;
    }
  }
}

/** Scara de perkuri a unui upgrade din capitol. */
export function perkTargetOf(upgrade: ChapterUpgrade): PerkTarget {
  switch (upgrade.kind) {
    case 'multiplier':
      return { kind: 'multiplier', owner: upgrade.owner };
    case 'speed':
      return { kind: 'speed', owner: upgrade.owner };
    default:
      return { kind: upgrade.kind };
  }
}

/** Efectul treptei: ×2, ×3, ×100… */
export function upgradeValue(upgrade: ChapterUpgrade): number {
  const values = { multiplier: MULTIPLIERS, speed: SPEEDS, storage: STORAGES, revenue: REVENUES }[upgrade.kind];
  return values[upgrade.tier - 1];
}

/** Un upgrade e în curs când e următoarea treaptă din scara lui și clădirea e deblocată. */
export function upgradeProgress(s: GameState, upgrade: ChapterUpgrade): Progress {
  const target = perkTargetOf(upgrade);
  const offer = perkOffer(s, target);
  if (!offer || offer.tier >= upgrade.tier) return DONE;
  if (offer.tier !== upgrade.tier - 1 || isPerkLocked(s, target)) return LOCKED;
  return active(fraction(s.energy, offer.cost));
}

/** Câte misiuni și upgrade-uri dintr-un capitol sunt finalizate, din câte. */
export function chapterCount(s: GameState, index: number) {
  const chapter = CHAPTERS[index];
  const statuses = [
    ...chapter.missions.map((mission) => missionProgress(s, mission, chapter).status),
    ...chapter.upgrades.map((upgrade) => upgradeProgress(s, upgrade).status),
  ];
  return { done: statuses.filter((status) => status === 'done').length, total: statuses.length };
}
