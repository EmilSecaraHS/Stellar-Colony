import { describe, expect, it } from 'vitest';
import { CITY_OUTPUT, CITY_SHARE, FACTORIES, FIRST_CITY_COST, FIRST_CITY_GROWTH, LOT_GROWTH, LOT_OUTPUT, LOTS_PER_CITY } from '../data/balance';
import { CITIES } from '../data/cities';
import { CHAPTERS, LEVELS } from '../data/config';
import {
  canLight,
  cityBonus,
  cityOf,
  countReadyCities,
  isCityDone,
  isCityOpen,
  isCityReady,
  isLandmark,
  isLit,
  isLot,
  isLotAvailable,
  LANDMARK,
  litIn,
  LOT_COUNT,
  lotCost,
  lotId,
  lotName,
  nextLot,
  slotOf,
} from './city';
import { createInitialState, income, isPortalOpen, lightLot, type GameState } from './engine';
import { chapterOf, missionProgress } from './missions';
import { Decimal } from './numbers';
import { sectorCost } from './starMap';

/** O colonie cu toate fabricile, într-un sector, cu multă energie. */
function colony(sector: number, change: Partial<GameState> = {}): GameState {
  const fresh = createInitialState();
  const levels = { ...fresh.levels };
  for (const factory of FACTORIES) levels[factory.id] = 10;
  return { ...fresh, levels, sector, energy: new Decimal(1e70), ...change };
}
const whole = (city: number, count = LOTS_PER_CITY) => Array.from({ length: count }, (_, slot) => lotId(city, slot));

describe('orașele', () => {
  it('sunt câte unul pentru fiecare sector, cu câte douăsprezece bucăți', () => {
    expect(CITIES).toHaveLength(LEVELS.length);
    for (const { districts } of CITIES) expect(districts).toHaveLength(LANDMARK);
    expect(LOT_COUNT).toBe(LEVELS.length * LOTS_PER_CITY);
  });

  it('și bucățile lor au nume diferite', () => {
    const names = Array.from({ length: LOT_COUNT }, (_, id) => lotName(id));
    expect(new Set(names).size).toBe(LOT_COUNT);
    expect(new Set(CITIES.map((city) => city.name)).size).toBe(CITIES.length);
    for (const name of names) expect(name.length).toBeLessThanOrEqual(24);
  });

  it('bucățile au un număr din toate orașele', () => {
    expect([cityOf(lotId(4, 7)), slotOf(lotId(4, 7))]).toEqual([4, 7]);
    expect(lotName(lotId(4, LANDMARK))).toBe(CITIES[4].landmark.name);
    expect([-1, 0, LOT_COUNT - 1, LOT_COUNT, 1.5].map(isLot)).toEqual([false, true, true, false, false]);
  });

  it('se deschid la sosire, fără Antenă, și rămân deschise', () => {
    const here = colony(2);
    expect(here.antenna).toBe(false);
    expect([-1, 0, 1, 2, 3].map((city) => isCityOpen(here, city))).toEqual([false, true, true, true, false]);
    expect(canLight(here, lotId(0, 3))).toBe(true);
    expect(canLight(here, lotId(3, 0))).toBe(false);
  });
});

describe('prețurile', () => {
  it('primul oraș crește odată cu fabricile și rămâne sub Antenă', () => {
    const cost = (lit: number) => lotCost(colony(0, { lots: whole(0, lit) }), 0)!;
    expect(cost(0).eq(FIRST_CITY_COST)).toBe(true);
    for (let lit = 1; lit < LOTS_PER_CITY; lit++) expect(cost(lit).div(cost(lit - 1)).toNumber()).toBeCloseTo(FIRST_CITY_GROWTH, 1);
    expect(cost(LANDMARK).lt(LEVELS[0].antennaCost)).toBe(true);
  });

  it('celelalte costă împreună o parte din finalul sectorului lor', () => {
    for (let city = 1; city < CITIES.length; city++) {
      let total = new Decimal(0);
      let last: Decimal | null = null;
      for (let lit = 0; lit < LOTS_PER_CITY; lit++) {
        const cost = lotCost(colony(city, { lots: whole(city, lit) }), city)!;
        if (last) expect(cost.div(last).toNumber()).toBeCloseTo(LOT_GROWTH, 3);
        last = cost;
        total = total.plus(cost);
      }
      expect(total.div(sectorCost(city)).toNumber()).toBeCloseTo(CITY_SHARE, 3);
    }
  });

  it('sunt mai mari de la un oraș la altul și nu există pentru unul aprins tot sau închis', () => {
    for (let city = 2; city < CITIES.length; city++) expect(lotCost(colony(city), city)!.gt(lotCost(colony(city), city - 1)!)).toBe(true);
    expect(lotCost(colony(1, { lots: whole(1) }), 1)).toBeNull();
    expect(lotCost(colony(1), 2)).toBeNull();
  });
});

describe('aprinderea', () => {
  it('ia prețul și ține minte bucata', () => {
    const before = colony(1);
    const cost = lotCost(before, 1)!;
    const after = lightLot(before, lotId(1, 6));
    expect(isLit(after, lotId(1, 6))).toBe(true);
    expect(after.energy.eq(before.energy.minus(cost))).toBe(true);
    expect(litIn(after, 1)).toBe(1);
    expect(litIn(after, 0)).toBe(0);
  });

  it('nu face nimic fără energie, a doua oară sau pentru un oraș închis', () => {
    const poor = colony(0, { energy: new Decimal(FIRST_CITY_COST - 1) });
    expect(lightLot(poor, 0)).toBe(poor);
    const lit = lightLot(colony(0), 0);
    expect(lightLot(lit, 0)).toBe(lit);
    const here = colony(0);
    expect(lightLot(here, lotId(1, 0))).toBe(here);
    expect(lightLot(here, LOT_COUNT)).toBe(here);
  });

  it('cartierele merg în orice ordine, iar monumentul vine ultimul', () => {
    const s = colony(3, { lots: whole(3, LANDMARK - 1) });
    expect(isLandmark(lotId(3, LANDMARK))).toBe(true);
    expect(isLotAvailable(s, lotId(3, LANDMARK))).toBe(false);
    const ready = lightLot(s, lotId(3, LANDMARK - 1));
    expect(isLotAvailable(ready, lotId(3, LANDMARK))).toBe(true);
    expect(isCityDone(lightLot(ready, lotId(3, LANDMARK)), 3)).toBe(true);
  });

  it('următoarea bucată e prima stinsă de după cea dată, apoi monumentul, apoi niciuna', () => {
    expect(nextLot(colony(2), 2)).toBe(lotId(2, 0));
    expect(nextLot(colony(2, { lots: [lotId(2, 5)] }), 2, lotId(2, 4))).toBe(lotId(2, 6));
    // După ultimul cartier se întoarce la cele sărite.
    expect(nextLot(colony(2, { lots: [lotId(2, 0), lotId(2, LANDMARK - 1)] }), 2, lotId(2, LANDMARK - 1))).toBe(lotId(2, 1));
    expect(nextLot(colony(2, { lots: whole(2, LANDMARK) }), 2, lotId(2, 3))).toBe(lotId(2, LANDMARK));
    expect(nextLot(colony(2, { lots: whole(2) }), 2)).toBeNull();
    expect(nextLot(colony(2), 3)).toBeNull();
  });

  it('apăsând mereu pe următoarea se aprinde tot orașul', () => {
    for (const city of [0, 7, CITIES.length - 1]) {
      let s = colony(city);
      let lot = nextLot(s, city);
      for (let i = 0; i < LOTS_PER_CITY; i++) {
        s = lightLot(s, lot!);
        lot = nextLot(s, city, lot!);
      }
      expect(isCityDone(s, city)).toBe(true);
      expect(lot).toBeNull();
    }
  });
});

describe('bonusul', () => {
  it('crește cu fiecare bucată și încă o dată la orașul întreg', () => {
    expect(cityBonus(colony(0)).output).toBe(1);
    expect(cityBonus({ lots: whole(0, 5) }).output).toBeCloseTo(LOT_OUTPUT ** 5);
    expect(cityBonus({ lots: [...whole(0), ...whole(1, 3)] }).output).toBeCloseTo(LOT_OUTPUT ** 15 * CITY_OUTPUT);
  });

  it('înmulțește tot venitul și rămâne în sectorul următor', () => {
    const plain = colony(1);
    const lit = colony(1, { lots: whole(0) });
    expect(income(lit).div(income(plain)).toNumber()).toBeCloseTo(LOT_OUTPUT ** LOTS_PER_CITY * CITY_OUTPUT);
  });

  it('nu ține portalul pe loc', () => {
    const { count } = LEVELS[0].meteorites;
    expect(isPortalOpen(colony(0, { antenna: true, harvested: Array.from({ length: count }, (_, i) => i) }))).toBe(true);
  });
});

describe('semnele din interfață', () => {
  it('arată orașele în care se poate aprinde ceva', () => {
    const s = colony(2, { lots: whole(1) });
    expect(isCityReady(s)).toBe(true);
    expect(isCityReady(s, 1)).toBe(false);
    expect(countReadyCities(s)).toBe(2);
    expect(countReadyCities({ ...s, energy: new Decimal(0) })).toBe(0);
  });

  it('misiunea capitolului urmărește orașul sectorului ei', () => {
    const chapter = CHAPTERS[chapterOf(1)];
    const mission = chapter.missions.find(({ kind }) => kind === 'city')!;
    expect(missionProgress(colony(0), mission, chapter).status).toBe('locked');
    expect(missionProgress(colony(1, { lots: whole(1, 3) }), mission, chapter)).toEqual({ status: 'active', fill: 3 / LOTS_PER_CITY });
    expect(missionProgress(colony(4, { lots: whole(1) }), mission, chapter).status).toBe('done');
    for (const { missions } of CHAPTERS) expect(missions.filter(({ kind }) => kind === 'city')).toHaveLength(1);
  });
});
