// Stocarea progresului și a preferințelor, pe telefon: AsyncStorage (pe web, tot AsyncStorage, peste localStorage).
import AsyncStorage from '@react-native-async-storage/async-storage';

/** Asincronă, ca orice stocare de pe telefon. Logica jocului (session.ts, prefs.ts) știe doar de interfața asta. */
export interface KeyValueStorage {
  get(key: string): Promise<string | null>;
  set(key: string, value: string): Promise<void>;
}

export const deviceStorage: KeyValueStorage = {
  get: (key) => AsyncStorage.getItem(key),
  set: (key, value) => AsyncStorage.setItem(key, value),
};
