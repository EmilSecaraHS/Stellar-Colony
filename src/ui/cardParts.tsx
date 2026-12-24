// Piesele cardurilor ancorate (fabrică, nucleu, Antenă, meteorit): titlul, bara, valorile și butonul de cumpărare.
import type { ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, View, type GestureResponderEvent } from 'react-native';
import { Bar, Glow, NewDot } from './decor';
import { C, body, display } from './theme';
import { Txt } from './Txt';

/** Nivelul (sau „Locked”, „Online”, „Meteorite”) și numele, cu punctul roșu dacă unitatea e nouă. */
export function CardTitle({ level, name, fresh }: { level: string; name: string; fresh?: boolean }) {
  return (
    <>
      <Txt style={styles.level}>{level}</Txt>
      <View style={styles.nameRow}>
        <Txt style={styles.name} accessibilityRole="header">
          {name}
        </Txt>
        {fresh && <NewDot />}
      </View>
    </>
  );
}

/** Bara cardului, cu textul ei în mijloc (de exemplu 12/25 sau 3/10) și, opțional, ceva în dreapta ei. */
export function CardBar({ fill, text, side }: { fill: number; text: string; side?: ReactNode }) {
  return (
    <View style={styles.goal}>
      <Bar fill={fill} height={18} radius={9} track={C.card2} color={C.doneBar} style={styles.bar}>
        <View style={[StyleSheet.absoluteFill, styles.barTextBox]}>
          <Txt style={styles.barText}>{text}</Txt>
        </View>
      </Bar>
      {side}
    </View>
  );
}

/** O notă scurtă sub nume. */
export function CardNote({ children }: { children: ReactNode }) {
  return <Txt style={styles.note}>{children}</Txt>;
}

interface BuyButtonProps {
  /** Balanța ajunge: butonul e turcoaz și strălucește. */
  ready: boolean;
  /** Nu se poate cumpăra deloc (nivel maxim, unitatea dinainte e blocată). */
  disabled?: boolean;
  label: string;
  onPress?: () => void;
  onPressIn?: (e: GestureResponderEvent) => void;
  onPressOut?: () => void;
  children: ReactNode;
}

/**
 * Cumpărarea pornește chiar la apăsare, ca o atingere scurtă să cumpere și ea. Pe telefon e așa implicit;
 * react-native-web așteaptă 50 ms înainte de onPressIn, iar o atingere mai scurtă nu l-ar mai chema deloc.
 */
export const IMMEDIATE_PRESS_IN = (Platform.OS === 'web' ? { delayPressIn: 0 } : {}) as object;

/**
 * Butonul ținut apăsat trebuie să rămână apăsat. În browserul telefonului, după o jumătate de secundă vine
 * meniul contextual, care ar opri apăsarea; un `onLongPress`, chiar gol, îl anulează. Pe telefon nu schimbă nimic.
 */
export const keepPressed = () => {};

/** Butonul de cumpărare din card. */
export function BuyButton({ ready, disabled, label, onPress, onPressIn, onPressOut, children }: BuyButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: disabled || !ready }}
      disabled={disabled}
      onPress={onPress}
      onPressIn={onPressIn}
      {...IMMEDIATE_PRESS_IN}
      onPressOut={onPressOut}
      onLongPress={onPressIn && keepPressed}
      style={({ pressed }) => [styles.buy, !ready || disabled ? styles.buyOff : pressed && styles.buyPressed]}
    >
      {children}
      {ready && !disabled && <Glow inset={4} radius={15} color={C.buyGlow} haze="rgba(95, 242, 226, 0.5)" />}
    </Pressable>
  );
}

/** Textul de pe butonul de cumpărare: alb-turcoaz când se poate, stins altfel. */
export function BuyText({ ready, children, note }: { ready: boolean; children: ReactNode; note?: boolean }) {
  return <Txt style={[note ? styles.buyNote : styles.buyText, { color: ready ? '#e8fffb' : C.cardDim }]}>{children}</Txt>;
}

/** Culoarea iconiței de energie de pe butonul de cumpărare. */
export const buyEnergy = (ready: boolean) => (ready ? C.amber2 : '#c99a4a');

const styles = StyleSheet.create({
  level: { ...display(21.6, 700), lineHeight: 24, color: C.cardText },
  nameRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2, marginRight: 34, marginBottom: 6 },
  name: { ...body(15.2, '600'), lineHeight: 19, color: C.cardDim, flexShrink: 1 },
  goal: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10 },
  bar: { flex: 1 },
  barTextBox: { alignItems: 'center', justifyContent: 'center' },
  barText: { ...display(11, 700), color: C.cardText, textShadowColor: 'rgba(0, 0, 0, 0.7)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 2 },
  note: { ...body(13.1), lineHeight: 17.7, marginTop: -2, marginRight: 34, marginBottom: 10, color: C.cardDim },
  buy: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: C.buyEdge,
    borderRadius: 12,
    backgroundColor: C.buy,
    boxShadow: '0 6px 14px rgba(0, 0, 0, 0.4)',
  },
  buyPressed: { backgroundColor: C.buyPressed, transform: [{ scale: 0.98 }] },
  buyOff: { borderColor: 'transparent', backgroundColor: C.cardLine, boxShadow: 'none' },
  buyText: { ...display(18.4, 700) },
  buyNote: { ...body(14.4, '600') },
});
