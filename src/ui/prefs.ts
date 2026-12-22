// Preferințele jucătorului (deocamdată modul camerei), salvate separat de progresul jocului.
import { CAMERA_TILT_DEG, CUSTOM_TILT_MAX, CUSTOM_TILT_MIN } from '../data/config';
import type { KeyValueStorage } from '../platform/storage';
import type { ViewMode, ViewSettings } from '../scene/ColonyScene';

export const PREFS_KEY = 'padure.prefs';

export interface Prefs {
  view: ViewSettings;
}

export const DEFAULT_PREFS: Prefs = { view: { mode: 'fixed', tilt: CAMERA_TILT_DEG } };

const MODES: readonly ViewMode[] = ['fixed', 'custom', 'free'];

/** Citește preferințele; ce lipsește sau nu se înțelege primește valoarea implicită. */
export function parsePrefs(raw: string | null): Prefs {
  if (!raw) return DEFAULT_PREFS;
  try {
    const data = JSON.parse(raw) as { view?: { mode?: unknown; tilt?: unknown } };
    const mode = MODES.includes(data.view?.mode as ViewMode) ? (data.view!.mode as ViewMode) : DEFAULT_PREFS.view.mode;
    const tilt =
      typeof data.view?.tilt === 'number' && Number.isFinite(data.view.tilt)
        ? Math.min(Math.max(Math.round(data.view.tilt), CUSTOM_TILT_MIN), CUSTOM_TILT_MAX)
        : DEFAULT_PREFS.view.tilt;
    return { view: { mode, tilt } };
  } catch {
    return DEFAULT_PREFS;
  }
}

export async function loadPrefs(storage: KeyValueStorage): Promise<Prefs> {
  try {
    return parsePrefs(await storage.get(PREFS_KEY));
  } catch {
    return DEFAULT_PREFS;
  }
}

export async function savePrefs(storage: KeyValueStorage, prefs: Prefs): Promise<void> {
  try {
    await storage.set(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Preferințele nu sunt progres: dacă nu se pot salva, jocul merge mai departe.
  }
}
