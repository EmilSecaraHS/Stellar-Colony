// Singurul loc care urmărește trecerea aplicației în fundal și revenirea ei, prin AppState.
import { AppState, type AppStateStatus } from 'react-native';

/**
 * Pe iOS, aplicația trece prin „inactive” (centrul de control, comutatorul de aplicații) înainte de fundal,
 * iar de acolo sistemul o poate opri fără alt semnal: progresul se salvează deja atunci.
 */
const hidden = (status: AppStateStatus | string | null | undefined) => status === 'background' || status === 'inactive';

/** Cheamă `onHide` la trecerea în fundal și `onShow` la revenire. Întoarce funcția care oprește urmărirea. */
export function watchVisibility(onHide: () => void, onShow: () => void): () => void {
  let wasHidden = hidden(AppState.currentState);
  if (wasHidden) onHide();
  const subscription = AppState.addEventListener('change', (status) => {
    const nowHidden = hidden(status);
    if (nowHidden === wasHidden) return;
    wasHidden = nowHidden;
    if (nowHidden) onHide();
    else onShow();
  });
  return () => subscription.remove();
}
