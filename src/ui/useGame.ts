import { useCallback, useEffect, useRef, useState } from 'react';
import type { GameState, Tasks } from '../game/engine';
import type { Decimal } from '../game/numbers';
import { loadSession, type AwayReport, type GameSession, type LoadStatus } from '../game/session';
import { watchVisibility } from '../platform/lifecycle';
import type { KeyValueStorage } from '../platform/storage';

/** Primește, la fiecare actualizare, ciclurile terminate și energia eliberată de nucleu. */
export type TasksListener = (tasks: Tasks, earned: Decimal) => void;

const UPDATE_MS = 100;
const AUTOSAVE_MS = 10_000;

export interface Game {
  state: GameState;
  status: LoadStatus;
  saveFailed: boolean;
  /** Raportul ultimei absențe, până îl închide jucătorul. */
  away: AwayReport | null;
  dismissAway: () => void;
  /** O acțiune a jucătorului (o cumpărare). Se salvează imediat. */
  act: (action: (state: GameState) => GameState) => void;
  /** Salvează progresul acum, de exemplu înainte de trecerea prin portal. Întoarce false dacă nu s-a putut. */
  save: () => Promise<boolean>;
  /** Starea cea mai nouă, fără să aștepte o randare (pentru animații). */
  getState: () => GameState;
  /** Anunță la fiecare actualizare ce cicluri s-au terminat și câtă energie a eliberat nucleul. Întoarce funcția de dezabonare. */
  onTasks: (listener: TasksListener) => () => void;
}

/**
 * Încarcă jocul din `storage` și îl ține la zi. Întoarce null până la finalul încărcării (și cât `storage` e null).
 * Dacă se schimbă stocarea, jocul se încarcă din cea nouă.
 */
export function useGame(storage: KeyValueStorage | null): Game | null {
  const sessionRef = useRef<GameSession | null>(null);
  const listeners = useRef(new Set<TasksListener>());
  const [state, setState] = useState<GameState | null>(null);
  const [status, setStatus] = useState<LoadStatus>('new');
  const [saveFailed, setSaveFailed] = useState(false);
  const [away, setAway] = useState<AwayReport | null>(null);
  const stateRef = useRef<GameState | null>(null);
  stateRef.current = state;

  useEffect(() => {
    if (!storage) return;
    let cancelled = false;
    let stop = () => {};

    loadSession(storage).then((session) => {
      if (cancelled) return;
      sessionRef.current = session;
      const save = () => session.save().then((saved) => setSaveFailed(!saved));
      const tick = () => {
        const update = session.update();
        if (update.away && (update.away.gathered.gt(0) || update.away.lost.gt(0))) setAway(update.away);
        for (const listener of listeners.current) listener(update.tasks, update.earned);
        setState(session.getState());
      };

      const updates = setInterval(tick, UPDATE_MS);
      const autosave = setInterval(save, AUTOSAVE_MS);
      const unwatch = watchVisibility(
        () => void session.pause(),
        () => {
          session.resume();
          tick();
        },
      );
      stop = () => {
        clearInterval(updates);
        clearInterval(autosave);
        unwatch();
        sessionRef.current = null;
      };

      setStatus(session.status);
      setAway(null);
      tick();
      save();
    });

    return () => {
      cancelled = true;
      stop();
    };
  }, [storage]);

  const onTasks = useCallback((listener: TasksListener) => {
    listeners.current.add(listener);
    return () => {
      listeners.current.delete(listener);
    };
  }, []);

  const dismissAway = useCallback(() => setAway(null), []);
  const getState = useCallback(() => sessionRef.current?.getState() ?? stateRef.current!, []);

  const act = useCallback((action: (current: GameState) => GameState) => {
    const session = sessionRef.current;
    if (!session) return;
    session.apply(action);
    setState(session.getState());
    session.save().then((saved) => setSaveFailed(!saved));
  }, []);

  const save = useCallback(async () => {
    const session = sessionRef.current;
    if (!session) return false;
    const saved = await session.save();
    setSaveFailed(!saved);
    return saved;
  }, []);

  if (!state) return null;
  return { state, status, saveFailed, away, dismissAway, act, save, getState, onTasks };
}
