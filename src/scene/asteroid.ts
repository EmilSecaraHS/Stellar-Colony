// Asteroidul: harta plană a coloniei (în pixeli, din mapLayout.ts) așezată pe calota de sus a unei sfere.
// Fără WebGL, ca să se poată testa. Axa Y e verticala; polul de sus al sferei e în originea scenei,
// chiar în mijlocul coloniei, iar centrul sferei e sub el, la (0, -R, 0).
import { Vector3 } from 'three';
import { ASTEROID_RADIUS } from '../data/config';
import { COLONY, type Point } from '../ui/mapLayout';

/** Câți pixeli din planul hărții înseamnă o unitate de scenă. */
export const PX_PER_UNIT = 100;
export const R = ASTEROID_RADIUS;
const CENTER = new Vector3(0, -R, 0);

/** Mijlocul coloniei, pe planul hărții: aici e polul de sus al asteroidului. */
export const MAP_ORIGIN: Point = [COLONY.x + COLONY.width / 2, COLONY.y + COLONY.height / 2];

/** Un punct de pe planul hărții (u, v), în unități, față de mijlocul coloniei. `v` crește în jos pe hartă. */
export interface Flat {
  u: number;
  v: number;
}

export const toFlat = ([x, y]: Point): Flat => ({ u: (x - MAP_ORIGIN[0]) / PX_PER_UNIT, v: (y - MAP_ORIGIN[1]) / PX_PER_UNIT });
export const toMap = ({ u, v }: Flat): Point => [MAP_ORIGIN[0] + u * PX_PER_UNIT, MAP_ORIGIN[1] + v * PX_PER_UNIT];

/**
 * Direcția de la centrul sferei spre punctul (u, v): proiecție azimutală echidistantă, deci distanțele
 * măsurate pe suprafață de la mijlocul coloniei sunt cele de pe hartă. Pe hartă, `u` merge spre +X și `v` spre +Z.
 */
export function normalAt(u: number, v: number, target = new Vector3()): Vector3 {
  const r = Math.hypot(u, v);
  if (r < 1e-9) return target.set(0, 1, 0);
  const theta = r / R;
  const s = Math.sin(theta) / r;
  return target.set(u * s, Math.cos(theta), v * s);
}

/** Punctul de pe suprafață pentru (u, v), ridicat cu `height` pe verticala locului. */
export function surfacePoint(u: number, v: number, height = 0, target = new Vector3()): Vector3 {
  return normalAt(u, v, target)
    .multiplyScalar(R + height)
    .add(CENTER);
}

/** Inversul: punctul de pe hartă aflat sub un punct al scenei (pe verticala lui). */
export function flatAt(point: Vector3): Flat {
  const n = point.clone().sub(CENTER).normalize();
  const theta = Math.acos(Math.min(Math.max(n.y, -1), 1));
  const horizontal = Math.hypot(n.x, n.z);
  if (horizontal < 1e-9) return { u: 0, v: 0 };
  return { u: (n.x / horizontal) * theta * R, v: (n.z / horizontal) * theta * R };
}

/** Cât de sus e un punct al scenei față de suprafața asteroidului. */
export const heightAt = (point: Vector3) => point.distanceTo(CENTER) - R;

/** Reperul local într-un punct: verticala (`up`) și direcțiile hărții (`east` = +u, `south` = +v), toate perpendiculare. */
export interface Frame {
  origin: Vector3;
  up: Vector3;
  east: Vector3;
  south: Vector3;
}

export function frameAt(u: number, v: number, height = 0): Frame {
  const up = normalAt(u, v);
  const step = 0.01;
  const east = surfacePoint(u + step, v).sub(surfacePoint(u - step, v));
  east.addScaledVector(up, -east.dot(up)).normalize();
  const south = new Vector3().crossVectors(east, up).normalize();
  return { origin: surfacePoint(u, v, height), up, east, south };
}

/** Intersecția unei raze cu asteroidul (sfera de rază R + height): distanța pe rază, sau null dacă o ratează. */
export function raySphere(origin: Vector3, direction: Vector3, height = 0): number | null {
  const radius = R + height;
  const oc = origin.clone().sub(CENTER);
  const b = oc.dot(direction);
  const c = oc.lengthSq() - radius * radius;
  const disc = b * b - c;
  if (disc < 0) return null;
  const t = -b - Math.sqrt(disc);
  if (t > 0) return t;
  const far = -b + Math.sqrt(disc);
  return far > 0 ? far : null;
}
