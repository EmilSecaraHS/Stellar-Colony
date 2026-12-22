// Ramele panourilor: foaia care urcă de jos (misiuni, perkuri, setări), fereastra din mijloc peste un fundal
// întunecat (Info, sectoare, bun venit) și butonul rotund de închidere.
import { useEffect, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CloseIcon } from './icons';
import { C, body, display } from './theme';
import { Txt } from './Txt';

/** Butonul rotund de închidere al panourilor. */
export function CloseButton({ onPress }: { onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel="Close" hitSlop={4} style={styles.close}>
      <CloseIcon size={18} color={C.textDim} />
    </Pressable>
  );
}

/**
 * Apariția scurtă a unui element: din transparent, puțin mai mic (`scale`) sau puțin mai sus (`rise`).
 * Ca animațiile `card-in` și `toast-in` din CSS (0,18 s).
 */
export function Appear({ style, scale = 1, rise = 0, children }: { style?: StyleProp<ViewStyle>; scale?: number; rise?: number; children: ReactNode }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withTiming(1, { duration: 180, easing: Easing.out(Easing.quad) });
  }, [t]);
  const animated = useAnimatedStyle(() => ({
    opacity: t.value,
    transform: [{ translateY: -rise * (1 - t.value) }, { scale: scale + (1 - scale) * t.value }],
  }));
  return <Animated.View style={[style, animated]}>{children}</Animated.View>;
}

interface SheetProps {
  icon: ReactNode;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
}

/** Panoul care urcă din partea de jos a ecranului, peste bara de jos. */
export function Sheet({ icon, title, subtitle, onClose, children }: SheetProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.sheet} accessibilityViewIsModal>
      <ScrollView style={styles.sheetScroll} contentContainerStyle={{ paddingTop: 14, paddingHorizontal: 16, paddingBottom: insets.bottom + 14 }}>
        <View style={styles.sheetHead}>
          <View style={styles.sheetIcon}>{icon}</View>
          <View style={styles.sheetTitle}>
            <Txt style={styles.sheetH2} accessibilityRole="header">
              {title}
            </Txt>
            {subtitle && <Txt style={styles.sheetP}>{subtitle}</Txt>}
          </View>
          <CloseButton onPress={onClose} />
        </View>
        {children}
      </ScrollView>
    </View>
  );
}

/** Fundalul întunecat al ferestrelor; o atingere pe el închide fereastra (dacă `onClose` există). */
export function Overlay({ onClose, padding = 24, children }: { onClose?: () => void; padding?: number; children: ReactNode }) {
  return (
    <View style={[styles.overlay, { padding }]}>
      {onClose ? <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close" /> : <View style={StyleSheet.absoluteFill} />}
      {children}
    </View>
  );
}

/** Fereastra din mijloc, cu titlul și butonul de închidere. */
export function Modal({ title, onClose, style, children }: { title: string; onClose: () => void; style?: StyleProp<ViewStyle>; children: ReactNode }) {
  return (
    <Appear scale={0.96} style={[styles.modal, style]}>
      <View style={styles.modalHead}>
        <Txt style={styles.modalH2} accessibilityRole="header">
          {title}
        </Txt>
        <CloseButton onPress={onClose} />
      </View>
      {children}
    </Appear>
  );
}

/** Titlul mic al unei secțiuni dintr-un panou (Missions, Upgrades, View mode). */
export function SectionHead({ children }: { children: ReactNode }) {
  return <Txt style={styles.sectionHead}>{children}</Txt>;
}

/** Butonul albastru, mare, al acțiunii principale. */
export function PrimaryButton({ label, onPress, style }: { label: string; onPress: () => void; style?: StyleProp<ViewStyle> }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [styles.primary, pressed && styles.primaryPressed, style]}>
      <Txt style={styles.primaryText}>{label}</Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  close: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: C.steel2,
    borderRadius: 20,
  },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 4,
    maxHeight: '78%',
    borderTopWidth: 1,
    borderTopColor: C.steel2,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    backgroundColor: C.hull,
    boxShadow: '0 -10px 30px rgba(0, 0, 0, 0.55)',
  },
  sheetScroll: { flexGrow: 0 },
  sheetHead: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 14 },
  sheetIcon: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: C.steel2,
    borderRadius: 12,
    backgroundColor: C.hull3,
  },
  sheetTitle: { flex: 1, minWidth: 0 },
  sheetH2: { ...display(19.2, 700), marginTop: 2, marginBottom: 4 },
  sheetP: { ...body(13.6), lineHeight: 18.4, color: C.textDim },
  overlay: {
    ...StyleSheet.absoluteFill,
    zIndex: 6,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(3, 4, 10, 0.72)',
  },
  modal: {
    width: '100%',
    maxWidth: 420,
    maxHeight: '88%',
    paddingTop: 14,
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderWidth: 1,
    borderColor: C.steel2,
    borderRadius: 16,
    backgroundColor: C.hull,
    boxShadow: '0 20px 50px rgba(0, 0, 0, 0.6)',
  },
  modalHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  modalH2: { ...display(20.8, 700) },
  sectionHead: { ...display(13.1, 700), marginTop: 4, marginBottom: 8, color: C.textDim, letterSpacing: 0.26 },
  primary: {
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: C.ion,
    boxShadow: '0 4px 14px rgba(42, 95, 245, 0.35)',
  },
  primaryPressed: { backgroundColor: C.ion3 },
  primaryText: { ...display(16.8, 700), color: '#ffffff' },
});
