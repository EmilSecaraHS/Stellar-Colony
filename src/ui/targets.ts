// Ce se poate atinge pe hartă: o unitate, un meteorit, portalul, orașul sau o bucată a lui. Fiecare are un id scurt, ca text.
import { UNITS, type UnitId } from '../game/engine';

export type MeteoriteId = `meteorite-${number}`;
export type LotTarget = `lot-${number}`;
export type TargetId = UnitId | MeteoriteId | LotTarget | 'portal' | 'city';

export const PORTAL_ID = 'portal';
export const CITY_ID = 'city';

export const meteoriteId = (index: number): MeteoriteId => `meteorite-${index}`;

/** Locul meteoritului pe hartă, sau null dacă ținta nu e un meteorit. */
export function meteoriteIndex(target: TargetId): number | null {
  if (!target.startsWith('meteorite-')) return null;
  const index = Number(target.slice('meteorite-'.length));
  return Number.isInteger(index) && index >= 0 ? index : null;
}

/** O bucată din oraș, cu numărul ei din toate orașele (vezi src/game/city.ts). */
export const lotTarget = (id: number): LotTarget => `lot-${id}`;

/** Numărul bucății, sau null dacă ținta nu e o bucată din oraș. */
export function lotOfTarget(target: TargetId): number | null {
  if (!target.startsWith('lot-')) return null;
  const id = Number(target.slice('lot-'.length));
  return Number.isInteger(id) && id >= 0 ? id : null;
}

export const isUnit = (target: TargetId): target is UnitId => (UNITS as readonly string[]).includes(target);
