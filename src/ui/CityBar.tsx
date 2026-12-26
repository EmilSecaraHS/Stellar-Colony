// Panoul orașului, jos pe hartă, cât camera stă în fața lui: numele, bucățile deblocate, bonusul și butonul cu care se
// deblochează bucata aleasă. Orașul se vede deasupra; o atingere pe el alege altă bucată.
import { Pressable, StyleSheet, View } from 'react-native';
import { CITY_OUTPUT, LOT_OUTPUT, LOTS_PER_CITY } from '../data/balance';
import { CITIES } from '../data/cities';
import { LEVELS } from '../data/config';
import { canLight, cityBonus, isCityDone, isCityReady, isLandmark, isLit, isLotAvailable, LANDMARK, litIn, lotCost, lotId, lotName } from '../game/city';
import { income, type GameState } from '../game/engine';
import { BuyButton, BuyText, buyEnergy } from './cardParts';
import { formatAmount, formatDuration, formatRate } from './format';
import { ArrowIcon, CheckIcon, EnergyIcon, LockIcon } from './icons';
import { Appear, CloseButton } from './panels';
import { C, display } from './theme';
import { Txt } from './Txt';

const percent = (factor: number) => `+${Math.round((factor - 1) * 100)}%`;
const times = (factor: number) => `×${factor < 10 ? factor.toFixed(2) : formatRate(factor)}`;

interface CityBarProps {
  state: GameState;
  city: number;
  /** Bucata aleasă (numărul ei din toate orașele); null dacă orașul e gata și nu s-a ales nimic. */
  lot: number | null;
  onPick: (lot: number) => void;
  onUnlock: (lot: number) => void;
  /** Alt oraș, al unei lumi vechi sau al celei de acum. */
  onCity: (city: number) => void;
  onClose: () => void;
}

/** Săgeata spre orașul dinainte sau de după; `badge` = acolo se poate debloca ceva. */
function Turn({ label, back, badge, disabled, onPress }: { label: string; back?: boolean; badge: boolean; disabled: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled }} hitSlop={4} style={({ pressed }) => [styles.turn, disabled && styles.turnOff, pressed && styles.turnPressed]}>
      <ArrowIcon size={18} color={C.text} back={back} />
      {badge && <View style={styles.dot} />}
    </Pressable>
  );
}

export function CityBar({ state, city, lot, onPick, onUnlock, onCity, onClose }: CityBarProps) {
  const { name, landmark } = CITIES[city];
  const lit = litIn(state, city);
  const done = isCityDone(state, city);
  const bonus = cityBonus(state).output;
  const cost = lotCost(state, city);
  const chosen = lot !== null && isLit(state, lot);
  // Monumentul se poate alege oricând, dar se deschide abia după toate cartierele.
  const waits = lot !== null && !chosen && !isLotAvailable(state, lot);
  const ready = lot !== null && canLight(state, lot);
  const rate = income(state);
  const wait = cost && !ready && rate.gt(0) ? cost.minus(state.energy).div(rate).toNumber() : 0;
  const readyBefore = Array.from({ length: city }, (_, i) => i).some((i) => isCityReady(state, i));
  const readyAfter = Array.from({ length: state.sector - city }, (_, i) => city + 1 + i).some((i) => isCityReady(state, i));

  return (
    <Appear rise={-14} style={styles.bar}>
      <View style={styles.head}>
        {state.sector > 0 && <Turn back label="Previous city" badge={readyBefore} disabled={city === 0} onPress={() => onCity(city - 1)} />}
        <View style={styles.names}>
          <Txt style={styles.sector} numberOfLines={1}>
            {LEVELS[city].name}
          </Txt>
          <Txt style={styles.name} accessibilityRole="header" numberOfLines={1}>
            {name}
          </Txt>
        </View>
        {state.sector > 0 && <Turn label="Next city" badge={readyAfter} disabled={city === state.sector} onPress={() => onCity(city + 1)} />}
        <View style={styles.bonus}>
          <Txt style={styles.bonusValue}>{times(bonus)}</Txt>
          <Txt style={styles.bonusText}>all output</Txt>
        </View>
        <CloseButton onPress={onClose} />
      </View>

      {/* Cele douăsprezece bucăți, ca niște ferestre: se pot alege și de aici. */}
      <View style={styles.windows} accessibilityLabel={`${lit} of ${LOTS_PER_CITY} unlocked`}>
        {Array.from({ length: LOTS_PER_CITY }, (_, slot) => {
          const id = lotId(city, slot);
          const on = isLit(state, id);
          return (
            <Pressable
              key={slot}
              onPress={() => onPick(id)}
              accessibilityRole="button"
              accessibilityState={{ selected: id === lot }}
              accessibilityLabel={`${lotName(id)}, ${on ? 'unlocked' : 'locked'}`}
              hitSlop={{ top: 6, bottom: 6 }}
              style={[styles.window, slot === LANDMARK && styles.windowTall, on && styles.windowOn, id === lot && styles.windowChosen]}
            />
          );
        })}
        <Txt style={styles.count}>
          {lit}/{LOTS_PER_CITY}
        </Txt>
      </View>

      <View style={styles.lot}>
        <View style={styles.lotMain}>
          <View style={styles.lotLine}>
            {chosen || (done && lot === null) ? <CheckIcon size={16} color={C.done} /> : waits && <LockIcon size={14} color={C.textDim} />}
            <Txt style={styles.lotName} numberOfLines={1}>
              {lot === null ? `All of ${name} is unlocked` : lotName(lot)}
            </Txt>
          </View>
          <Txt style={styles.lotText}>
            {lot === null || (chosen && isLandmark(lot))
              ? landmark.lore
              : chosen
                ? `Unlocked: ${percent(LOT_OUTPUT)} output for good.`
                : waits
                  ? `Unlock the ${LANDMARK} districts first.`
                  : isLandmark(lot)
                    ? `${percent(LOT_OUTPUT * CITY_OUTPUT)} output, and the whole city is yours.`
                    : `${percent(LOT_OUTPUT)} output for good.${wait > 0 ? ` Ready in ${wait < 60 ? 'less than a minute' : formatDuration(wait)}.` : ''}`}
          </Txt>
        </View>
        {lot !== null && !chosen && !waits && cost && (
          <View style={styles.buy}>
            <BuyButton ready={ready} label={`Unlock ${lotName(lot)} for ${formatAmount(cost)}`} onPress={() => ready && onUnlock(lot)}>
              <BuyText ready={ready}>Unlock</BuyText>
              <EnergyIcon size={17} color={buyEnergy(ready)} />
              <BuyText ready={ready}>{formatAmount(cost)}</BuyText>
            </BuyButton>
          </View>
        )}
      </View>
    </Appear>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 8,
    right: 8,
    bottom: 8,
    zIndex: 4,
    gap: 10,
    paddingTop: 10,
    paddingHorizontal: 12,
    paddingBottom: 12,
    borderWidth: 1,
    borderColor: C.steel2,
    borderRadius: 16,
    backgroundColor: 'rgba(12, 18, 34, 0.94)',
    boxShadow: '0 10px 26px rgba(0, 0, 0, 0.5)',
  },
  head: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  names: { flex: 1, minWidth: 0 },
  sector: { fontSize: 12, lineHeight: 15, color: C.textDim },
  name: { ...display(18, 700), lineHeight: 22 },
  bonus: { alignItems: 'flex-end', marginRight: 2 },
  bonusValue: { ...display(16, 700), lineHeight: 20, color: C.amber2 },
  bonusText: { fontSize: 11.5, lineHeight: 14, color: C.textDim },
  turn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: C.steel2, borderRadius: 18, backgroundColor: C.hull2 },
  turnOff: { opacity: 0.35 },
  turnPressed: { backgroundColor: C.hull3 },
  dot: { position: 'absolute', top: -2, right: -2, width: 11, height: 11, borderRadius: 6, backgroundColor: C.amber },
  windows: { flexDirection: 'row', alignItems: 'flex-end', gap: 4 },
  window: { flex: 1, height: 14, borderWidth: 1, borderColor: C.steel2, borderRadius: 3, backgroundColor: C.hull3 },
  windowTall: { height: 20 },
  windowOn: { borderColor: C.amber, backgroundColor: C.amber2 },
  windowChosen: { borderColor: '#ffffff', borderWidth: 2 },
  count: { ...display(13.6, 700), lineHeight: 16, minWidth: 40, textAlign: 'right', color: C.textDim },
  lot: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 10 },
  lotMain: { flex: 1, minWidth: 0, gap: 2 },
  lotLine: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  lotName: { ...display(16, 700), lineHeight: 20, flexShrink: 1 },
  lotText: { fontSize: 13, lineHeight: 17, color: C.textDim },
  buy: { minWidth: 158 },
});
