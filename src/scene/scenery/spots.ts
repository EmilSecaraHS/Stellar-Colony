// Locurile scenelor mari de pe sol. Fără WebGL, ca să se poată testa.
import { MAP_ORIGIN, PX_PER_UNIT } from '../asteroid';
import type { Point } from '../../ui/mapLayout';

/** Cât loc ocupă o scenă de pe sol, de la mijlocul ei (unități), și cât e de înaltă, cel mult. */
export const LAND_REACH = 1.9;
export const LAND_HEIGHT = 3;

export interface LandSpot {
  /** Locul, în unități, față de mijlocul coloniei (`u` spre dreapta hărții, `v` în jos). */
  u: number;
  v: number;
  size: number;
}

/**
 * De jur împrejurul coloniei, dincolo de locurile unde cad meteoriții. Primele două stau de o parte și de alta a
 * orașului (vezi ../city/layout.ts) și se văd la marginea ecranului de la pornire; celelalte apar când se rotește harta.
 */
export const LAND_SPOTS: readonly LandSpot[] = [
  { u: 3.3, v: -12.3, size: 1 },
  { u: 12, v: -4.5, size: 0.7 },
  { u: -8.2, v: -7.4, size: 1 },
  { u: 8.7, v: 6, size: 1 },
  { u: -8.8, v: 3.4, size: 0.85 },
  { u: -2.6, v: 13, size: 1 },
];

/** Același loc, pe planul hărții (pixeli). */
export const landPoint = ({ u, v }: LandSpot): Point => [MAP_ORIGIN[0] + u * PX_PER_UNIT, MAP_ORIGIN[1] + v * PX_PER_UNIT];
