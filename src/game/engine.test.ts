import { describe, expect, it } from 'vitest';
import { CORE, FACTORIES, LEVEL_GROWTH, MILESTONES, MULTIPLIERS, PACE, SECTOR_BOOST } from '../data/balance';
import { LEVELS, SEASONS } from '../data/config';
import { recommendations } from './advisor';
import { SEGMENTS } from './genesis';
import { SHOOTS } from './worldTree';
import {
  ANTENNA,
  away,
  buildAntenna,
  harvest,
  isAntennaAvailable,
  isPortalOpen,
  meteoriteCost,
  meteoriteCount,
  sectorStage,
  buyLevels,
  buyPerk,
  canAfford,
  canBuyPerk,
  costFor,
  createInitialState,
  income,
  isAvailable,
  isSectorComplete,
  isStorageFull,
  lastMilestoneLevel,
  levelCost,
  markSeen,
  maxAffordable,
  multiplierOf,
  nextCost,
  nextMilestone,
  perkOffer,
  perkTotal,
  perSecond,
  perTask,
  production,
  sectorGoal,
  sectorProgress,
  sellGathered,
  starsAt,
  step,
  storageCapacity,
  taskTime,
  throughput,
  travel,
  type GameState,
} from './engine';
import { Decimal } from './numbers';

const n = (value: Decimal) => value.toNumber();
const rich = (state: GameState, amount: number | string = '1e30') => ({ ...state, energy: new Decimal(amount) });
const [F1, F2] = FACTORIES;
/** Producția pe secundă a unei fabrici la nivelul 1, fără perkuri: își scoate prețul în `payback` secunde. */
const base = (factory: (typeof FACTORIES)[number]) => (factory.unlockCost / factory.payback) * PACE;

function withLevels(levels: Partial<GameState['levels']>, state = createInitialState()): GameState {
  return { ...state, levels: { ...state.levels, ...levels } };
}

/** Prima fabrică la nivelul 100 produce mult peste cât eliberează nucleul la nivelul 1. */
const busyColony = () => withLevels({ f1: 100 });

describe('starea de pornire', () => {
  it('prima fabrică și nucleul pornesc de la nivelul 1, restul fabricilor sunt blocate', () => {
    const s = createInitialState();
    expect(s.levels).toEqual({ f1: 1, f2: 0, f3: 0, f4: 0, f5: 0, f6: 0, f7: 0, f8: 0, core: 1 });
    expect(n(s.energy)).toBe(0);
    expect(s.sector).toBe(0);
  });
});

describe('prețuri', () => {
  it('cresc cu 15% pe nivel și se rotunjesc în sus', () => {
    expect(n(levelCost('f1', 1))).toBe(Math.ceil(F1.unlockCost * LEVEL_GROWTH));
    expect(n(levelCost('f1', 2))).toBe(Math.ceil(F1.unlockCost * LEVEL_GROWTH ** 2));
    expect(n(levelCost('f2', 0))).toBe(F2.unlockCost);
  });

  it('la nucleu, primul nivel nou costă cât prețul de bază, apoi crește cu rata lui', () => {
    expect(n(levelCost('core', 1))).toBe(CORE.cost);
    expect(n(levelCost('core', 2))).toBe(Math.ceil(CORE.cost * CORE.growth));
  });

  it('găsește câte niveluri se pot plăti', () => {
    const { count, cost } = maxAffordable('f1', 1, new Decimal(100));
    expect(count).toBe(5);
    expect(n(cost)).toBe(81);
    expect(n(costFor('f1', 1, 5))).toBe(81);
  });
});

describe('cumpărarea nivelurilor', () => {
  it('scade energia și crește nivelul', () => {
    const after = buyLevels(rich(createInitialState(), 100), 'f1', 5);
    expect(after.levels.f1).toBe(6);
    expect(n(after.energy)).toBe(19);
  });

  it('refuză fără energie și peste nivelul 200', () => {
    const poor = createInitialState();
    expect(buyLevels(poor, 'f1')).toBe(poor);
    const maxed = rich(withLevels({ f1: 200 }));
    expect(buyLevels(maxed, 'f1')).toBe(maxed);
  });

  it('deblochează o fabrică cu prețul ei', () => {
    const after = buyLevels(rich(createInitialState(), F2.unlockCost), 'f2');
    expect(after.levels.f2).toBe(1);
    expect(n(after.energy)).toBe(0);
  });

  it('fabricile se deblochează în ordine, fiecare după cea dinaintea ei', () => {
    const s = rich(createInitialState());
    expect(isAvailable(s, 'f2')).toBe(true);
    expect(isAvailable(s, 'f3')).toBe(false);
    expect(buyLevels(s, 'f3')).toBe(s);
    expect(nextCost(s, 'f3')).toBeNull();
    expect(isAvailable(buyLevels(s, 'f2'), 'f3')).toBe(true);
  });
});

describe('glow-ul și punctul roșu', () => {
  it('o unitate strălucește cât timp balanța ajunge pentru următoarea ei cumpărare', () => {
    const s = createInitialState();
    expect(canAfford({ ...s, energy: new Decimal(F2.unlockCost) }, 'f2')).toBe(true);
    expect(canAfford({ ...s, energy: new Decimal(F2.unlockCost - 1) }, 'f2')).toBe(false);
    expect(canAfford(rich(s), 'f3')).toBe(false);
    expect(canAfford(rich(withLevels({ f1: 200 })), 'f1')).toBe(false);
  });

  it('a doua fabrică e nouă de la început; deblocarea unei fabrici o face nouă pe următoarea', () => {
    const s = createInitialState();
    expect(s.unseen).toEqual(['f2']);
    const after = buyLevels(rich(s), 'f2');
    expect(after.unseen).toEqual(['f2', 'f3']);
    // Un nivel în plus nu mai adaugă nimic.
    expect(buyLevels(after, 'f2').unseen).toEqual(['f2', 'f3']);
  });

  it('punctul dispare după ce jucătorul deschide unitatea', () => {
    const s = createInitialState();
    expect(markSeen(s, 'f2').unseen).toEqual([]);
    expect(markSeen(s, 'f5')).toBe(s);
  });
});

describe('producția fabricilor', () => {
  it('la nivelul 1, fiecare fabrică își scoate prețul în timpul ei de amortizare', () => {
    const s = withLevels(Object.fromEntries(FACTORIES.map((f) => [f.id, 1])));
    for (const factory of FACTORIES) {
      expect(n(perSecond(s, factory.id)) / base(factory)).toBeCloseTo(1, 9);
      expect(taskTime(s, factory.id)).toBe(factory.cycle);
    }
  });

  it('fiecare fabrică nouă produce cu ordine de mărime mai mult decât cea dinainte', () => {
    for (let i = 1; i < FACTORIES.length; i++) expect(base(FACTORIES[i]) / base(FACTORIES[i - 1])).toBeGreaterThan(10);
  });

  it('o fabrică blocată nu produce', () => {
    expect(n(perSecond(createInitialState(), 'f2'))).toBe(0);
  });
});

describe('stelele', () => {
  it('sunt cinci, la nivelurile 25, 50, 100, 150 și 200', () => {
    expect(MILESTONES.map((m) => m.level)).toEqual([25, 50, 100, 150, 200]);
    expect([0, 24, 25, 99, 100, 200].map(starsAt)).toEqual([0, 0, 1, 2, 3, 5]);
    expect(nextMilestone(1)?.level).toBe(25);
    expect(nextMilestone(25)?.level).toBe(50);
    expect(nextMilestone(200)).toBeNull();
    expect(lastMilestoneLevel(37)).toBe(25);
    expect(lastMilestoneLevel(10)).toBe(0);
  });

  it('prima stea dublează producția pe ciclu, a doua scurtează ciclul la jumătate', () => {
    const at = (level: number) => withLevels({ f1: level });
    expect(n(perTask(at(25), 'f1')) / n(perTask(at(24), 'f1'))).toBeCloseTo((2 * 25) / 24);
    expect(taskTime(at(49), 'f1')).toBe(F1.cycle);
    expect(taskTime(at(50), 'f1')).toBe(F1.cycle / 2);
  });

  it('la nivelul 200, toate stelele dau împreună ×120 pe secundă', () => {
    expect(n(perSecond(withLevels({ f1: 200 }), 'f1')) / (base(F1) * 200 * 120)).toBeCloseTo(1, 9);
  });
});

describe('nucleul', () => {
  it('eliberează un lot la fiecare interval, iar depozitul ține o oră', () => {
    const s = createInitialState();
    expect(taskTime(s, 'core')).toBe(CORE.interval);
    expect(n(perTask(s, 'core'))).toBeCloseTo(CORE.rate * CORE.interval * PACE);
    expect(n(throughput(s))).toBeCloseTo(CORE.rate * PACE);
    expect(n(storageCapacity(s))).toBeCloseTo(CORE.rate * PACE * 3600);
  });

  it('fiecare nivel îi înmulțește lotul', () => {
    expect(n(perTask(withLevels({ core: 2 }), 'core'))).toBeCloseTo(CORE.rate * CORE.interval * CORE.levelGrowth * PACE);
  });

  it('venitul e minimul dintre producție și ce eliberează nucleul', () => {
    expect(n(income(createInitialState()))).toBeCloseTo(base(F1));
    expect(n(income(busyColony()))).toBeCloseTo(CORE.rate * PACE);
  });
});

describe('perkuri', () => {
  const f1 = { kind: 'multiplier', owner: 'f1' } as const;

  it('se cumulează, în ordine', () => {
    let s = rich(createInitialState());
    for (const value of [2, 3]) {
      expect(perkOffer(s, f1)?.value).toBe(value);
      s = buyPerk(s, f1);
    }
    expect(multiplierOf(s, 'f1')).toBe(6);
    expect(perkTotal(s, f1)).toBe(6);
    expect(n(perTask(s, 'f1'))).toBeCloseTo(6 * base(F1));
  });

  it('costă de 20 de ori prețul nivelului de referință', () => {
    const offer = perkOffer(createInitialState(), f1);
    expect(offer?.cost.eq(levelCost('f1', 25).times(20))).toBe(true);
  });

  it('viteza scurtează ciclul', () => {
    const s = buyPerk(rich(createInitialState()), { kind: 'speed', owner: 'f1' });
    expect(taskTime(s, 'f1')).toBe(F1.cycle / 2);
    expect(n(perSecond(s, 'f1'))).toBeCloseTo(2 * base(F1));
  });

  it('după toate treptele, multiplicatorul e ×6 milioane', () => {
    let s = rich(createInitialState());
    for (let i = 0; i < MULTIPLIERS.length; i++) s = buyPerk(s, f1);
    expect(multiplierOf(s, 'f1')).toBe(6_000_000);
    expect(perkOffer(s, f1)).toBeNull();
  });

  it('nu se cumpără pentru o fabrică blocată sau fără energie', () => {
    const locked = rich(createInitialState());
    expect(canBuyPerk(locked, { kind: 'multiplier', owner: 'f2' })).toBe(false);
    expect(buyPerk(locked, { kind: 'speed', owner: 'f2' })).toBe(locked);
    const poor = createInitialState();
    expect(buyPerk(poor, { kind: 'revenue' })).toBe(poor);
  });

  it('rețeaua și depozitul au perkurile lor', () => {
    let s = rich(createInitialState());
    s = buyPerk(s, { kind: 'revenue' });
    s = buyPerk(s, { kind: 'storage' });
    expect(n(income(s))).toBeCloseTo(2 * base(F1));
    expect(n(storageCapacity(s))).toBeCloseTo(2 * CORE.rate * PACE * 3600);
  });
});

describe('timpul în joc', () => {
  it('fabricile umplu depozitul, iar nucleul eliberează la fiecare interval', () => {
    const { state, tasks, earned } = step(createInitialState(), CORE.interval);
    expect(tasks).toEqual({ f1: CORE.interval / F1.cycle, core: 1 });
    expect(n(state.energy)).toBeCloseTo(CORE.interval * base(F1));
    expect(n(earned)).toBeCloseTo(n(state.energy));
    expect(n(state.stock)).toBeCloseTo(0);
  });

  it('nucleul eliberează cel mult un lot pe interval', () => {
    let s = busyColony();
    s = step(s, CORE.interval).state;
    s = step(s, CORE.interval).state;
    const lot = CORE.rate * CORE.interval * PACE;
    expect(n(s.energy)).toBeCloseTo(2 * lot);
    expect(n(s.stock) / (n(production(busyColony())) * 2 * CORE.interval - 2 * lot)).toBeCloseTo(1, 9);
  });

  it('când depozitul e plin, producția în plus se pierde', () => {
    const full = { ...createInitialState(), stock: storageCapacity(createInitialState()) };
    const after = step(full, 1).state;
    expect(n(after.lost)).toBeCloseTo(base(F1));
    expect(isStorageFull(after)).toBe(true);
  });

  it.each([0, -1, Number.NaN, Number.POSITIVE_INFINITY])('ignoră pasul %s', (seconds) => {
    const s = createInitialState();
    expect(step(s, seconds).state).toBe(s);
  });
});

describe('absența', () => {
  it('nucleul doar strânge, până se umple depozitul', () => {
    const s = busyColony();
    const { state, gathered, lost } = away(s, 3600);
    expect(gathered.eq(storageCapacity(s))).toBe(true);
    expect(lost.gt(0)).toBe(true);
    expect(n(state.energy)).toBe(0);
  });

  it('la revenire se eliberează doar cât ar fi putut elibera nucleul în acel timp', () => {
    const gathering = away(busyColony(), 600);
    const sale = sellGathered(gathering.state, gathering.gathered, 600);
    expect(n(sale.sold)).toBeCloseTo(600 * CORE.rate * PACE);
    expect(n(sale.earned)).toBeCloseTo(600 * CORE.rate * PACE);
    expect(n(sale.state.stock)).toBeCloseTo(n(gathering.gathered) - 600 * CORE.rate * PACE);
  });
});

describe('sectoarele', () => {
  const at = (total: number | Decimal) => ({ ...createInitialState(), totalEarned: new Decimal(total) });

  it('pragul primului nivel e în zona ac–ad', () => {
    expect(sectorGoal(createInitialState()).toNumber()).toBe(LEVELS[0].checkpoint);
    expect(LEVELS[0].checkpoint).toBeGreaterThanOrEqual(1e21);
    expect(LEVELS[0].checkpoint).toBeLessThan(1e27);
  });

  it('bara înaintează în ordine de mărime, de la 0 la prag', () => {
    expect(sectorProgress(at(0))).toBe(0);
    expect(sectorProgress(at(Math.sqrt(LEVELS[0].checkpoint)))).toBeCloseTo(0.5);
    expect(sectorProgress(at(LEVELS[0].checkpoint))).toBe(1);
  });

  /** Toate fabricile deblocate, cu energie din belșug. */
  const builtUp = () => rich(withLevels(Object.fromEntries(FACTORIES.map((f) => [f.id, 10]))), '1e60');
  const harvestAll = (state: GameState) => {
    let s = state;
    for (let i = 0; i < meteoriteCount(s); i++) s = harvest(s, i);
    return s;
  };

  it('Antena e ultima unitate: se deschide după ultima fabrică și primește punctul roșu', () => {
    const almost = rich(withLevels(Object.fromEntries(FACTORIES.slice(0, -1).map((f) => [f.id, 10]))), '1e60');
    expect(isAntennaAvailable(almost)).toBe(false);
    expect(buildAntenna(almost)).toBe(almost);
    const done = buyLevels(almost, FACTORIES[FACTORIES.length - 1].id);
    expect(isAntennaAvailable(done)).toBe(true);
    expect(done.unseen).toContain(ANTENNA);
    const poor = { ...done, energy: new Decimal(LEVELS[0].antennaCost * 0.99) };
    expect(buildAntenna(poor)).toBe(poor);
    const built = buildAntenna({ ...done, energy: new Decimal(LEVELS[0].antennaCost) });
    expect(built.antenna).toBe(true);
    expect(n(built.energy)).toBe(0);
    expect(buildAntenna(built)).toBe(built);
  });

  it('meteoriții vin după Antenă, fiecare mai scump decât cel dinainte, și se culeg o singură dată', () => {
    const before = builtUp();
    expect(meteoriteCost(before)).toBeNull();
    expect(harvest(before, 0)).toBe(before);
    const s = buildAntenna(before);
    expect(meteoriteCount(s)).toBe(LEVELS[0].meteorites.count);
    const first = meteoriteCost(s)!;
    expect(n(first)).toBe(LEVELS[0].meteorites.firstCost);
    const one = harvest(s, 3);
    expect(one.harvested).toEqual([3]);
    expect(n(meteoriteCost(one)!) / n(first)).toBeCloseTo(LEVELS[0].meteorites.growth);
    expect(harvest(one, 3)).toBe(one);
    expect(harvest(one, meteoriteCount(s))).toBe(one);
    expect(sectorStage(one)).toBe('meteorites');
  });

  it('după ultimul meteorit se deschide portalul; trecerea păstrează clădirile și dublează producția', () => {
    const before = harvestAll(buildAntenna(builtUp()));
    expect(isSectorComplete(before)).toBe(true);
    expect(isPortalOpen(before)).toBe(true);
    expect(sectorStage(before)).toBe('portal');
    const after = travel(before);
    expect(after.sector).toBe(1);
    expect(after.levels).toEqual(before.levels);
    expect(after.antenna).toBe(false);
    expect(after.harvested).toEqual([]);
    expect(after.unseen).toContain(ANTENNA);
    expect(meteoriteCount(after)).toBe(LEVELS[1].meteorites.count);
    expect(n(production(after)) / n(production(before))).toBeCloseTo(SECTOR_BOOST);
    expect(n(throughput(after)) / n(throughput(before))).toBeCloseTo(SECTOR_BOOST);
  });

  it('fără toți meteoriții sau după ultimul sector nu se poate trece mai departe', () => {
    const early = createInitialState();
    expect(travel(early)).toBe(early);
    const partial = harvest(buildAntenna(builtUp()), 0);
    expect(travel(partial)).toBe(partial);
    // Ultimele sezoane au și construcția lor (vezi genesis.test.ts și worldTree.test.ts): aici sunt gata amândouă.
    const last = harvestAll(buildAntenna({ ...builtUp(), sector: LEVELS.length - 1, segments: SEGMENTS, shoots: SHOOTS }));
    expect(isSectorComplete(last)).toBe(true);
    expect(isPortalOpen(last)).toBe(false);
    expect(sectorStage(last)).toBe('done');
    expect(travel(last)).toBe(last);
  });

  it('fiecare sector are mai mulți meteoriți decât cel dinainte din sezonul lui, începând cu 10–15', () => {
    expect(LEVELS[0].meteorites.count).toBeGreaterThanOrEqual(10);
    expect(LEVELS[0].meteorites.count).toBeLessThanOrEqual(15);
    for (const { sectors } of SEASONS) {
      for (const i of sectors.slice(1)) expect(LEVELS[i].meteorites.count).toBeGreaterThan(LEVELS[i - 1].meteorites.count);
    }
  });
});

describe('recomandările', () => {
  it('propun cel mult trei ținte: următoarea stea sau o fabrică nouă', () => {
    const s = rich(createInitialState(), 1e4);
    const list = recommendations(s);
    expect(list.length).toBeGreaterThan(0);
    expect(list.length).toBeLessThanOrEqual(3);
    for (const item of list) expect(item.target).toBeGreaterThan(s.levels[item.owner]);
    expect(list.some((item) => item.owner === 'f2' && item.target === 1)).toBe(true);
  });
});
