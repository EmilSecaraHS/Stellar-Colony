import { describe, expect, it } from 'vitest';
import { buyPerk, createInitialState, type GameState } from './engine';
import { Decimal } from './numbers';
import { OutdatedSaveError, parseSave, SAVE_VERSION, serializeSave } from './save';

const START = 1_800_000_000_000;

function sample(): GameState {
  const s = buyPerk({ ...createInitialState(), energy: new Decimal('1e400') }, { kind: 'multiplier', owner: 'f1' });
  return {
    ...s,
    stock: new Decimal(14.5),
    levels: { ...s.levels, f2: 12 },
    progress: { ...s.progress, f1: 0.25 },
    sector: 2,
  };
}

function errorOf(fn: () => unknown): unknown {
  try {
    fn();
  } catch (error) {
    return error;
  }
  return null;
}

describe('formatul salvării', () => {
  it('păstrează toată starea, inclusiv sumele foarte mari', () => {
    const state = sample();
    const loaded = parseSave(serializeSave({ state, savedAt: START }));
    expect(loaded.savedAt).toBe(START);
    expect(loaded.state.energy.eq(state.energy)).toBe(true);
    expect(loaded.state.stock.toNumber()).toBe(14.5);
    expect(loaded.state.levels).toEqual(state.levels);
    expect(loaded.state.progress).toEqual(state.progress);
    expect(loaded.state.multipliers).toEqual(state.multipliers);
    expect(loaded.state.sector).toBe(2);
  });

  it('recunoaște o salvare din pădure (versiunile 1 și 2)', () => {
    const old = JSON.stringify({ version: 1, savedAt: START, state: { acorns: '5', animals: {}, upgrades: [] } });
    expect(errorOf(() => parseSave(old))).toBeInstanceOf(OutdatedSaveError);
  });

  it('o salvare fără sector pornește din primul sector', () => {
    const data = JSON.parse(serializeSave({ state: createInitialState(), savedAt: START }));
    delete data.state.sector;
    expect(parseSave(JSON.stringify(data)).state.sector).toBe(0);
  });

  it('păstrează unitățile nedeschise (punctul roșu)', () => {
    const state = { ...createInitialState(), unseen: ['f2', 'f3'] as GameState['unseen'] };
    expect(parseSave(serializeSave({ state, savedAt: START })).state.unseen).toEqual(['f2', 'f3']);
  });

  it('o salvare din versiunea 3 se citește mai departe, cu unitatea disponibilă marcată ca nouă', () => {
    const data = JSON.parse(serializeSave({ state: { ...sample(), sector: 0 }, savedAt: START }));
    data.version = 3;
    delete data.state.unseen;
    const loaded = parseSave(JSON.stringify(data)).state;
    expect(loaded.levels.f2).toBe(12);
    expect(loaded.unseen).toEqual(['f3']);
  });

  it('păstrează Antena și meteoriții culeși', () => {
    const state = { ...createInitialState(), antenna: true, harvested: [4, 0, 7] };
    const loaded = parseSave(serializeSave({ state, savedAt: START })).state;
    expect(loaded.antenna).toBe(true);
    expect(loaded.harvested).toEqual([4, 0, 7]);
  });

  it('păstrează agenții; o salvare de dinaintea lor nu are niciunul', () => {
    const state: GameState = { ...sample(), agents: { f1: true, f2: false, core: true } };
    const raw = serializeSave({ state, savedAt: START });
    expect(parseSave(raw).state.agents).toEqual({ f1: true, f2: false, core: true });
    const data = JSON.parse(raw);
    delete data.state.agents;
    expect(parseSave(JSON.stringify(data)).state.agents).toEqual({});
  });

  it('păstrează Genesis Engine; o salvare de dinaintea lui pornește de la zero', () => {
    const state: GameState = { ...sample(), sector: 7, starlight: new Decimal('1.5e6'), outposts: [4, 1, 12, 1, 1, 1, 2], segments: 11 };
    const raw = serializeSave({ state, savedAt: START });
    const loaded = parseSave(raw).state;
    expect(loaded.starlight.toNumber()).toBe(1.5e6);
    expect(loaded.outposts).toEqual(state.outposts);
    expect(loaded.segments).toBe(11);
    const data = JSON.parse(raw);
    for (const key of ['starlight', 'outposts', 'segments']) delete data.state[key];
    const old = parseSave(JSON.stringify(data)).state;
    expect(old.starlight.toNumber()).toBe(0);
    expect(old.outposts).toEqual([]);
    expect(old.segments).toBe(0);
  });

  it('păstrează orașele; o salvare de dinaintea lor nu are nicio bucată', () => {
    const state: GameState = { ...sample(), lots: [0, 7, 23, 24] };
    const raw = serializeSave({ state, savedAt: START });
    expect(parseSave(raw).state.lots).toEqual([0, 7, 23, 24]);
    const data = JSON.parse(raw);
    delete data.state.lots;
    expect(parseSave(JSON.stringify(data)).state.lots).toEqual([]);
  });

  it('păstrează Copacul-lume; o salvare de dinaintea lui pornește de la zero', () => {
    const state: GameState = {
      ...sample(),
      sector: 13,
      segments: 48,
      sap: new Decimal('2.5e7'),
      shoots: 19,
      training: { f1: 12, core: 3 },
      talents: { f1: 'luck', f2: 'output' },
      bloom: 42.5,
    };
    const raw = serializeSave({ state, savedAt: START });
    const loaded = parseSave(raw).state;
    expect(loaded.sap.toNumber()).toBe(2.5e7);
    expect(loaded).toMatchObject({ shoots: 19, training: { f1: 12, core: 3 }, talents: { f1: 'luck', f2: 'output' }, bloom: 42.5 });
    const data = JSON.parse(raw);
    for (const key of ['sap', 'shoots', 'training', 'talents', 'bloom']) delete data.state[key];
    const old = parseSave(JSON.stringify(data)).state;
    expect(old.sap.toNumber()).toBe(0);
    expect(old).toMatchObject({ shoots: 0, training: {}, talents: {}, bloom: 0 });
  });

  it('o fabrică lipsă din salvare primește valorile de pornire', () => {
    const data = JSON.parse(serializeSave({ state: createInitialState(), savedAt: START }));
    delete data.state.levels.f6;
    expect(parseSave(JSON.stringify(data)).state.levels.f6).toBe(0);
  });

  const valid = () => JSON.parse(serializeSave({ state: createInitialState(), savedAt: START }));
  const withState = (changes: object) => JSON.stringify({ ...valid(), state: { ...valid().state, ...changes } });

  it.each([
    ['text care nu e JSON', 'energie'],
    ['null', 'null'],
    ['versiune viitoare', JSON.stringify({ ...valid(), version: SAVE_VERSION + 1 })],
    ['unitate nouă inexistentă', withState({ unseen: ['f99'] })],
    ['meteoriți fără Antenă', withState({ harvested: [1] })],
    ['același meteorit de două ori', withState({ antenna: true, harvested: [2, 2] })],
    ['meteorit inexistent', withState({ antenna: true, harvested: [99] })],
    ['antenă care nu e da/nu', withState({ antenna: 'yes' })],
    ['bucată de oraș de două ori', withState({ lots: [3, 3] })],
    ['bucată de oraș inexistentă', withState({ lots: [9999] })],
    ['agent la o fabrică blocată', withState({ agents: { f8: true } })],
    ['agent inexistent', withState({ agents: { f99: true } })],
    ['agent care nu e pornit sau oprit', withState({ agents: { f1: 'yes' } })],
    ['fără oră', JSON.stringify({ ...valid(), savedAt: null })],
    ['sumă negativă', withState({ energy: '-5' })],
    ['sumă NaN', withState({ stock: 'NaN' })],
    ['nivel peste 200', withState({ levels: { f1: 201 } })],
    ['nivel fracționar', withState({ levels: { f1: 1.5 } })],
    ['nucleu la nivelul 0', withState({ levels: { core: 0 } })],
    ['progres peste 1', withState({ progress: { f1: 1.2 } })],
    ['prea multe perkuri', withState({ multipliers: { f1: 7 } })],
    ['sector inexistent', withState({ sector: 99 })],
    ['segmente prea multe', withState({ segments: 99 })],
    ['lăstari prea mulți', withState({ shoots: 99 })],
    ['talent inexistent', withState({ talents: { f1: 'magic' } })],
    ['talent la un agent inexistent', withState({ talents: { f99: 'luck' } })],
    ['antrenament la nivelul 0', withState({ training: { f1: 0 } })],
    ['floare de aur prea bătrână', withState({ bloom: 1e6 })],
    ['avanpost la nivelul 0', withState({ outposts: [1, 0] })],
    ['avanposturi care nu sunt o listă', withState({ outposts: 3 })],
    ['Starlight negativ', withState({ starlight: '-1' })],
  ])('respinge: %s', (_name, raw) => {
    const error = errorOf(() => parseSave(raw));
    expect(error).toBeInstanceOf(Error);
    expect(error).not.toBeInstanceOf(OutdatedSaveError);
  });
});
