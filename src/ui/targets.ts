// Ce se poate atinge pe hartă: o unitate, un meteorit sau portalul. Fiecare are un id scurt, ca text.
import { UNITS, type UnitId } from '../game/engine';

export type MeteoriteId = `meteorite-${number}`;
export type TargetId = UnitId | MeteoriteId | 'portal';

export const PORTAL_ID = 'portal';

export const meteoriteId = (index: number): MeteoriteId => `meteorite-${index}`;

/** Locul meteoritului pe hartă, sau null dacă ținta nu e un meteorit. */
export function meteoriteIndex(target: TargetId): number | null {
  if (!target.startsWith('meteorite-')) return null;
  const index = Number(target.slice('meteorite-'.length));
  return Number.isInteger(index) && index >= 0 ? index : null;
}

export const isUnit = (target: TargetId): target is UnitId => (UNITS as readonly string[]).includes(target);
