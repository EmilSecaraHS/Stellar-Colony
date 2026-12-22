// Piesele mici refolosite peste tot: miniatura unei unități, barele de progres, punctul roșu și glow-ul care pulsează.
import { createContext, useContext, useEffect, useId, type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming, type SharedValue } from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';
import type { Art } from './factories';
import { C } from './theme';

/** Fundalul miniaturilor: `radial-gradient(circle at 50% 60%, #1d2440, #0b0f1c)`. */
function ThumbBackground({ id }: { id: string }) {
  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 100 100">
      <Defs>
        <RadialGradient id={id} cx="50" cy="60" r="78" gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor="#1d2440" />
          <Stop offset="1" stopColor="#0b0f1c" />
        </RadialGradient>
      </Defs>
      <Rect x="0" y="0" width="100" height="100" fill={`url(#${id})`} />
    </Svg>
  );
}

/** Un id de gradient SVG, stabil între randări (fără caracterele pe care url(#...) nu le acceptă). */
const useSvgId = (prefix: string) => `${prefix}-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;

/** Ilustrația unei unități într-un pătrat rotunjit, pe fundalul ei închis. Blocată, e stinsă. */
export function Thumb({ art: ArtSvg, size, radius = 7, dimmed = false }: { art: Art; size: number; radius?: number; dimmed?: boolean }) {
  const id = useSvgId('thumb');
  return (
    <View style={{ width: size, height: size, borderRadius: radius, overflow: 'hidden' }}>
      <ThumbBackground id={id} />
      <View style={dimmed ? styles.dimmed : undefined}>
        <ArtSvg width={size} height={size} />
      </View>
      {dimmed && <View style={[StyleSheet.absoluteFill, styles.shade]} />}
    </View>
  );
}

/** O bară de progres: șina și partea plină; plinul poate fi un gradient orizontal. */
export function Bar({
  fill,
  height,
  track,
  color,
  gradient,
  radius = height / 2,
  style,
  children,
}: {
  fill: number;
  height: number;
  track: string;
  color?: string;
  gradient?: readonly [string, string];
  radius?: number;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}) {
  const width = `${Math.min(Math.max(fill, 0), 1) * 100}%` as const;
  return (
    <View style={[{ height, borderRadius: radius, backgroundColor: track, overflow: 'hidden' }, style]}>
      <View style={{ width, height: '100%', borderRadius: radius, overflow: 'hidden', backgroundColor: gradient ? undefined : color }}>
        {gradient && <BarGradient colors={gradient} />}
      </View>
      {children}
    </View>
  );
}

function BarGradient({ colors }: { colors: readonly [string, string] }) {
  const id = useSvgId('bar');
  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 100 10">
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor={colors[0]} />
          <Stop offset="1" stopColor={colors[1]} />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="100" height="10" fill={`url(#${id})`} />
    </Svg>
  );
}

/** Punctul roșu al unei unități noi, încă nedeschise. Pe butoanele rotunde din HUD stă în colț, cu margine. */
export function NewDot({ corner = false }: { corner?: boolean }) {
  return <View style={corner ? styles.dotCorner : styles.dot} accessibilityLabel="New" />;
}

// ---------- glow-ul ----------

/** Pulsul comun al tuturor glow-urilor (aceeași fază peste tot): un ciclu la 1,3 secunde. */
const PulseContext = createContext<SharedValue<number> | null>(null);

export function PulseProvider({ children }: { children: ReactNode }) {
  const pulse = useSharedValue(0);
  useEffect(() => {
    pulse.value = withRepeat(withTiming(1, { duration: 650, easing: Easing.inOut(Easing.ease) }), -1, true);
  }, [pulse]);
  return <PulseContext.Provider value={pulse}>{children}</PulseContext.Provider>;
}

/**
 * Conturul luminos care pulsează când balanța ajunge pentru următoarea cumpărare (ca `ready-pulse`
 * din CSS: opacitatea între 0,25 și 1). Se pune ultimul în interiorul elementului care strălucește.
 */
export function Glow({ inset, radius, color, haze }: { inset: number; radius: number; color: string; haze: string }) {
  const pulse = useContext(PulseContext);
  const animated = useAnimatedStyle(() => ({ opacity: 0.25 + 0.75 * (pulse?.value ?? 1) }));
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: 'absolute',
          top: -inset,
          right: -inset,
          bottom: -inset,
          left: -inset,
          borderRadius: radius,
          boxShadow: `0 0 0 2px ${color}, 0 0 16px 3px ${haze}`,
        },
        animated,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  dimmed: { opacity: 0.45 },
  shade: { backgroundColor: 'rgba(6, 8, 16, 0.25)' },
  dot: {
    width: 9,
    height: 9,
    marginLeft: 6,
    borderRadius: 4.5,
    backgroundColor: C.notify,
    boxShadow: '0 0 0 3px rgba(255, 59, 78, 0.22)',
  },
  dotCorner: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 13,
    height: 13,
    borderRadius: 6.5,
    borderWidth: 2,
    borderColor: C.hull,
    backgroundColor: C.notify,
  },
});
