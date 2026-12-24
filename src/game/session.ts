import { AGENT_SECONDS } from '../data/balance';
import type { KeyValueStorage } from '../platform/storage';
import { runAgents } from './agents';
import { away, createInitialState, sellGathered, step, type GameState, type Tasks } from './engine';
import { Decimal } from './numbers';
import { OutdatedSaveError, parseSave, serializeSave, type SaveData } from './save';

export const SAVE_KEY = 'padure.save';
export const BACKUP_KEY_PREFIX = 'padure.save.backup.';
/** O pauză mai lungă de atât e absență: nucleul doar strânge în depozit. */
export const AWAY_AFTER_SECONDS = 60;
/** Cât jocul e deschis, timpul se simulează în pași de cel mult o secundă. */
const MAX_STEP_SECONDS = 1;

export interface AwayReport {
  seconds: number;
  /** Ce a strâns nucleul în depozit cât jucătorul a lipsit. */
  gathered: Decimal;
  /** Ce s-a pierdut pentru că depozitul s-a umplut. */
  lost: Decimal;
  /** Ce a eliberat nucleul pe loc, la revenire. */
  sold: Decimal;
  earned: Decimal;
  /** Starlight trimis de avanposturi în acest timp. */
  starlight: Decimal;
  /** Seva strânsă de agenți, pe planetele vii. */
  sap: Decimal;
}

export type LoadStatus =
  | 'new'
  | 'loaded'
  /** Salvarea era dintr-o versiune mai veche a jocului; i s-a făcut o copie și jocul începe de la zero. */
  | 'outdated'
  /** Salvarea era coruptă; i s-a făcut o copie și jocul începe de la zero. */
  | 'recovered'
  /** Salvarea nu poate fi citită sau copiată; jocul merge, dar nu salvează nimic peste ea. */
  | 'readonly';

export interface Update {
  tasks: Tasks;
  /** Energia eliberată de nucleu de la actualizarea anterioară, cât jocul a fost deschis. */
  earned: Decimal;
  /** Raportul unei absențe încheiate de la actualizarea anterioară, dacă a fost una. */
  away: AwayReport | null;
}

async function readSave(storage: KeyValueStorage, now: number): Promise<{ save: SaveData; status: LoadStatus }> {
  const fresh: SaveData = { state: createInitialState(), savedAt: now };
  let raw: string | null;
  try {
    raw = await storage.get(SAVE_KEY);
  } catch {
    return { save: fresh, status: 'readonly' };
  }
  if (raw === null) return { save: fresh, status: 'new' };
  try {
    return { save: parseSave(raw), status: 'loaded' };
  } catch (error) {
    try {
      await storage.set(BACKUP_KEY_PREFIX + now, raw);
      return { save: fresh, status: error instanceof OutdatedSaveError ? 'outdated' : 'recovered' };
    } catch {
      return { save: fresh, status: 'readonly' };
    }
  }
}

/**
 * Jocul în rulare: leagă motorul de ceas și de stocare.
 * Se creează doar prin încărcare, deci nu se poate salva peste progres înainte de citirea lui.
 */
export async function loadSession(storage: KeyValueStorage, now: () => number = Date.now) {
  const { save, status } = await readSave(storage, now());

  let state: GameState = save.state;
  let updatedAt = save.savedAt;
  let paused = false;
  let pendingAway: AwayReport | null = null;
  let pendingEarned = new Decimal(0);
  let pendingWrite: Promise<boolean> = Promise.resolve(true);
  /** Timpul adunat de la ultima tură a agenților. */
  let agentTime = 0;

  function returnFromAway(seconds: number) {
    const gathering = away(state, seconds);
    const sale = sellGathered(gathering.state, gathering.gathered, seconds);
    state = sale.state;
    pendingAway = { seconds, gathered: gathering.gathered, lost: gathering.lost, sold: sale.sold, earned: sale.earned, starlight: gathering.starlight, sap: gathering.sap };
  }

  /** Simulează timpul scurs de la ultima actualizare. Un ceas dat înapoi nu aduce și nu ia nimic. */
  function advance(): Tasks {
    const time = now();
    const seconds = Math.max((time - updatedAt) / 1000, 0);
    updatedAt = time;
    if (seconds > AWAY_AFTER_SECONDS) {
      returnFromAway(seconds);
      return {};
    }
    const tasks: Tasks = {};
    for (let left = seconds; left > 0; left -= MAX_STEP_SECONDS) {
      const slice = Math.min(left, MAX_STEP_SECONDS);
      const result = step(state, slice);
      state = result.state;
      // Agenții lucrează doar cât jocul e deschis; în absență, nucleul doar strânge.
      for (agentTime += slice; agentTime >= AGENT_SECONDS; agentTime -= AGENT_SECONDS) state = runAgents(state);
      pendingEarned = pendingEarned.plus(result.earned);
      for (const [owner, count] of Object.entries(result.tasks) as [keyof Tasks, number][]) {
        tasks[owner] = (tasks[owner] ?? 0) + count;
      }
    }
    return tasks;
  }

  /** Întoarce false dacă salvarea nu s-a făcut. Scrierile se fac în ordinea cererilor. */
  function persist(): Promise<boolean> {
    if (status === 'readonly') return Promise.resolve(false);
    const data = serializeSave({ state, savedAt: updatedAt });
    pendingWrite = pendingWrite.then(() =>
      storage.set(SAVE_KEY, data).then(
        () => true,
        () => false,
      ),
    );
    return pendingWrite;
  }

  // Timpul de la ultima salvare: dacă jocul a stat închis, e o absență.
  advance();

  return {
    status,
    getState: () => state,
    /** Chemată periodic cât jocul e pe ecran. În fundal nu face nimic. */
    update(): Update {
      const tasks = paused ? {} : advance();
      const report = pendingAway;
      pendingAway = null;
      const earned = pendingEarned;
      pendingEarned = new Decimal(0);
      return { tasks, earned, away: report };
    },
    /** Pentru acțiunile jucătorului: cumpărări și construcții. */
    apply(action: (current: GameState) => GameState): void {
      if (!paused) advance();
      state = action(state);
    },
    save: persist,
    /** La trecerea în fundal. */
    pause(): Promise<boolean> {
      if (!paused) advance();
      paused = true;
      return persist();
    },
    /** La revenire. O pauză lungă devine absență, raportată la următorul `update`. */
    resume(): void {
      if (!paused) return;
      paused = false;
      advance();
    },
  };
}

export type GameSession = Awaited<ReturnType<typeof loadSession>>;
