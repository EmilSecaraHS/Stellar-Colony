// Camera: o privire spre un punct de pe asteroid, de la o distanță, cu o înclinare față de sol și o rotire
// în jurul verticalei. Doar calcule, fără WebGL, ca să se poată testa.
import { Vector3 } from 'three';
import { frameAt, type Flat } from './asteroid';

export interface Pose {
  /** Punctul privit, pe harta plană (unități față de mijlocul coloniei). */
  u: number;
  v: number;
  /** Distanța de la cameră până la punctul privit. */
  distance: number;
  /** Unghiul dintre privire și sol, în grade (90 = drept de sus). */
  elevation: number;
  /** Rotirea în jurul verticalei, în grade (0 = nucleul sus pe ecran). */
  azimuth: number;
}

const radians = (degrees: number) => (degrees * Math.PI) / 180;

/**
 * Obiectivul camerei: sub o anumită distanță, camera ar intra în clădiri. Atunci rămâne la `clearance` deasupra
 * solului și își îngustează unghiul de vedere, ca un teleobiectiv: punctul privit se vede la fel de mare ca de la
 * `pose.distance`. Întoarce distanța la care stă de fapt camera și unghiul ei vertical, în grade.
 */
export function lens(pose: Pose, fovDeg: number, clearance: number): { distance: number; fov: number } {
  const distance = Math.max(pose.distance, clearance / Math.sin(radians(pose.elevation)));
  if (distance === pose.distance) return { distance, fov: fovDeg };
  const t = (Math.tan(radians(fovDeg) / 2) * pose.distance) / distance;
  return { distance, fov: (Math.atan(t) * 360) / Math.PI };
}

/** Direcția spre care privește camera, pe orizontală, ca direcție pe hartă. La 0°, spre partea de sus a hărții. */
export function forwardFlat(azimuth: number): Flat {
  const a = radians(azimuth);
  return { u: Math.sin(a), v: -Math.cos(a) };
}

/** Unde stă camera pentru o poziție: locul ei, punctul privit și verticala locului (ca orizontul să stea drept). */
export function poseCamera(pose: Pose) {
  const frame = frameAt(pose.u, pose.v);
  const f = forwardFlat(pose.azimuth);
  const forward = frame.east.clone().multiplyScalar(f.u).addScaledVector(frame.south, f.v).normalize();
  const e = radians(pose.elevation);
  const position = frame.origin
    .clone()
    .addScaledVector(forward, -pose.distance * Math.cos(e))
    .addScaledVector(frame.up, pose.distance * Math.sin(e));
  return { position, target: frame.origin, up: frame.up };
}

/**
 * Cât trebuie mutat punctul privit înaintea unei ținte, ca ținta să apară cu `below` din jumătatea ecranului
 * sub mijloc (0,4 = cu 20% din înălțime mai jos), iar deasupra ei să încapă cardul.
 */
export function leadDistance(pose: Pose, fovDeg: number, below: number): number {
  const t = Math.tan(radians(fovDeg) / 2);
  const e = radians(pose.elevation);
  return (below * t * pose.distance) / (Math.sin(e) + below * t * Math.cos(e));
}

/** Un dreptunghi pe harta plană (unități), în care trebuie să rămână punctul privit. */
export interface FlatBounds {
  minU: number;
  maxU: number;
  minV: number;
  maxV: number;
}

export const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

/** Interpolarea dintre două poziții; rotirea merge pe drumul cel mai scurt. */
export function mixPose(from: Pose, to: Pose, t: number): Pose {
  let turn = (((to.azimuth - from.azimuth) % 360) + 540) % 360 - 180;
  if (Math.abs(turn) < 1e-9) turn = 0;
  return {
    u: from.u + (to.u - from.u) * t,
    v: from.v + (to.v - from.v) * t,
    distance: from.distance + (to.distance - from.distance) * t,
    elevation: from.elevation + (to.elevation - from.elevation) * t,
    azimuth: from.azimuth + turn * t,
  };
}

/** Unde ajunge camera, în spațiul scenei, pentru o poziție (fără să atingă obiectul camerei). */
export const cameraPosition = (pose: Pose): Vector3 => poseCamera(pose).position;
