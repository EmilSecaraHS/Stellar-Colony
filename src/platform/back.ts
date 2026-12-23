// Butonul (sau gestul) Înapoi de pe Android. Pe iOS și pe web nu există.
import { BackHandler, Platform } from 'react-native';

/**
 * Cheamă `onBack` la Înapoi. Dacă întoarce `true`, gestul s-a consumat (de exemplu s-a închis un panou);
 * altfel Android iese din joc, ca de obicei. Întoarce funcția care oprește urmărirea.
 */
export function watchBack(onBack: () => boolean): () => void {
  if (Platform.OS !== 'android') return () => {};
  const subscription = BackHandler.addEventListener('hardwareBackPress', onBack);
  return () => subscription.remove();
}
