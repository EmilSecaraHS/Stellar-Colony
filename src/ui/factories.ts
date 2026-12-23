// Cum se numesc unitățile în fiecare sector și ce lumină are fiecare. Ilustrațiile lor sunt în art.tsx.
import { CORE, FACTORIES } from '../data/balance';
import { NAME_SET, NAME_SETS, SECTOR_FACTORIES, type NamedBuilding } from '../data/config';
import { ANTENNA, type UnitId } from '../game/engine';

const { core, antenna } = NAME_SETS[NAME_SET];

/** Pe sectoare: fabricile sunt altele în fiecare, iar nucleul și Antena își păstrează numele. */
const UNIT_NAMES = SECTOR_FACTORIES.map(
  (factories) =>
    Object.fromEntries([...FACTORIES.map((factory, i) => [factory.id, factories[i]]), [CORE.id, core], [ANTENNA, antenna]]) as Record<UnitId, NamedBuilding>,
);

/** Numele unității în sectorul dat (de la 0). */
export const nameOf = (unit: UnitId, sector: number) => UNIT_NAMES[sector % UNIT_NAMES.length][unit].name;
export const loreOf = (unit: UnitId, sector: number) => UNIT_NAMES[sector % UNIT_NAMES.length][unit].lore;

/** Lumina caracteristică a fiecărei unități: parcela, bara de ciclu și valorile de pe conducte o folosesc. */
export const LIGHT: Record<UnitId, string> = {
  f1: '#ff7a3d',
  f2: '#ffc53d',
  f3: '#2fe0ff',
  f4: '#ff5cc0',
  f5: '#a984ff',
  f6: '#33f29a',
  f7: '#ffe08a',
  f8: '#8fbaff',
  core: '#ffb547',
  antenna: '#dfe9ff',
};

/** Lumina meteoriților (vinele încinse) și a portalului. */
export const METEORITE_LIGHT = '#ff9a3c';
export const PORTAL_LIGHT = '#8f7bff';
