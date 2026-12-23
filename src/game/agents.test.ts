import { describe, expect, it } from 'vitest';
import { FACTORIES, MAX_LEVEL } from '../data/balance';
import { AGENT_NAMES, LEVELS, SECTOR_FACTORIES } from '../data/config';
import type { KeyValueStorage } from '../platform/storage';
import { agentCost, canHire, hireAgent, isHired, isWorking, nextUnlockCost, runAgents, setWorking } from './agents';
import { antennaCost, buyLevels, createInitialState, levelCost, meteoriteCost, OWNERS, travel, type GameState } from './engine';
import { Decimal } from './numbers';
import { serializeSave } from './save';
import { AWAY_AFTER_SECONDS, loadSession, SAVE_KEY } from './session';

const withEnergy = (s: GameState, energy: Decimal | number): GameState => ({ ...s, energy: new Decimal(energy) });
const levels = (all: number): GameState['levels'] => Object.fromEntries(OWNERS.map((owner) => [owner, all])) as GameState['levels'];

describe('angajarea', () => {
  it('costă o singură dată, iar agentul începe imediat lucrul', () => {
    const cost = agentCost('f1');
    const hired = hireAgent(withEnergy(createInitialState(), cost.plus(5)), 'f1');
    expect(hired.energy.toNumber()).toBe(5);
    expect(isWorking(hired, 'f1')).toBe(true);
    expect(hireAgent(withEnergy(hired, '1e30' as unknown as number), 'f1').energy.eq('1e30')).toBe(true);
  });

  it('cere bani destui și clădirea deblocată', () => {
    const start = createInitialState();
    const poor = withEnergy(start, agentCost('f1').minus(1));
    expect(hireAgent(poor, 'f1')).toBe(poor);
    const rich = withEnergy(start, 1e30);
    expect(canHire(rich, 'f2')).toBe(false);
    expect(hireAgent(rich, 'f2')).toBe(rich);
    expect(canHire(rich, 'core')).toBe(true);
    // La nivelul maxim, un agent nu ar mai avea ce cumpăra.
    expect(canHire({ ...rich, levels: levels(MAX_LEVEL) }, 'f1')).toBe(false);
  });

  it('un agent se poate opri și reporni; unul neangajat nu', () => {
    const hired = hireAgent(withEnergy(createInitialState(), 1e6), 'f1');
    const resting = setWorking(hired, 'f1', false);
    expect(isHired(resting, 'f1')).toBe(true);
    expect(isWorking(resting, 'f1')).toBe(false);
    expect(isWorking(setWorking(resting, 'f1', true), 'f1')).toBe(true);
    expect(setWorking(hired, 'f2', true)).toBe(hired);
  });

  it('agenții trec prin portal odată cu colonia', () => {
    const done: GameState = { ...createInitialState(), levels: levels(50), agents: { f1: true, f3: false }, antenna: true, harvested: Array.from({ length: LEVELS[0].meteorites.count }, (_, i) => i) };
    const next = travel(done);
    expect(next.sector).toBe(1);
    expect(next.agents).toEqual({ f1: true, f3: false });
  });
});

describe('munca agenților', () => {
  const working = (energy: Decimal | number, agents: GameState['agents'] = { f1: true }): GameState => withEnergy({ ...createInitialState(), agents }, energy);

  it('cumpără câte un nivel pe tură, doar la clădirea lor', () => {
    const next = runAgents(working(100));
    expect(next.levels.f1).toBe(2);
    expect(next.levels.core).toBe(1);
    expect(next.energy.eq(new Decimal(100).minus(levelCost('f1', 1)))).toBe(true);
  });

  it('un agent oprit nu cumpără nimic', () => {
    const resting = working(1e6, { f1: false });
    expect(runAgents(resting)).toBe(resting);
  });

  it('nu cheltuie banii strânși pentru deblocarea următoare', () => {
    // Exact cât costă fabrica a doua: niciun nivel care nu e mărunțiș nu se cumpără.
    const s = { ...working(levelCost('f2', 0), { f1: true, core: true }), levels: { ...createInitialState().levels, f1: 10 } };
    expect(runAgents(s)).toBe(s);
    expect(buyLevels(runAgents(s), 'f2').levels.f2).toBe(1);
  });

  it('nu cumpără niveluri care se amortizează greu, ca să rămână bani pentru perkuri', () => {
    const all = { ...levels(100), f8: 0 };
    const cost = levelCost('f1', 100);
    const s = withEnergy({ ...createInitialState(), levels: { ...all, f1: 100 }, agents: { f1: true } }, cost.times(2));
    expect(runAgents(s)).toBe(s);
    // Când același nivel devine mărunțiș, îl cumpără.
    expect(runAgents(withEnergy(s, cost.times(100))).levels.f1).toBe(101);
  });

  it('se oprește la nivelul maxim și nu deblochează nimic', () => {
    const s = withEnergy({ ...createInitialState(), levels: { ...createInitialState().levels, f1: MAX_LEVEL }, agents: { f1: true } }, 1e300);
    expect(runAgents(s)).toBe(s);
  });

  it('urmărește deblocarea următoare: fabrica, Antena, apoi meteoritul', () => {
    const s = createInitialState();
    expect(nextUnlockCost(s)!.eq(levelCost(FACTORIES[1].id, 0))).toBe(true);
    const built: GameState = { ...s, levels: levels(1) };
    expect(nextUnlockCost(built)!.eq(antennaCost(built))).toBe(true);
    const antenna: GameState = { ...built, antenna: true };
    expect(nextUnlockCost(antenna)!.eq(meteoriteCost(antenna)!)).toBe(true);
    expect(nextUnlockCost({ ...antenna, harvested: Array.from({ length: LEVELS[0].meteorites.count }, (_, i) => i) })).toBeNull();
  });
});

describe('agenții în sesiune', () => {
  const START = 1_800_000_000_000;
  const open = async (state: GameState) => {
    const items = new Map([[SAVE_KEY, serializeSave({ state, savedAt: START })]]);
    const storage: KeyValueStorage = { get: async (key) => items.get(key) ?? null, set: async (key, value) => void items.set(key, value) };
    const clock = { time: START };
    return { clock, session: await loadSession(storage, () => clock.time) };
  };
  const hired = (): GameState => ({ ...createInitialState(), agents: { f1: true, core: true } });

  it('cumpără singuri cât jocul e deschis', async () => {
    const { clock, session } = await open(hired());
    for (let i = 0; i < 300; i++) {
      clock.time += 100;
      session.update();
    }
    expect(session.getState().levels.f1).toBeGreaterThan(5);
  });

  it('nu lucrează cât jucătorul lipsește', async () => {
    const { clock, session } = await open(hired());
    clock.time += (AWAY_AFTER_SECONDS + 600) * 1000;
    expect(session.update().away).not.toBeNull();
    expect(session.getState().levels).toEqual(createInitialState().levels);
  });
});

describe('numele', () => {
  it('fiecare sector are 8 fabrici, iar niciun nume nu se repetă', () => {
    expect(SECTOR_FACTORIES).toHaveLength(LEVELS.length);
    const names = SECTOR_FACTORIES.flatMap((set) => set.map((factory) => factory.name));
    expect(names).toHaveLength(LEVELS.length * FACTORIES.length);
    expect(new Set(names).size).toBe(names.length);
    expect(new Set(Object.values(AGENT_NAMES)).size).toBe(OWNERS.length);
  });
});
