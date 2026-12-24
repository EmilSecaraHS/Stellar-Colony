import { describe, expect, it } from 'vitest';
import { FACTORIES, MAX_LEVEL, METEORITE_STARLIGHT_SECONDS, OUTPOST_MAX_LEVEL, OUTPOST_STAR, SEGMENT_BOOST, SEGMENTS_PER_RING } from '../data/balance';
import { LEVELS, RING_NAMES } from '../data/config';
import { away, createInitialState, harvest, income, isPortalOpen, isSectorComplete, meteoriteCost, meteoriteCount, OWNERS, perTask, sectorStage, step, travel, type GameState } from './engine';
import {
  bestOutpost,
  canForge,
  forgeSegment,
  GENESIS_SECTORS,
  isGenesisDone,
  isGenesisOpen,
  isRingDone,
  outpostCost,
  outpostCount,
  outpostRate,
  RINGS,
  ringSegments,
  SEGMENTS,
  segmentCost,
  starlightRate,
  upgradeOutpost,
} from './genesis';
import { chapterCount, chapterOf } from './missions';
import { Decimal } from './numbers';

const [FIRST] = GENESIS_SECTORS;
/** O colonie ajunsă în sectorul dat, cu toate clădirile la maximum. */
const colony = (sector: number, more: Partial<GameState> = {}): GameState => ({
  ...createInitialState(),
  levels: Object.fromEntries(OWNERS.map((owner) => [owner, MAX_LEVEL])) as GameState['levels'],
  sector,
  unseen: [],
  ...more,
});
const allMeteorites = (sector: number) => Array.from({ length: LEVELS[sector].meteorites.count }, (_, i) => i);
const RICH = new Decimal('1e60');

describe('Genesis Engine', () => {
  it('are un inel cu nume pentru fiecare hartă a sezonului și câte un segment pentru fiecare fabrică', () => {
    expect(RINGS).toBe(6);
    expect(RING_NAMES).toHaveLength(RINGS);
    expect(SEGMENTS_PER_RING).toBe(FACTORIES.length);
    expect(SEGMENTS).toBe(RINGS * SEGMENTS_PER_RING);
  });

  it('nu există în sezonul 1: nici Starlight, nici segmente, iar sectoarele se termină ca înainte', () => {
    const s = colony(FIRST - 1, { energy: RICH, starlight: RICH, antenna: true, harvested: allMeteorites(FIRST - 1) });
    expect(isGenesisOpen(s)).toBe(false);
    expect(outpostCount(s)).toBe(0);
    expect(starlightRate(s)).toBe(0);
    expect(segmentCost(s)).toBeNull();
    expect(forgeSegment(s)).toBe(s);
    expect(upgradeOutpost(s, 0)).toBe(s);
    expect(step(s, 10).state.starlight.eq(RICH)).toBe(true);
    expect(isPortalOpen(s)).toBe(true);
  });

  it('toate lumile terminate trimit Starlight, iar fiecare hartă nouă mai aduce una', () => {
    const s = colony(FIRST);
    expect(outpostCount(s)).toBe(FIRST);
    const rate = starlightRate(s);
    expect(rate).toBeGreaterThan(0);
    expect(step(s, 10).state.starlight.toNumber()).toBeCloseTo(rate * 10);
    const next = travel(colony(FIRST, { segments: SEGMENTS_PER_RING, antenna: true, harvested: allMeteorites(FIRST), outposts: [3, 1, 1, 1, 2] }));
    expect(next.sector).toBe(FIRST + 1);
    expect(next.outposts).toEqual([3, 1, 1, 1, 2]);
    expect(starlightRate(next)).toBeCloseTo(starlightRate({ ...next, sector: FIRST }) + outpostRate(FIRST, 1));
  });

  it('un avanpost se îmbunătățește cu Stellar Energy, câte un nivel', () => {
    const cost = outpostCost(colony(FIRST), 2)!;
    const poor = colony(FIRST, { energy: cost.times(0.99) });
    expect(upgradeOutpost(poor, 2)).toBe(poor);
    const after = upgradeOutpost(colony(FIRST, { energy: cost }), 2);
    expect(after.energy.toNumber()).toBe(0);
    expect(after.outposts).toEqual([1, 1, 2, 1, 1]);
    expect(starlightRate(after)).toBeGreaterThan(starlightRate(poor));
    expect(outpostCost(after, 2)!.gt(cost)).toBe(true);
    for (const world of [-1, FIRST, 1.5, NaN]) expect(upgradeOutpost(colony(FIRST, { energy: RICH }), world)).toMatchObject({ outposts: [] });
    expect(outpostCost(colony(FIRST, { outposts: [OUTPOST_MAX_LEVEL] }), 0)).toBeNull();
  });

  it('la fiecare stea, producția unui avanpost se dublează', () => {
    const before = outpostRate(0, OUTPOST_STAR - 1);
    expect(outpostRate(0, OUTPOST_STAR)).toBeCloseTo((before / (OUTPOST_STAR - 1)) * OUTPOST_STAR * 2);
  });

  it('recomandă un avanpost care există, iar când toate sunt la maximum, niciunul', () => {
    const best = bestOutpost(colony(FIRST));
    expect(best).toBeGreaterThanOrEqual(0);
    expect(best).toBeLessThan(FIRST);
    expect(bestOutpost(colony(FIRST, { outposts: Array(FIRST).fill(OUTPOST_MAX_LEVEL) }))).toBeNull();
    expect(bestOutpost(colony(0))).toBeNull();
  });

  it('un segment crește producția tuturor clădirilor, nucleul inclus', () => {
    const cost = segmentCost(colony(FIRST))!;
    const poor = colony(FIRST, { starlight: cost.times(0.99) });
    expect(canForge(poor)).toBe(false);
    expect(forgeSegment(poor)).toBe(poor);
    const before = colony(FIRST, { starlight: cost });
    const after = forgeSegment(before);
    expect(after.starlight.toNumber()).toBe(0);
    expect(after.segments).toBe(1);
    for (const owner of OWNERS) expect(perTask(after, owner).div(perTask(before, owner)).toNumber()).toBeCloseTo(SEGMENT_BOOST);
    expect(income(after).div(income(before)).toNumber()).toBeCloseTo(SEGMENT_BOOST);
  });

  it('pe fiecare hartă se poate construi doar inelul ei', () => {
    let s = colony(FIRST, { starlight: RICH });
    for (let i = 0; i < SEGMENTS; i++) s = forgeSegment(s);
    expect(s.segments).toBe(SEGMENTS_PER_RING);
    expect(isRingDone(s)).toBe(true);
    expect(ringSegments(s)).toBe(SEGMENTS_PER_RING);
    const next = { ...s, sector: FIRST + 1 };
    expect(isRingDone(next)).toBe(false);
    expect(ringSegments(next)).toBe(0);
    expect(forgeSegment(next).segments).toBe(SEGMENTS_PER_RING + 1);
  });

  it('portalul se deschide abia când și meteoriții, și inelul sunt gata', () => {
    const noRing = colony(FIRST, { antenna: true, harvested: allMeteorites(FIRST) });
    expect(sectorStage(noRing)).toBe('ring');
    expect(isPortalOpen(noRing)).toBe(false);
    expect(travel(noRing)).toBe(noRing);
    const ringOnly = colony(FIRST, { antenna: true, segments: SEGMENTS_PER_RING });
    expect(sectorStage(ringOnly)).toBe('meteorites');
    expect(isSectorComplete(ringOnly)).toBe(false);
    expect(sectorStage({ ...noRing, segments: SEGMENTS_PER_RING })).toBe('portal');
  });

  it('după ultimul inel, steaua e aprinsă și jocul e terminat', () => {
    const last = GENESIS_SECTORS[RINGS - 1];
    const s = colony(last, { antenna: true, harvested: allMeteorites(last), segments: SEGMENTS });
    expect(isGenesisDone(s)).toBe(true);
    expect(segmentCost(s)).toBeNull();
    expect(sectorStage(s)).toBe(last === LEVELS.length - 1 ? 'done' : 'portal');
  });

  it('un meteorit cules în sezon aduce și Starlight', () => {
    const s = colony(FIRST, { antenna: true, energy: meteoriteCost(colony(FIRST, { antenna: true }))! });
    expect(harvest(s, 0).starlight.toNumber()).toBeCloseTo(starlightRate(s) * METEORITE_STARLIGHT_SECONDS);
    expect(meteoriteCount(s)).toBe(LEVELS[FIRST].meteorites.count);
  });

  it('în absență, avanposturile lucrează cât ține depozitul nucleului', () => {
    const s = colony(FIRST);
    expect(away(s, 600).starlight.toNumber()).toBeCloseTo(starlightRate(s) * 600);
    expect(away(s, 1e7).starlight.toNumber()).toBeCloseTo(starlightRate(s) * 3600);
    expect(away(colony(0), 600).starlight.toNumber()).toBe(0);
  });

  it('misiunile capitolului urmăresc avanposturile și inelul', () => {
    const chapter = chapterOf(FIRST);
    const start = chapterCount(colony(FIRST), chapter).done;
    expect(chapterCount(colony(FIRST, { outposts: [1, 5] }), chapter).done).toBe(start + 1);
    expect(chapterCount(colony(FIRST, { outposts: [1, 5], segments: SEGMENTS_PER_RING }), chapter).done).toBeGreaterThan(start + 1);
  });
});
