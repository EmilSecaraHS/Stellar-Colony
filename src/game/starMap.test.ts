import { describe, expect, it } from 'vitest';
import { CACHE_SECONDS, FACTORIES, MAP_SHARE, PLACE_METEORITES, PLACE_OUTPUT, PLACE_SAP, PLACE_SCAN, PLACE_STARLIGHT, PLACE_STORAGE, PLACES_PER_ZONE, ZONE_OUTPUT } from '../data/balance';
import { LEVELS, SEASONS } from '../data/config';
import { PLACES, type PlaceReward } from '../data/places';
import { createInitialState, discover, income, meteoriteCost, production, storageCapacity, travel, type GameState } from './engine';
import { starlightRate } from './genesis';
import { Decimal } from './numbers';
import { canDiscover, countDiscoveries, foundIn, isCharted, isMapDone, isMapOpen, isZoneOpen, mapBonus, openZones, PLACE_COUNT, placeCost, placeId, placeOf, zoneOf, ZONES } from './starMap';
import { sapRate } from './worldTree';

/** O colonie cu toate fabricile, într-un sector, cu Antena construită și multă energie. */
function colony(sector: number, change: Partial<GameState> = {}): GameState {
  const fresh = createInitialState();
  const levels = { ...fresh.levels };
  for (const factory of FACTORIES) levels[factory.id] = 10;
  return { ...fresh, levels, sector, antenna: true, energy: new Decimal(1e60), ...change };
}
const zone = (index: number) => Array.from({ length: PLACES_PER_ZONE }, (_, slot) => placeId(index, slot));
const find = (index: number, reward: PlaceReward) => placeId(index, PLACES[index].findIndex((place) => place.reward === reward));

describe('locurile', () => {
  it('sunt câte șase pentru fiecare sector', () => {
    expect(ZONES).toBe(LEVELS.length);
    for (const places of PLACES) expect(places).toHaveLength(PLACES_PER_ZONE);
    expect(PLACE_COUNT).toBe(LEVELS.length * PLACES_PER_ZONE);
  });

  it('au nume diferite', () => {
    const names = PLACES.flat().map((place) => place.name);
    expect(new Set(names).size).toBe(names.length);
  });

  it('dau în fiecare zonă aceleași feluri de bonus, iar al șaselea ține de sezon', () => {
    PLACES.forEach((places, sector) => {
      const season = SEASONS.find((item) => item.sectors.includes(sector))!;
      const special = season.genesis ? 'starlight' : season.tree ? 'sap' : 'scan';
      expect(places.map((place) => place.reward).sort()).toEqual(['cache', 'meteorites', 'output', 'output', 'storage', special].sort());
    });
  });

  it('au un număr pe toată harta', () => {
    expect(zoneOf(placeId(4, 5))).toBe(4);
    expect(placeOf(placeId(4, 5))).toBe(PLACES[4][5]);
  });
});

describe('zonele', () => {
  it('se deschid cu Antena sectorului lor și rămân deschise', () => {
    const before = { ...createInitialState(), sector: 0 };
    expect(isMapOpen(before)).toBe(false);
    expect(openZones(before)).toBe(0);
    const here = colony(2);
    expect([0, 1, 2, 3].map((index) => isZoneOpen(here, index))).toEqual([true, true, true, false]);
    // După portal, zona nouă așteaptă Antena ei.
    const next = { ...here, sector: 3, antenna: false };
    expect(isMapOpen(next)).toBe(true);
    expect(openZones(next)).toBe(3);
    expect(isZoneOpen(next, 3)).toBe(false);
  });

  it('au prețul legat de Antena și meteoriții sectorului lor', () => {
    let s = colony(0);
    let total = new Decimal(0);
    let last = new Decimal(0);
    // Fără locurile care ieftinesc căutarea, ca suma să fie cea din balance.ts.
    for (let i = 0; i < PLACES_PER_ZONE; i++) {
      const cost = placeCost({ ...s, found: zone(0).filter((id) => placeOf(id).reward !== 'scan').slice(0, i) }, 0);
      if (i === PLACES_PER_ZONE - 1) break;
      expect(cost!.gt(last)).toBe(true);
      last = cost!;
      total = total.plus(cost!);
    }
    const { antennaCost, meteorites } = LEVELS[0];
    let sector = antennaCost;
    for (let i = 0; i < meteorites.count; i++) sector += meteorites.firstCost * meteorites.growth ** i;
    expect(total.toNumber()).toBeLessThan(sector * MAP_SHARE);
    expect(total.plus(last.times(1.6)).toNumber() / (sector * MAP_SHARE)).toBeCloseTo(1, 3);
    s = { ...s, found: zone(0) };
    expect(placeCost(s, 0)).toBeNull();
  });
});

describe('descoperirea', () => {
  it('ia energia și lasă locul pe hartă', () => {
    const s = colony(1);
    const cost = placeCost(s, 1)!;
    const id = find(1, 'output');
    const next = discover(s, id);
    expect(next.found).toEqual([id]);
    expect(next.energy.eq(s.energy.minus(cost))).toBe(true);
    expect(foundIn(next, 1)).toBe(1);
  });

  it('nu face nimic fără energie, de două ori, într-o zonă închisă sau la un loc care nu există', () => {
    const poor = colony(0, { energy: new Decimal(1) });
    expect(discover(poor, 0)).toBe(poor);
    const once = discover(colony(0), 0);
    expect(discover(once, 0)).toBe(once);
    expect(discover(once, placeId(1, 0))).toBe(once);
    for (const id of [-1, 1.5, PLACE_COUNT, Number.NaN]) {
      expect(canDiscover(once, id)).toBe(false);
      expect(discover(once, id)).toBe(once);
    }
  });

  it('merge și în zonele lumilor terminate, după portal', () => {
    const s = colony(3, { antenna: false, found: [] });
    expect(discover(s, placeId(0, 0)).found).toEqual([0]);
    expect(discover(s, placeId(3, 0))).toBe(s);
  });

  it('numără zonele în care ajunge energia', () => {
    expect(countDiscoveries(colony(2))).toBe(3);
    expect(countDiscoveries(colony(2, { found: zone(1) }))).toBe(2);
    expect(countDiscoveries(colony(2, { energy: placeCost(colony(2), 0)! }))).toBe(1);
    expect(countDiscoveries({ ...createInitialState(), energy: new Decimal(1e60) })).toBe(0);
  });
});

describe('bonusurile', () => {
  it('cresc producția, la fiecare loc și la zona descoperită toată', () => {
    const s = colony(0);
    const one = discover(s, find(0, 'output'));
    expect(production(one).div(production(s)).toNumber()).toBeCloseTo(PLACE_OUTPUT, 9);
    const all = { ...s, found: zone(0) };
    expect(isCharted(all, 0)).toBe(true);
    expect(production(all).div(production(s)).toNumber()).toBeCloseTo(PLACE_OUTPUT ** 2 * ZONE_OUTPUT, 9);
  });

  it('ieftinesc meteoriții și căutarea și măresc depozitul', () => {
    const s = colony(1);
    const rocks = discover(s, find(1, 'meteorites'));
    expect(meteoriteCost(rocks)!.div(meteoriteCost(s)!).toNumber()).toBeCloseTo(PLACE_METEORITES, 9);
    const scan = discover(s, find(1, 'scan'));
    expect(placeCost(scan, 0)!.div(placeCost(s, 0)!).toNumber()).toBeCloseTo(PLACE_SCAN, 9);
    const room = discover(s, find(1, 'storage'));
    expect(storageCapacity(room).div(storageCapacity(s)).toNumber()).toBeCloseTo(1 + PLACE_STORAGE, 9);
  });

  it('cresc Starlight și seva în sezonul lor', () => {
    const star = colony(6);
    expect(starlightRate(discover(star, find(5, 'starlight'))) / starlightRate(star)).toBeCloseTo(PLACE_STARLIGHT, 9);
    const tree = colony(12, { agents: { f1: true, core: true } });
    expect(sapRate(discover(tree, find(11, 'sap'))) / sapRate(tree)).toBeCloseTo(PLACE_SAP, 9);
  });

  it('o rezervă aduce pe loc producția câtorva minute, și în Starlight', () => {
    const s = colony(6);
    const cost = placeCost(s, 0)!;
    const next = discover({ ...s, energy: cost }, find(0, 'cache'));
    expect(next.energy.div(income(s).times(CACHE_SECONDS)).toNumber()).toBeCloseTo(1, 6);
    expect(next.totalEarned.gt(s.totalEarned)).toBe(true);
    expect(next.starlight.toNumber()).toBeCloseTo(starlightRate(s) * CACHE_SECONDS, 6);
  });

  it('se calculează din nou doar când lista se schimbă', () => {
    const s = colony(0);
    expect(mapBonus(s)).toBe(mapBonus({ found: s.found }));
    expect(mapBonus(discover(s, 0))).not.toBe(mapBonus(s));
  });

  it('rămân după portal, iar harta se termină cu ultimul loc', () => {
    const s = colony(0, { found: zone(0), harvested: Array.from({ length: LEVELS[0].meteorites.count }, (_, i) => i) });
    const next = travel(s);
    expect(next.sector).toBe(1);
    expect(next.found).toEqual(s.found);
    expect(isMapDone(next)).toBe(false);
    expect(isMapDone({ found: Array.from({ length: PLACE_COUNT }, (_, i) => i) })).toBe(true);
  });
});
