// Cum arată și cum se numesc unitățile: numele și povestea din setul ales în config.ts, imaginea și lumina fiecăreia.
import type { FC } from 'react';
import type { SvgProps } from 'react-native-svg';
import AntennaArt from '../assets/factories/antenna.svg';
import CoreArt from '../assets/factories/core.svg';
import F1Art from '../assets/factories/f1.svg';
import F2Art from '../assets/factories/f2.svg';
import F3Art from '../assets/factories/f3.svg';
import F4Art from '../assets/factories/f4.svg';
import F5Art from '../assets/factories/f5.svg';
import F6Art from '../assets/factories/f6.svg';
import F7Art from '../assets/factories/f7.svg';
import F8Art from '../assets/factories/f8.svg';
import MeteoriteArt from '../assets/factories/meteorite.svg';
import PortalArt from '../assets/factories/portal.svg';
import { CORE, FACTORIES } from '../data/balance';
import { NAME_SET, NAME_SETS, type NamedBuilding } from '../data/config';
import { ANTENNA, type UnitId } from '../game/engine';

const NAMES = NAME_SETS[NAME_SET];

const UNIT_NAMES = Object.fromEntries([
  ...FACTORIES.map((factory, i) => [factory.id, NAMES.factories[i]]),
  [CORE.id, NAMES.core],
  [ANTENNA, NAMES.antenna],
]) as Record<UnitId, NamedBuilding>;

/** Numele unic al unității, din setul de nume activ. */
export const nameOf = (unit: UnitId) => UNIT_NAMES[unit].name;
export const loreOf = (unit: UnitId) => UNIT_NAMES[unit].lore;

export type Art = FC<SvgProps>;

/** Ilustrația fiecărei unități (SVG din src/assets/factories): de la forja de piatră până la poarta singularității și Antenă. */
export const ART: Record<UnitId, Art> = {
  f1: F1Art,
  f2: F2Art,
  f3: F3Art,
  f4: F4Art,
  f5: F5Art,
  f6: F6Art,
  f7: F7Art,
  f8: F8Art,
  core: CoreArt,
  antenna: AntennaArt,
};

export const METEORITE_ART: Art = MeteoriteArt;
export const PORTAL_ART: Art = PortalArt;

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
