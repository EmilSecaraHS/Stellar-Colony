import { describe, expect, it } from 'vitest';
import {
  BLOOM_REWARD_SECONDS,
  BLOOM_SECONDS,
  BLOOM_TAP,
  BLOOM_WAIT_SECONDS,
  FACTORIES,
  MAX_LEVEL,
  METEORITE_SAP_SECONDS,
  MULTIPLIERS,
  REVENUES,
  SHOOT_BOOST,
  SHOOTS_PER_PART,
  SPEEDS,
  TRAIN_MAX_LEVEL,
  TRAIN_STAR,
} from '../data/balance';
import { LEVELS, TREE_PARTS } from '../data/config';
import { hireAgent } from './agents';
import { away, createInitialState, harvest, income, isPortalOpen, isSectorComplete, meteoriteCost, OWNERS, perTask, sectorStage, step, travel, type GameState } from './engine';
import { genesisBoost, isGenesisOpen, isRingDone, outpostCount, SEGMENTS, starlightRate } from './genesis';
import { chapterCount, chapterOf } from './missions';
import { Decimal } from './numbers';
import { lotId } from './city';
import { placeId } from './starMap';
import {
  agentSap,
  bestTrainee,
  bloomSeconds,
  canGrow,
  chooseTalent,
  growShoot,
  isBloomOpen,
  isPartDone,
  isTreeDone,
  isTreeOpen,
  PARTS,
  partsAt,
  partShoots,
  pickBloom,
  sapRate,
  shootCost,
  SHOOTS,
  talentBonus,
  talentCost,
  talentOf,
  teamBonus,
  trainAgent,
  trainCost,
  trainingOf,
  TREE_SECTORS,
} from './worldTree';

const [FIRST] = TREE_SECTORS;
const everyone = Object.fromEntries(OWNERS.map((owner) => [owner, true])) as GameState['agents'];
/** O colonie ajunsă în sectorul dat, cu toate clădirile la maximum, toate perkurile, steaua aprinsă și toți agenții angajați. */
const colony = (sector: number, more: Partial<GameState> = {}): GameState => ({
  ...createInitialState(),
  levels: Object.fromEntries(OWNERS.map((owner) => [owner, MAX_LEVEL])) as GameState['levels'],
  multipliers: Object.fromEntries(OWNERS.map((owner) => [owner, MULTIPLIERS.length])) as GameState['multipliers'],
  speeds: Object.fromEntries(FACTORIES.map((factory) => [factory.id, SPEEDS.length])) as GameState['speeds'],
  revenue: REVENUES.length,
  sector,
  segments: SEGMENTS,
  agents: everyone,
  unseen: [],
  ...more,
});
const allMeteorites = (sector: number) => Array.from({ length: LEVELS[sector].meteorites.count }, (_, i) => i);
const RICH = new Decimal('1e70');

describe('Copacul-lume', () => {
  it('are o parte cu nume pentru fiecare hartă a sezonului și câte un lăstar pentru fiecare fabrică', () => {
    expect(PARTS).toBe(7);
    expect(TREE_PARTS).toHaveLength(PARTS);
    expect(SHOOTS_PER_PART).toBe(FACTORIES.length);
    expect(SHOOTS).toBe(PARTS * SHOOTS_PER_PART);
  });

  it('nu există înainte de planetele vii: nici sevă, nici lăstari, nici flori de aur', () => {
    const s = colony(FIRST - 1, { energy: RICH, sap: RICH, antenna: true, harvested: allMeteorites(FIRST - 1) });
    expect(isTreeOpen(s)).toBe(false);
    expect(sapRate(s)).toBe(0);
    expect(shootCost(s)).toBeNull();
    expect(growShoot(s)).toBe(s);
    expect(trainAgent(s, 'f1')).toBe(s);
    expect(chooseTalent(s, 'f1', 'luck')).toBe(s);
    expect(step(s, 10).state).toMatchObject({ bloom: 0 });
    expect(step(s, 10).state.sap.eq(RICH)).toBe(true);
    expect(isPortalOpen(s)).toBe(true);
  });

  it('pe planetele vii, Genesis Engine s-a oprit, dar bonusul lui rămâne', () => {
    const s = colony(FIRST);
    expect(isGenesisOpen(s)).toBe(false);
    expect(outpostCount(s)).toBe(0);
    expect(starlightRate(s)).toBe(0);
    expect(isRingDone(s)).toBe(true);
    expect(genesisBoost(s)).toBeGreaterThan(40_000);
  });

  it('agenții angajați strâng sevă, iar talentul la viteză o înmulțește', () => {
    const s = colony(FIRST, { agents: { f1: true, f2: true } });
    const quiet = { ...s, talents: { f1: 'output', f2: 'output' } } as GameState;
    expect(sapRate(quiet)).toBeCloseTo(2 * agentSap(1));
    expect(sapRate({ ...quiet, talents: { f1: 'speed', f2: 'output' } })).toBeCloseTo(2 * agentSap(1) * (1 + talentBonus('speed', 1)));
    expect(step(quiet, 10).state.sap.toNumber()).toBeCloseTo(sapRate(quiet) * 10);
    // Și un agent oprit strânge sevă: oprit înseamnă doar că nu cumpără niveluri.
    expect(sapRate({ ...quiet, agents: { f1: true, f2: false } })).toBeCloseTo(sapRate(quiet));
    expect(agentSap(TRAIN_STAR)).toBeCloseTo((agentSap(TRAIN_STAR - 1) / (TRAIN_STAR - 1)) * TRAIN_STAR * 2);
  });

  it('un agent se poate angaja aici și pentru o clădire la nivelul maxim', () => {
    const s = colony(FIRST, { agents: {}, energy: RICH });
    expect(hireAgent(s, 'f8').agents).toEqual({ f8: true });
    expect(hireAgent({ ...s, sector: FIRST - 1 }, 'f8').agents).toEqual({});
  });

  it('antrenamentul costă Stellar Energy, câte un nivel, doar pentru agenții angajați', () => {
    const cost = trainCost(colony(FIRST), 'f3')!;
    const poor = colony(FIRST, { energy: cost.times(0.99) });
    expect(trainAgent(poor, 'f3')).toBe(poor);
    const after = trainAgent(colony(FIRST, { energy: cost }), 'f3');
    expect(after.energy.toNumber()).toBe(0);
    expect(trainingOf(after, 'f3')).toBe(2);
    expect(trainingOf(after, 'f4')).toBe(1);
    expect(trainCost(after, 'f3')!.gt(cost)).toBe(true);
    expect(trainCost(colony(FIRST, { agents: {} }), 'f3')).toBeNull();
    expect(trainCost(colony(FIRST, { training: { f3: TRAIN_MAX_LEVEL } }), 'f3')).toBeNull();
  });

  it('prima alegere a talentului e gratuită, următoarele costă cât un nivel', () => {
    const s = colony(FIRST);
    const other = talentOf(s, 'f1') === 'luck' ? 'output' : 'luck';
    expect(talentCost(s, 'f1')!.toNumber()).toBe(0);
    const chosen = chooseTalent(s, 'f1', other);
    expect(talentOf(chosen, 'f1')).toBe(other);
    expect(chooseTalent(chosen, 'f1', other)).toBe(chosen);
    expect(chooseTalent(chosen, 'f1', 'speed')).toBe(chosen);
    expect(talentCost(chosen, 'f1')!.eq(trainCost(chosen, 'f1')!)).toBe(true);
    const rich = chooseTalent({ ...chosen, energy: trainCost(chosen, 'f1')! }, 'f1', 'speed');
    expect(talentOf(rich, 'f1')).toBe('speed');
    expect(rich.energy.toNumber()).toBe(0);
  });

  it('talentul la producție crește energia întregii colonii, doar pe planetele vii', () => {
    const none = colony(FIRST, { talents: Object.fromEntries(OWNERS.map((owner) => [owner, 'speed'])) });
    const one = { ...none, talents: { ...none.talents, f1: 'output' } } as GameState;
    expect(teamBonus(one, 'output')).toBeCloseTo(talentBonus('output', 1));
    expect(income(one).div(income(none)).toNumber()).toBeCloseTo(1 + talentBonus('output', 1));
    const before = { ...one, sector: FIRST - 1 };
    expect(income(before).div(income({ ...none, sector: FIRST - 1 })).toNumber()).toBeCloseTo(1);
  });

  it('recomandă un agent angajat, iar când toți sunt la maximum, pe niciunul', () => {
    expect(OWNERS).toContain(bestTrainee(colony(FIRST)));
    expect(bestTrainee(colony(FIRST, { agents: { f5: true } }))).toBe('f5');
    expect(bestTrainee(colony(FIRST, { training: Object.fromEntries(OWNERS.map((owner) => [owner, TRAIN_MAX_LEVEL])) }))).toBeNull();
    expect(bestTrainee(colony(FIRST, { agents: {} }))).toBeNull();
  });

  it('floarea de aur aduce energie și sevă; dublu dacă o atinge jucătorul, altfel o culeg agenții', () => {
    const s = colony(FIRST);
    expect(pickBloom(s, income(s))).toBe(s);
    const open = step(s, BLOOM_SECONDS).state;
    expect(isBloomOpen(open)).toBe(true);
    const seconds = BLOOM_REWARD_SECONDS * (1 + teamBonus(s, 'luck'));
    expect(bloomSeconds(s, true)).toBeCloseTo(seconds * BLOOM_TAP);
    const picked = pickBloom(open, income(open));
    expect(picked.bloom).toBe(0);
    expect(picked.energy.minus(open.energy).div(income(open)).toNumber()).toBeCloseTo(seconds * BLOOM_TAP);
    expect(picked.sap.minus(open.sap).toNumber()).toBeCloseTo(sapRate(open) * seconds * BLOOM_TAP);
    // Neatinsă, e culeasă de agenți după un timp, la jumătate.
    const left = step(open, BLOOM_WAIT_SECONDS).state;
    expect(left.bloom).toBe(0);
    expect(left.sap.minus(open.sap).toNumber()).toBeCloseTo(sapRate(open) * (BLOOM_WAIT_SECONDS + seconds));
  });

  it('un lăstar crește producția tuturor clădirilor, nucleul inclus', () => {
    const cost = shootCost(colony(FIRST))!;
    const poor = colony(FIRST, { sap: cost.times(0.99) });
    expect(canGrow(poor)).toBe(false);
    expect(growShoot(poor)).toBe(poor);
    const before = colony(FIRST, { sap: cost });
    const after = growShoot(before);
    expect(after.sap.toNumber()).toBe(0);
    expect(after.shoots).toBe(1);
    for (const owner of OWNERS) expect(perTask(after, owner).div(perTask(before, owner)).toNumber()).toBeCloseTo(SHOOT_BOOST);
  });

  it('pe fiecare hartă se poate crește doar partea ei, iar portalul o așteaptă', () => {
    let s = colony(FIRST, { sap: RICH });
    for (let i = 0; i < SHOOTS; i++) s = growShoot(s);
    expect(s.shoots).toBe(SHOOTS_PER_PART);
    expect(isPartDone(s)).toBe(true);
    const next = { ...s, sector: FIRST + 1 };
    expect(partsAt(next.sector)).toBe(2);
    expect(isPartDone(next)).toBe(false);
    expect(partShoots(next)).toBe(0);

    const noPart = colony(FIRST, { antenna: true, harvested: allMeteorites(FIRST) });
    expect(sectorStage(noPart)).toBe('tree');
    expect(isSectorComplete(noPart)).toBe(false);
    expect(travel(noPart)).toBe(noPart);
    expect(sectorStage({ ...noPart, shoots: SHOOTS_PER_PART })).toBe('portal');
    expect(sectorStage(colony(FIRST, { antenna: true, shoots: SHOOTS_PER_PART }))).toBe('meteorites');
  });

  it('după ultima parte, copacul e înflorit și jocul e terminat', () => {
    const last = TREE_SECTORS[PARTS - 1];
    const s = colony(last, { antenna: true, harvested: allMeteorites(last), shoots: SHOOTS });
    expect(isTreeDone(s)).toBe(true);
    expect(shootCost(s)).toBeNull();
    expect(sectorStage(s)).toBe(last === LEVELS.length - 1 ? 'done' : 'portal');
  });

  it('un meteorit cules pe o planetă vie aduce și sevă', () => {
    const s = colony(FIRST, { antenna: true, energy: meteoriteCost(colony(FIRST, { antenna: true }))! });
    expect(harvest(s, 0).sap.toNumber()).toBeCloseTo(sapRate(s) * METEORITE_SAP_SECONDS);
  });

  it('în absență, agenții strâng sevă cât ține depozitul, iar floarea așteaptă deschisă', () => {
    const s = colony(FIRST);
    const short = away(s, 100);
    expect(short.sap.toNumber()).toBeCloseTo(sapRate(s) * 100);
    expect(short.state.bloom).toBe(100);
    const long = away(s, 1e7);
    expect(long.sap.toNumber()).toBeCloseTo(sapRate(s) * 3600);
    expect(long.state.bloom).toBe(BLOOM_SECONDS);
    expect(away(colony(0), 600).sap.toNumber()).toBe(0);
  });

  it('misiunile fiecărei planete se pot termina', () => {
    TREE_SECTORS.forEach((sector, i) => {
      const s = colony(sector, { antenna: true, harvested: allMeteorites(sector), shoots: (i + 1) * SHOOTS_PER_PART, training: { f1: TRAIN_MAX_LEVEL, f2: TRAIN_MAX_LEVEL }, found: Array.from({ length: placeId(sector + 1, 0) }, (_, id) => id), lots: Array.from({ length: lotId(sector + 1, 0) }, (_, id) => id) });
      const { done, total } = chapterCount(s, chapterOf(sector));
      expect(done).toBe(total);
      expect(chapterCount(colony(sector, { shoots: i * SHOOTS_PER_PART }), chapterOf(sector)).done).toBeLessThan(total);
    });
  });
});
