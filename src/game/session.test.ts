import { describe, expect, it } from 'vitest';
import type { KeyValueStorage } from '../platform/storage';
import { CORE, PACE } from '../data/balance';
import { buyLevels, createInitialState, storageCapacity, type GameState } from './engine';
import { Decimal } from './numbers';
import { parseSave, serializeSave } from './save';
import { AWAY_AFTER_SECONDS, BACKUP_KEY_PREFIX, loadSession, SAVE_KEY } from './session';

const START = 1_800_000_000_000;
/** Cât eliberează nucleul pe secundă, la nivelul 1, și cât îi încape în depozit (o oră). */
const CORE_RATE = CORE.rate * PACE;
const CAPACITY = CORE_RATE * 3600;
const MINUTE = 60_000;
const HOUR = 3_600_000;

function memoryStorage(initial: Record<string, string> = {}) {
  const items = new Map(Object.entries(initial));
  const storage: KeyValueStorage = {
    get: async (key) => items.get(key) ?? null,
    set: async (key, value) => void items.set(key, value),
  };
  return { items, storage };
}

function fakeClock(time = START) {
  const clock = { time, now: () => clock.time };
  return clock;
}

/** Prima fabrică la nivelul 100 produce 4.000 pe secundă, mult peste cele 60 eliberate de nucleu. */
function busyColony(): GameState {
  const s = createInitialState();
  return { ...s, levels: { ...s.levels, f1: 100 } };
}

const savedAt = (time: number, state = createInitialState()) => ({
  [SAVE_KEY]: serializeSave({ state, savedAt: time }),
});

const total = (s: GameState) => s.energy.plus(s.stock).toNumber();

describe('încărcare și salvare', () => {
  it('începe un joc nou fără salvare', async () => {
    const session = await loadSession(memoryStorage().storage, fakeClock().now);
    expect(session.status).toBe('new');
    expect(session.getState().levels.f1).toBe(1);
  });

  it('progresul rămâne după repornire', async () => {
    const { storage } = memoryStorage();
    const clock = fakeClock();
    const first = await loadSession(storage, clock.now);
    first.apply((s) => buyLevels({ ...s, energy: new Decimal(100) }, 'f1', 5));
    expect(await first.save()).toBe(true);

    const second = await loadSession(storage, clock.now);
    expect(second.status).toBe('loaded');
    expect(second.getState().levels.f1).toBe(6);
    expect(second.getState().energy.toNumber()).toBe(19);
  });

  it('o eroare la scriere nu oprește jocul', async () => {
    const storage: KeyValueStorage = {
      get: async () => null,
      set: async () => {
        throw new Error('spațiu plin');
      },
    };
    const clock = fakeClock();
    const session = await loadSession(storage, clock.now);
    expect(await session.save()).toBe(false);
    clock.time += 6000;
    session.update();
    expect(total(session.getState())).toBeCloseTo(15 * PACE);
  });
});

describe('jocul deschis', () => {
  it('simulează timpul scurs și raportează ce s-a terminat', async () => {
    const clock = fakeClock();
    const session = await loadSession(memoryStorage().storage, clock.now);
    clock.time += 6000;
    const { tasks, away } = session.update();
    expect(tasks.f1).toBe(6);
    expect(tasks.core).toBe(1);
    expect(away).toBeNull();
    expect(total(session.getState())).toBeCloseTo(15 * PACE);
  });
});

describe('absența', () => {
  it('o salvare veche de o oră se tratează ca absență', async () => {
    const session = await loadSession(memoryStorage(savedAt(START - HOUR, busyColony())).storage, fakeClock().now);
    const { away } = session.update();
    expect(away?.seconds).toBe(3600);
    expect(away?.gathered.eq(storageCapacity(busyColony()))).toBe(true);
    expect(away?.lost.gt(0)).toBe(true);
    expect(away?.sold.toNumber()).toBeCloseTo(CAPACITY);
    expect(session.getState().energy.toNumber()).toBeCloseTo(CAPACITY);
  });

  it('eliberează pe loc doar cât putea elibera nucleul în acel timp', async () => {
    const session = await loadSession(
      memoryStorage(savedAt(START - 10 * MINUTE, busyColony())).storage,
      fakeClock().now,
    );
    expect(session.update().away?.sold.toNumber()).toBeCloseTo(600 * CORE_RATE);
    expect(session.getState().stock.toNumber()).toBeCloseTo(CAPACITY - 600 * CORE_RATE);
  });

  it('o pauză scurtă e joc obișnuit, fără mesaj', async () => {
    const seconds = AWAY_AFTER_SECONDS / 2;
    const session = await loadSession(memoryStorage(savedAt(START - seconds * 1000)).storage, fakeClock().now);
    expect(session.update().away).toBeNull();
    expect(total(session.getState())).toBeCloseTo(2.5 * PACE * seconds);
  });

  it('un ceas dat înapoi nu aduce și nu ia nimic', async () => {
    const session = await loadSession(memoryStorage(savedAt(START + HOUR, busyColony())).storage, fakeClock().now);
    expect(session.update().away).toBeNull();
    expect(session.getState().energy.toNumber()).toBe(0);
  });

  it('același interval nu se plătește de două ori', async () => {
    const { storage } = memoryStorage(savedAt(START - HOUR, busyColony()));
    const clock = fakeClock();
    const first = await loadSession(storage, clock.now);
    first.update();
    await first.save();
    const again = await loadSession(storage, clock.now);
    expect(again.update().away).toBeNull();
    expect(again.getState().energy.toNumber()).toBeCloseTo(CAPACITY);
  });

  it('o pauză lungă în fundal devine absență, raportată după revenire', async () => {
    const clock = fakeClock();
    const session = await loadSession(memoryStorage(savedAt(START, busyColony())).storage, clock.now);
    await session.pause();
    clock.time += 2 * HOUR;
    expect(session.update().away).toBeNull();
    session.resume();
    expect(session.update().away?.seconds).toBe(7200);
  });

  it('pause și resume repetate nu dublează câștigul', async () => {
    const clock = fakeClock();
    const session = await loadSession(memoryStorage(savedAt(START, busyColony())).storage, clock.now);
    await session.pause();
    clock.time += 10 * MINUTE;
    await session.pause();
    session.resume();
    session.resume();
    expect(session.update().away?.sold.toNumber()).toBeCloseTo(600 * CORE_RATE);
    expect(session.update().away).toBeNull();
    expect(session.getState().energy.toNumber()).toBeCloseTo(600 * CORE_RATE);
  });

  it('o salvare făcută în fundal păstrează ora la care e calculată starea', async () => {
    const { storage, items } = memoryStorage(savedAt(START));
    const clock = fakeClock();
    const session = await loadSession(storage, clock.now);
    await session.pause();
    clock.time += HOUR;
    await session.save();
    expect(parseSave(items.get(SAVE_KEY)!).savedAt).toBe(START);
  });
});

describe('salvări care nu pot fi folosite', () => {
  it('una din pădure: copie de rezervă și colonie nouă', async () => {
    const old = JSON.stringify({ version: 1, savedAt: START, state: { acorns: '5' } });
    const { storage, items } = memoryStorage({ [SAVE_KEY]: old });
    const session = await loadSession(storage, fakeClock().now);
    expect(session.status).toBe('outdated');
    expect(items.get(BACKUP_KEY_PREFIX + START)).toBe(old);
    await session.save();
    expect(parseSave(items.get(SAVE_KEY)!).state.levels.f1).toBe(1);
  });

  it('una coruptă: copie de rezervă și joc nou', async () => {
    const { storage, items } = memoryStorage({ [SAVE_KEY]: '{stricat' });
    const session = await loadSession(storage, fakeClock().now);
    expect(session.status).toBe('recovered');
    expect(items.get(BACKUP_KEY_PREFIX + START)).toBe('{stricat');
  });

  it('nu suprascrie salvarea dacă nu o poate copia', async () => {
    let stored = '{stricat';
    const storage: KeyValueStorage = {
      get: async () => stored,
      set: async (key, value) => {
        if (key !== SAVE_KEY) throw new Error('spațiu plin');
        stored = value;
      },
    };
    const session = await loadSession(storage, fakeClock().now);
    expect(session.status).toBe('readonly');
    expect(await session.save()).toBe(false);
    expect(stored).toBe('{stricat');
  });

  it('nu scrie nimic dacă citirea eșuează', async () => {
    let writes = 0;
    const storage: KeyValueStorage = {
      get: async () => {
        throw new Error('citire eșuată');
      },
      set: async () => void writes++,
    };
    const session = await loadSession(storage, fakeClock().now);
    await session.pause();
    expect(session.status).toBe('readonly');
    expect(writes).toBe(0);
  });
});
