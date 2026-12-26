// Star Map: harta spațiului din jurul coloniei, pe tot ecranul. Fiecare lume are zona ei, cu șase locuri în ceață;
// jucătorul le descoperă cu Stellar Energy. Harta se derulează în sus, spre lumile mai îndepărtate.
import { useCallback, useRef, useState } from 'react';
import { FlatList, Pressable, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CACHE_SECONDS, PLACES_PER_ZONE, ZONE_OUTPUT } from '../data/balance';
import { LEVELS } from '../data/config';
import { discover, income, type GameState } from '../game/engine';
import { canDiscover, isCharted, isMapDone, isZoneOpen, mapBonus, openZones, PLACE_COUNT, placeCost, placeOf, rewardText, ZONES, zoneOf } from '../game/starMap';
import { BuyButton, BuyText, buyEnergy } from './cardParts';
import { Bar } from './decor';
import { formatAmount, formatDuration, formatRate } from './format';
import { CheckIcon, EnergyIcon, RadarIcon } from './icons';
import { CloseButton } from './panels';
import { FogPuff, PlacePicture } from './placeArt';
import { RewardIcon, Zone, ZONE_HEIGHT, zoneColors } from './StarMapZone';
import { C, display } from './theme';
import { Txt } from './Txt';

interface StarMapProps {
  state: GameState;
  onAct: (action: (state: GameState) => GameState) => void;
  onClose: () => void;
}

/** De sus în jos: ultima zonă întâi, ca drumul să urce. */
const ORDER = Array.from({ length: ZONES }, (_, i) => ZONES - 1 - i);

/** Zona la care se deschide harta: a sectorului de acum sau, fără Antenă, ultima deschisă. */
const startZone = (state: GameState) => Math.max(openZones(state) - 1, 0);

/** Ce aduce harta până acum, pe scurt. */
function Bonuses({ state }: { state: GameState }) {
  const bonus = mapBonus(state);
  const less = (value: number) => `−${Math.round((1 - value) * 100)}%`;
  const more = (value: number) => `+${Math.round((value - 1) * 100)}%`;
  const chips = [
    { reward: 'output' as const, text: `Output ×${bonus.output < 10 ? bonus.output.toFixed(2) : formatRate(bonus.output)}`, on: bonus.output > 1 },
    { reward: 'meteorites' as const, text: `Meteorites ${less(bonus.meteorites)}`, on: bonus.meteorites < 1 },
    { reward: 'storage' as const, text: `Storage ${more(bonus.storage)}`, on: bonus.storage > 1 },
    { reward: 'scan' as const, text: `Map ${less(bonus.scan)}`, on: bonus.scan < 1 },
    { reward: 'starlight' as const, text: `Starlight ${more(bonus.starlight)}`, on: bonus.starlight > 1 },
    { reward: 'sap' as const, text: `Sap ${more(bonus.sap)}`, on: bonus.sap > 1 },
  ].filter((chip) => chip.on);
  return (
    <View style={styles.card}>
      <Txt style={styles.cardTitle}>{isMapDone(state) ? 'Every place is on your map' : 'Tap a hidden place to scan it'}</Txt>
      <Txt style={styles.cardText}>Places give a bonus for good. Find all {PLACES_PER_ZONE} around a world for {Math.round((ZONE_OUTPUT - 1) * 100)}% more output.</Txt>
      {chips.length > 0 && (
        <View style={styles.chips}>
          {chips.map((chip) => (
            <View key={chip.reward} style={styles.chip}>
              <RewardIcon reward={chip.reward} size={13} />
              <Txt style={styles.chipText}>{chip.text}</Txt>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

/** Locul ales: încă în ceață, cu prețul lui, sau descoperit, cu povestea lui. */
function PlaceCard({ state, id, onAct }: { state: GameState; id: number; onAct: StarMapProps['onAct'] }) {
  const place = placeOf(id);
  const zone = zoneOf(id);
  const { tint, light } = zoneColors(zone);
  const found = state.found.includes(id);
  const cost = found ? null : placeCost(state, zone);
  const ready = canDiscover(state, id);
  const rate = income(state);
  const wait = cost && !ready && rate.gt(0) ? cost.minus(state.energy).div(rate).toNumber() : 0;
  return (
    <View style={styles.card}>
      <View style={styles.cardHead}>
        <View style={styles.cardArt}>{found ? <PlacePicture art={place.art} tint={tint} light={light} size={54} /> : <FogPuff tint={tint} size={54} />}</View>
        <View style={styles.cardMain}>
          <Txt style={styles.cardZone}>{LEVELS[zone].name}</Txt>
          <Txt style={styles.cardTitle} accessibilityRole="header">
            {found ? place.name : 'Hidden place'}
          </Txt>
          <View style={styles.effect}>
            <RewardIcon reward={place.reward} size={15} />
            <Txt style={styles.effectText}>
              {rewardText(place.reward)}
              {!found && place.reward === 'cache' && ` (${formatAmount(rate.times(CACHE_SECONDS))})`}
            </Txt>
          </View>
        </View>
      </View>
      {found ? (
        <>
          <Txt style={styles.lore}>{place.lore}</Txt>
          <View style={styles.foundLine}>
            <CheckIcon size={15} color={C.done} />
            <Txt style={styles.foundText}>{isCharted(state, zone) ? `${LEVELS[zone].name} is charted: output +${Math.round((ZONE_OUTPUT - 1) * 100)}%` : 'On your map'}</Txt>
          </View>
        </>
      ) : (
        cost && (
          <>
            {!ready && (
              <View style={styles.wait}>
                <Bar fill={state.energy.div(cost).toNumber()} height={6} radius={3} track={C.hull3} color={C.amber} style={styles.waitBar} />
                <Txt style={styles.waitText}>{wait < 60 ? 'less than a minute' : formatDuration(wait)}</Txt>
              </View>
            )}
            <BuyButton ready={ready} label={`Discover for ${formatAmount(cost)}`} onPress={() => ready && onAct((current) => discover(current, id))}>
              <BuyText ready={ready}>Discover</BuyText>
              <EnergyIcon size={18} color={buyEnergy(ready)} />
              <BuyText ready={ready}>{formatAmount(cost)}</BuyText>
            </BuyButton>
          </>
        )
      )}
    </View>
  );
}

export function StarMap({ state, onAct, onClose }: StarMapProps) {
  const insets = useSafeAreaInsets();
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  // Zona de pornire se alege o singură dată, la deschidere.
  const [first] = useState(() => startZone(state));
  const onLayout = (e: LayoutChangeEvent) => setSize({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height });
  const select = useCallback((id: number) => setSelected((current) => (current === id ? null : id)), []);
  const top = size ? Math.max((ORDER.indexOf(first) + 0.5) * ZONE_HEIGHT - size.height / 2, 0) : 0;
  const list = useRef<FlatList<number>>(null);

  return (
    <View style={styles.screen} accessibilityViewIsModal>
      <View style={[styles.head, { paddingTop: insets.top + 10 }]}>
        <RadarIcon size={26} color={C.scan} />
        <View style={styles.headMain}>
          <Txt style={styles.title} accessibilityRole="header">
            Star Map
          </Txt>
          <Txt style={styles.subtitle}>
            {state.found.length}/{PLACE_COUNT} places found
          </Txt>
        </View>
        <View style={styles.money}>
          <View style={styles.moneyLine}>
            <EnergyIcon size={16} color={C.amber} />
            <Txt style={styles.amount}>{formatAmount(state.energy)}</Txt>
          </View>
          <Txt style={styles.rate}>+{formatRate(income(state))}/s</Txt>
        </View>
        <CloseButton onPress={onClose} />
      </View>

      <View style={styles.map} onLayout={onLayout}>
        {size && (
          <FlatList
            ref={list}
            key={size.width}
            data={ORDER}
            extraData={state}
            keyExtractor={String}
            getItemLayout={(_, index) => ({ length: ZONE_HEIGHT, offset: ZONE_HEIGHT * index, index })}
            // Lista pornește cu zonele din jurul celei de acum, apoi o aduce exact la mijloc.
            initialScrollIndex={Math.floor(top / ZONE_HEIGHT)}
            onLayout={() => list.current?.scrollToOffset({ offset: top, animated: false })}
            initialNumToRender={4}
            windowSize={5}
            showsVerticalScrollIndicator={false}
            renderItem={({ item: zone }) => {
              const open = isZoneOpen(state, zone);
              const cost = placeCost(state, zone);
              return (
                <Zone
                  zone={zone}
                  width={size.width}
                  status={zone === state.sector ? (open ? 'here' : 'wait') : open ? 'open' : 'locked'}
                  found={state.found}
                  price={cost && formatAmount(cost)}
                  ready={cost !== null && state.energy.gte(cost)}
                  selected={selected !== null && zoneOf(selected) === zone ? selected : null}
                  onSelect={select}
                />
              );
            }}
          />
        )}
      </View>

      <View style={[styles.foot, { paddingBottom: insets.bottom + 12 }]}>{selected === null ? <Bonuses state={state} /> : <PlaceCard state={state} id={selected} onAct={onAct} />}</View>
    </View>
  );
}

/** Butonul din cardul Antenei. */
export function OpenMapButton({ onPress }: { onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [styles.open, pressed && styles.openPressed]}>
      <RadarIcon size={20} color={C.scan} />
      <Txt style={styles.openText}>Open Star Map</Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { ...StyleSheet.absoluteFill, zIndex: 6, backgroundColor: '#05060e' },
  head: { zIndex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: C.steel, backgroundColor: C.hull },
  headMain: { flex: 1, minWidth: 0 },
  title: { ...display(19.2, 700), lineHeight: 23 },
  subtitle: { fontSize: 12.8, lineHeight: 16, color: C.textDim, fontVariant: ['tabular-nums'] },
  money: { alignItems: 'flex-end' },
  moneyLine: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  amount: { ...display(17, 700), lineHeight: 21, color: C.amber2 },
  rate: { ...display(12, 600), lineHeight: 15, color: C.textDim },
  map: { flex: 1, minHeight: 0, overflow: 'hidden' },
  foot: { paddingTop: 12, paddingHorizontal: 14, borderTopWidth: 1, borderTopColor: C.steel2, borderTopLeftRadius: 18, borderTopRightRadius: 18, backgroundColor: C.hull, boxShadow: '0 -10px 30px rgba(0, 0, 0, 0.55)' },
  // Cardul are mereu aceeași înălțime, ca harta să nu sară când se alege un loc.
  card: { minHeight: 146, justifyContent: 'center' },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
  cardArt: { width: 60, height: 60, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: C.steel2, borderRadius: 14, backgroundColor: '#080c1a' },
  cardMain: { flex: 1, minWidth: 0, gap: 1 },
  cardZone: { fontSize: 12, lineHeight: 15, color: C.textDim },
  cardTitle: { ...display(17, 700), lineHeight: 21 },
  cardText: { marginTop: 3, fontSize: 13.6, lineHeight: 18.4, color: C.textDim },
  effect: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  effectText: { flexShrink: 1, fontSize: 13.6, lineHeight: 18, fontWeight: '600', color: C.text },
  lore: { fontSize: 13.6, lineHeight: 18.4, color: C.textDim },
  foundLine: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
  foundText: { flexShrink: 1, fontSize: 13.6, lineHeight: 18, fontWeight: '600', color: C.done },
  wait: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  waitBar: { flex: 1 },
  waitText: { fontSize: 12, lineHeight: 15, color: C.textDim },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingVertical: 4, paddingHorizontal: 8, borderWidth: 1, borderColor: C.steel, borderRadius: 9, backgroundColor: C.hull2 },
  chipText: { ...display(12.4, 600), lineHeight: 16 },
  open: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderWidth: 1, borderColor: C.scan, borderRadius: 12, backgroundColor: 'rgba(110, 199, 255, 0.14)' },
  openPressed: { backgroundColor: 'rgba(110, 199, 255, 0.28)' },
  openText: { ...display(16, 700), color: C.scan },
});
