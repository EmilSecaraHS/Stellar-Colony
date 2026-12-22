import { describe, expect, it } from 'vitest';
import { FACTORIES } from '../data/balance';
import { CHAPTERS, LEVELS } from '../data/config';
import { buildAntenna, buyLevels, buyPerk, createInitialState, harvest, meteoriteCount, travel, type GameState } from './engine';
import { chapterCount, chapterOf, chapterState, missionProgress, upgradeProgress, upgradeValue } from './missions';
import { Decimal } from './numbers';

const rich = (state: GameState) => ({ ...state, energy: new Decimal('1e60') });
const first = CHAPTERS[0];

/** O colonie cu toate fabricile deblocate, la sfârșitul sectorului 1. */
function endOfSector(): GameState {
  let s = rich({ ...createInitialState(), levels: { ...createInitialState().levels, ...Object.fromEntries(FACTORIES.map((f) => [f.id, 30])) } });
  s = buildAntenna(s);
  for (let i = 0; i < meteoriteCount(s); i++) s = harvest(s, i);
  return s;
}

describe('capitolele', () => {
  it('fiecare sector are capitolul lui, în ordine', () => {
    LEVELS.forEach((_, sector) => expect(CHAPTERS[chapterOf(sector)].sectors).toContain(sector));
    for (let i = 1; i < CHAPTERS.length; i++) expect(CHAPTERS[i].sectors[0]).toBeGreaterThan(CHAPTERS[i - 1].sectors[0]);
  });

  it('capitolul curent e cel al sectorului; cele de după sunt viitoare, cele de dinainte trecute', () => {
    const s = createInitialState();
    expect(chapterState(s, 0)).toBe('current');
    expect(chapterState(s, 1)).toBe('future');
    const later = travel(endOfSector());
    expect(chapterState(later, 0)).toBe('past');
    expect(chapterState(later, 1)).toBe('current');
  });
});

describe('misiunile', () => {
  it('deblocarea: în curs pentru fabrica următoare, blocată pentru cele de după, finalizată după cumpărare', () => {
    const s = createInitialState();
    expect(missionProgress(s, { kind: 'unlock', unit: 'f2' }, first).status).toBe('active');
    expect(missionProgress(s, { kind: 'unlock', unit: 'f3' }, first).status).toBe('locked');
    expect(missionProgress(buyLevels(rich(s), 'f2'), { kind: 'unlock', unit: 'f2' }, first)).toEqual({ status: 'done', fill: 1 });
  });

  it('nivelul: bara arată cât din drum s-a făcut', () => {
    const s = { ...createInitialState(), levels: { ...createInitialState().levels, f1: 10 } };
    expect(missionProgress(s, { kind: 'level', unit: 'f1', level: 25 }, first)).toEqual({ status: 'active', fill: 0.4 });
    expect(missionProgress(s, { kind: 'level', unit: 'f3', level: 25 }, first).status).toBe('locked');
  });

  it('suma strânsă înaintează în ordine de mărime', () => {
    const s = { ...createInitialState(), totalEarned: new Decimal(1e3) };
    expect(missionProgress(s, { kind: 'earn', amount: 1e9 }, first).fill).toBeCloseTo(1 / 3);
    expect(missionProgress({ ...s, totalEarned: new Decimal(1e9) }, { kind: 'earn', amount: 1e9 }, first).status).toBe('done');
  });

  it('Antena și meteoriții țin de sectorul capitolului și rămân finalizați după plecare', () => {
    const start = createInitialState();
    expect(missionProgress(start, { kind: 'antenna' }, first).status).toBe('locked');
    const done = endOfSector();
    expect(missionProgress(done, { kind: 'antenna' }, first).status).toBe('done');
    expect(missionProgress(done, { kind: 'meteorites' }, first).status).toBe('done');
    const next = travel(done);
    expect(missionProgress(next, { kind: 'antenna' }, first).status).toBe('done');
    expect(missionProgress(next, { kind: 'meteorites' }, first).status).toBe('done');
    expect(missionProgress(next, { kind: 'antenna' }, CHAPTERS[1]).status).toBe('active');
  });
});

describe('upgrade-urile', () => {
  it('treapta următoare e în curs, cele de după sunt blocate, cele cumpărate finalizate', () => {
    const s = rich(createInitialState());
    const second = { kind: 'multiplier', owner: 'f1', tier: 2 } as const;
    expect(upgradeProgress(s, { kind: 'multiplier', owner: 'f1', tier: 1 }).status).toBe('active');
    expect(upgradeProgress(s, second).status).toBe('locked');
    const bought = buyPerk(s, { kind: 'multiplier', owner: 'f1' });
    expect(upgradeProgress(bought, { kind: 'multiplier', owner: 'f1', tier: 1 }).status).toBe('done');
    expect(upgradeProgress(bought, second).status).toBe('active');
    expect(upgradeValue(second)).toBe(3);
  });

  it('perkurile unei fabrici blocate sunt blocate', () => {
    expect(upgradeProgress(rich(createInitialState()), { kind: 'multiplier', owner: 'f3', tier: 1 }).status).toBe('locked');
  });

  it('numără ce s-a terminat din capitol', () => {
    const { done, total } = chapterCount(createInitialState(), 0);
    expect(total).toBe(first.missions.length + first.upgrades.length);
    expect(done).toBe(0);
  });
});
