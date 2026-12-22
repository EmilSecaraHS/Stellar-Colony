import { useEffect, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { CloseIcon } from './icons';
import { placeCard, type Box, type Placement } from './placement';
import { C } from './theme';

interface AnchoredCardProps {
  /** Unde era ținta pe ecran când s-a deschis cardul, față de colțul hărții. Cardul rămâne aici. */
  anchor: Box;
  /** Zona hărții. Cardul nu iese din ea. */
  bounds: Box;
  /** Numele cardului, pentru cititoarele de ecran. */
  label: string;
  onClose: () => void;
  children: ReactNode;
}

const ARROW = 9;

/** Săgeata spre țintă: un triunghi din margini, pe latura dinspre țintă. */
function arrowStyle(placement: Placement): ViewStyle {
  const base: ViewStyle = { position: 'absolute', width: 0, height: 0, borderColor: 'transparent', borderWidth: ARROW };
  switch (placement.side) {
    case 'above':
      return { ...base, top: '100%', left: placement.arrow - ARROW, borderBottomWidth: 0, borderTopColor: C.card };
    case 'below':
      return { ...base, bottom: '100%', left: placement.arrow - ARROW, borderTopWidth: 0, borderBottomColor: C.card };
    case 'right':
      return { ...base, right: '100%', top: placement.arrow - ARROW, borderLeftWidth: 0, borderRightColor: C.card };
    case 'left':
      return { ...base, left: '100%', top: placement.arrow - ARROW, borderRightWidth: 0, borderLeftColor: C.card };
  }
}

/** Cardul crește din vârful săgeții. */
function origin(placement: Placement): string {
  switch (placement.side) {
    case 'above':
      return `${placement.arrow}px 100%`;
    case 'below':
      return `${placement.arrow}px 0px`;
    case 'right':
      return `0px ${placement.arrow}px`;
    case 'left':
      return `100% ${placement.arrow}px`;
  }
}

/**
 * Cardul ancorat lângă o țintă de pe hartă (unitate sau meteorit), cu o săgeată spre ea. Poziția se
 * calculează la deschidere, din țintă și din mărimea cardului; mutarea sau rotirea camerei nu o schimbă.
 */
export function AnchoredCard({ anchor, bounds, label, onClose, children }: AnchoredCardProps) {
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const placement = size ? placeCard(anchor, size, bounds) : null;
  const appear = useSharedValue(0);
  const placed = placement !== null;
  useEffect(() => {
    if (placed) appear.value = withTiming(1, { duration: 180, easing: Easing.out(Easing.quad) });
  }, [placed, appear]);
  const animated = useAnimatedStyle(() => ({ opacity: appear.value, transform: [{ scale: 0.92 + 0.08 * appear.value }] }));

  return (
    <Animated.View
      accessibilityRole="none"
      accessibilityLabel={label}
      onLayout={(e) => {
        const { width, height } = e.nativeEvent.layout;
        // Textul cardului se schimbă (nivelul, prețul): cardul se reașază doar dacă i s-a schimbat mărimea.
        if (!size || Math.abs(size.width - width) > 0.5 || Math.abs(size.height - height) > 0.5) setSize({ width, height });
      }}
      style={[styles.card, placement ? { left: placement.left, top: placement.top, transformOrigin: origin(placement) } : styles.measuring, animated]}
    >
      {placement && <View style={arrowStyle(placement)} />}
      <Pressable onPress={onClose} hitSlop={8} accessibilityRole="button" accessibilityLabel="Close" style={styles.close}>
        <CloseIcon size={14} color={C.cardDim} />
      </Pressable>
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    position: 'absolute',
    width: 240,
    paddingTop: 12,
    paddingHorizontal: 14,
    paddingBottom: 14,
    borderRadius: 14,
    backgroundColor: C.card,
    boxShadow: '0 16px 34px rgba(0, 0, 0, 0.6), inset 0 0 0 1px rgba(255, 255, 255, 0.09)',
  },
  measuring: { left: 0, top: 0, opacity: 0 },
  close: {
    position: 'absolute',
    top: 9,
    right: 9,
    zIndex: 1,
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
});
