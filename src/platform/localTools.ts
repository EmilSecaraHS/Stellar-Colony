// Locul pentru unelte de lucru care nu fac parte din joc. Folderul `src/local` e ignorat de git: există doar pe
// calculatorul unde e creat. Dacă lipsește, și mereu în jocul publicat, nu se schimbă nimic.
import type { ReactNode } from 'react';
import type { GameState } from '../game/engine';
import { deviceStorage, type KeyValueStorage } from './storage';

/** Ce primesc uneltele de la joc. */
export interface LocalGame {
  state: GameState;
  act: (action: (state: GameState) => GameState) => void;
  save: () => Promise<boolean>;
  /** Închide cardul și panourile deschise. */
  closeAll: () => void;
  showToast: (title: string, text: string) => void;
}

export interface LocalTools {
  /** Din ce salvare se joacă; null cât se citește. */
  storage: KeyValueStorage | null;
  /** Ce apare peste hartă, în stânga jos. */
  map?: (game: LocalGame) => ReactNode;
  /** Ce apare la capătul setărilor. */
  settings?: (game: LocalGame) => ReactNode;
}

type UseLocalTools = () => LocalTools;

const NONE: LocalTools = { storage: deviceStorage };

function load(): UseLocalTools {
  if (__DEV__) {
    try {
      return (require('../local') as { useLocalTools: UseLocalTools }).useLocalTools;
    } catch {
      // Folderul nu există: jocul merge fără unelte.
    }
  }
  return () => NONE;
}

export const useLocalTools = load();
