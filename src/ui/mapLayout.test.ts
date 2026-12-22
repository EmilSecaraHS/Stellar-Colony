import { describe, expect, it } from 'vitest';
import { FACTORIES, CORE } from '../data/balance';
import { LEVELS, TILE_GAP, TILE_PRESET, TILE_PRESETS } from '../data/config';
import {
  ANTENNA_TILE,
  COIN_ROUTE,
  COLONY,
  meteoriteSpots,
  PORTAL,
  layoutFor,
  makeDecor,
  makeRoute,
  outlet,
  pointAt,
  RELAY,
  ROUTES,
  routeLength,
  TILES,
  WORLD,
  type Rect,
} from './mapLayout';

/** Distanța dintre două plăci: pe orizontală sau pe verticală, cât e de liber între ele. */
function gapBetween(a: Rect, b: Rect) {
  const dx = Math.max(b.x - (a.x + a.width), a.x - (b.x + b.width));
  const dy = Math.max(b.y - (a.y + a.height), a.y - (b.y + b.height));
  return Math.max(dx, dy);
}

describe('harta', () => {
  const rects = Object.entries(TILES);

  it('plăcile nu se suprapun și au între ele cel puțin spațiul din config', () => {
    for (let i = 0; i < rects.length; i++) {
      for (let j = i + 1; j < rects.length; j++) {
        expect(gapBetween(rects[i][1], rects[j][1]), `${rects[i][0]} și ${rects[j][0]}`).toBeGreaterThanOrEqual(TILE_GAP);
      }
    }
  });

  it.each(Object.keys(TILE_PRESETS) as (keyof typeof TILE_PRESETS)[])('preset %s: plăcile nu se suprapun și păstrează spațiul dintre ele', (name) => {
    const all = Object.values(layoutFor(TILE_PRESETS[name]).tiles);
    for (let i = 0; i < all.length; i++) {
      for (let j = i + 1; j < all.length; j++) expect(gapBetween(all[i], all[j])).toBeGreaterThanOrEqual(TILE_GAP);
    }
  });

  it('plăcile au mărimile din preset: pătrate la început, verticale la tier înalt și în capăt', () => {
    const { square, tall } = TILE_PRESETS[TILE_PRESET];
    expect(TILES[FACTORIES[0].id]).toMatchObject(square);
    expect(TILES[FACTORIES[FACTORIES.length - 1].id]).toMatchObject(tall);
    expect(TILES[CORE.id]).toMatchObject(tall);
  });

  it('toate plăcile încap pe hartă', () => {
    for (const [, rect] of rects) {
      expect(rect.x).toBeGreaterThanOrEqual(0);
      expect(rect.y).toBeGreaterThanOrEqual(0);
      expect(rect.x + rect.width).toBeLessThanOrEqual(WORLD.width);
      expect(rect.y + rect.height).toBeLessThanOrEqual(WORLD.height);
    }
  });

  it('traseul fiecărei plăci pornește din marginea ei și se termină sub placa din capăt', () => {
    const hub = TILES[CORE.id];
    for (const factory of FACTORIES) {
      const route = ROUTES[factory.id];
      expect(route.points[0]).toEqual(outlet(factory.id));
      expect(route.points[route.points.length - 1]).toEqual([hub.x + hub.width / 2, hub.y + hub.height]);
    }
  });

  it('ce trimite placa din capăt urcă până sus', () => {
    expect(pointAt(COIN_ROUTE, routeLength(COIN_ROUTE))).toEqual(RELAY);
  });

  it('găsește puncte intermediare pe traseu', () => {
    const route = makeRoute([
      [0, 0],
      [10, 0],
      [10, 10],
    ]);
    expect(routeLength(route)).toBe(20);
    expect(pointAt(route, 5)).toEqual([5, 0]);
    expect(pointAt(route, 15)).toEqual([10, 5]);
  });

  it('decorul e la fel la fiecare pornire și nu acoperă plăcile', () => {
    const { spots } = makeDecor();
    expect(makeDecor().spots).toEqual(spots);
    expect(spots.length).toBeGreaterThan(20);
    for (const spot of spots) {
      for (const [, rect] of rects) {
        const inside =
          spot.x > rect.x - spot.r && spot.x < rect.x + rect.width + spot.r && spot.y > rect.y - spot.r && spot.y < rect.y + rect.height + spot.r;
        expect(inside).toBe(false);
      }
    }
  });

  it('Antena stă deasupra nucleului, iar portalul sub colonie, pe hartă', () => {
    const core = TILES[CORE.id];
    expect(ANTENNA_TILE.y + ANTENNA_TILE.height + TILE_GAP).toBeLessThanOrEqual(core.y);
    expect(PORTAL[1]).toBeGreaterThan(COLONY.y + COLONY.height);
    expect(PORTAL[1]).toBeLessThan(WORLD.height);
  });

  it.each(LEVELS.map((level, i) => [i, level.meteorites.count]))(
    'sectorul %i are toți cei %i meteoriți, pe hartă, în afara coloniei și departe unul de altul',
    (sector, count) => {
      const spots = meteoriteSpots(sector, count);
      expect(spots).toHaveLength(count);
      expect(meteoriteSpots(sector, count)).toEqual(spots);
      for (const [x, y] of spots) {
        expect(x).toBeGreaterThan(0);
        expect(x).toBeLessThan(WORLD.width);
        expect(y).toBeGreaterThan(0);
        expect(y).toBeLessThan(WORLD.height);
        const inColony = x > COLONY.x && x < COLONY.x + COLONY.width && y > COLONY.y && y < COLONY.y + COLONY.height;
        expect(inColony).toBe(false);
      }
      for (let i = 0; i < spots.length; i++) {
        for (let j = i + 1; j < spots.length; j++) {
          expect(Math.hypot(spots[i][0] - spots[j][0], spots[i][1] - spots[j][1])).toBeGreaterThan(100);
        }
      }
    },
  );
});
