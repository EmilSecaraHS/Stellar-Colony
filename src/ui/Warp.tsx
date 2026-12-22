// Trecerea prin portal: lumina se deschide din mijloc ca un cerc care crește, apoi se stinge peste sectorul nou.
import { useEffect, useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import Animated, { Easing, useAnimatedProps, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/** Cât durează fiecare jumătate a trecerii. */
export const WARP_MS = 480;

const STOPS: [number, string][] = [
  [0, '#ffffff'],
  [0.16, '#c8f6ff'],
  [0.42, '#7d86ff'],
  [0.72, '#24145c'],
  [1, '#06070d'],
];

/**
 * `in`: cercul de lumină crește din (50%, 55%) până acoperă tot ecranul (ca `clip-path: circle()` din CSS);
 * `out`: lumina se stinge.
 */
export function Warp({ phase }: { phase: 'in' | 'out' }) {
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = 0;
    t.value = withTiming(1, {
      duration: WARP_MS,
      easing: phase === 'in' ? Easing.bezier(0.6, 0, 0.9, 0.5) : Easing.bezier(0.1, 0.6, 0.3, 1),
    });
  }, [phase, t]);

  const width = size?.width ?? 1;
  const height = size?.height ?? 1;
  const cx = width / 2;
  const cy = height * 0.55;
  // CSS: circle(120%) se măsoară față de diagonală / √2; gradientul ajunge până în colțul cel mai îndepărtat.
  const full = (1.2 * Math.hypot(width, height)) / Math.SQRT2;
  const reach = Math.hypot(Math.max(cx, width - cx), Math.max(cy, height - cy));
  const circle = useAnimatedProps(() => ({ r: phase === 'in' ? full * t.value : full }));
  const fade = useAnimatedStyle(() => ({ opacity: phase === 'out' ? 1 - t.value : 1 }));

  return (
    <Animated.View
      pointerEvents="auto"
      style={[styles.warp, fade]}
      onLayout={(e: LayoutChangeEvent) => setSize({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height })}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {size && (
        <Svg width={width} height={height}>
          <Defs>
            <RadialGradient id="warp" cx={cx} cy={cy} r={reach} gradientUnits="userSpaceOnUse">
              {STOPS.map(([offset, color]) => (
                <Stop key={offset} offset={offset} stopColor={color} />
              ))}
            </RadialGradient>
          </Defs>
          {phase === 'in' ? <AnimatedCircle cx={cx} cy={cy} animatedProps={circle} fill="url(#warp)" /> : <Rect x={0} y={0} width={width} height={height} fill="url(#warp)" />}
        </Svg>
      )}
      {!size && <View style={StyleSheet.absoluteFill} />}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  warp: { ...StyleSheet.absoluteFill, zIndex: 8 },
});
