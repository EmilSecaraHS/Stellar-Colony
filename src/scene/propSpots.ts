// Locurile formațiunilor de pe sol. Fără WebGL și fără React Native, ca să se poată testa.
import { isClear, WORLD, type Point } from '../ui/mapLayout';
import { MAP_ORIGIN, PX_PER_UNIT } from './asteroid';
import { CITY_POINT, CITY_REACH } from './city/layout';
import { LAND_REACH, LAND_SPOTS, landPoint } from './scenery/spots';

/** Câte grupuri stau lângă colonie, unde le vede camera de la pornire, și câte mai departe. */
const NEAR = 26;
const FAR = 44;
/** Cât loc liber rămâne în jurul unui grup (pixeli de hartă). */
const CLEARANCE = 58;
const METEORITE_CLEARANCE = 120;
/** Orașul și scenele mari de la orizont, cu locul lor. */
const LAND = [{ at: CITY_POINT, reach: CITY_REACH * PX_PER_UNIT + 30 }, ...LAND_SPOTS.map((spot) => ({ at: landPoint(spot), reach: LAND_REACH * spot.size * PX_PER_UNIT + 40 }))];

/** Unde stau grupurile unui sector: pe sol liber, departe de parcele și de locurile meteoriților. */
export function propSpots(sector: number, meteorites: readonly Point[]): Point[] {
  let seed = 101 + sector * 37;
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const spots: Point[] = [];
  const free = (x: number, y: number, spacing: number) =>
    isClear(x, y, CLEARANCE) &&
    LAND.every(({ at, reach }) => Math.hypot(at[0] - x, at[1] - y) > reach) &&
    meteorites.every(([mx, my]) => Math.hypot(mx - x, my - y) > METEORITE_CLEARANCE) &&
    spots.every(([sx, sy]) => Math.hypot(sx - x, sy - y) > spacing);
  for (let i = 0; i < 2000 && spots.length < NEAR; i++) {
    const x = 60 + rand() * (WORLD.width - 120);
    const y = 60 + rand() * (WORLD.height - 120);
    if (free(x, y, 150)) spots.push([x, y]);
  }
  for (let i = 0; i < 2000 && spots.length < NEAR + FAR; i++) {
    const angle = rand() * Math.PI * 2;
    const distance = (9 + rand() * 20) * PX_PER_UNIT;
    const x = MAP_ORIGIN[0] + Math.cos(angle) * distance;
    const y = MAP_ORIGIN[1] + Math.sin(angle) * distance;
    if (free(x, y, 130)) spots.push([x, y]);
  }
  return spots;
}
