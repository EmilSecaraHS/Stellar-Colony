// Locul orașului și al bucăților lui pe deal. Fără WebGL, ca să se poată testa.
import { LOTS_PER_CITY } from '../../data/balance';
import type { Point } from '../../ui/mapLayout';
import { MAP_ORIGIN, PX_PER_UNIT } from '../asteroid';

/** Mijlocul orașului: chiar în spatele coloniei, cum se vede de la pornire, dincolo de locurile unde cad meteoriții. */
export const CITY_SPOT = { u: 9.3, v: -9.5 };
export const CITY_POINT: Point = [MAP_ORIGIN[0] + CITY_SPOT.u * PX_PER_UNIT, MAP_ORIGIN[1] + CITY_SPOT.v * PX_PER_UNIT];
/** Cu fața spre colonie. */
export const CITY_TURN = Math.atan2(-CITY_SPOT.u, -CITY_SPOT.v);
/** Privirea din colonie spre oraș, ca rotire a camerei (grade). */
export const CITY_AZIMUTH = (Math.atan2(CITY_SPOT.u, -CITY_SPOT.v) * 180) / Math.PI;
/** Cât loc ocupă dealul, de la mijlocul lui (unități), și cât urcă cea mai înaltă clădire deasupra solului. */
export const CITY_REACH = 3.75;
export const CITY_HEIGHT = 4.4;

/** Cele trei terase ale dealului: mijlocul (înainte, spre colonie), razele și înălțimea. */
export const TERRACES = [
  { z: 0, rx: 3.6, rz: 2.55, top: 0.22 },
  { z: -0.75, rx: 3.05, rz: 1.75, top: 0.78 },
  { z: -1.45, rx: 2.4, rz: 1.05, top: 1.38 },
] as const;

export interface LotSpot {
  /** Locul pe deal: `x` spre dreapta (privind dinspre oraș spre colonie), `z` spre colonie, `y` înălțimea terasei. */
  x: number;
  y: number;
  z: number;
  /** Cum e întoarsă bucata, ca strada să urmeze forma dealului. */
  turn: number;
}

/** Latura parcelei unei bucăți. */
export const LOT_SIZE = 1.2;

const row = (count: number, step: number, z: number, bend: number, y: number): LotSpot[] =>
  Array.from({ length: count }, (_, i) => {
    const x = (i - (count - 1) / 2) * step;
    return { x, y, z: z - bend * x * x, turn: x * 0.1 };
  });

/** Cinci jos, patru la mijloc, două sus și monumentul între ele, în vârf. */
export const LOT_SPOTS: readonly LotSpot[] = [
  ...row(5, 1.27, 1.62, 0.1, TERRACES[0].top),
  ...row(4, 1.3, 0.22, 0.09, TERRACES[1].top),
  { x: -1.5, y: TERRACES[2].top, z: -1.35, turn: -0.12 },
  { x: 1.5, y: TERRACES[2].top, z: -1.35, turn: 0.12 },
  { x: 0, y: TERRACES[2].top, z: -1.25, turn: 0 },
];
if (LOT_SPOTS.length !== LOTS_PER_CITY) throw new Error('orașul are alt număr de locuri decât balance.ts');
