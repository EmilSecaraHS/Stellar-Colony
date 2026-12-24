// Panoul Genesis Engine: inelele construcției, segmentul următor și avanposturile de pe lumile terminate.
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Path } from 'react-native-svg';
import { OUTPOST_MAX_LEVEL, OUTPOST_STAR, SEGMENT_BOOST, SEGMENTS_PER_RING } from '../data/balance';
import { LEVELS, RING_NAMES } from '../data/config';
import { hasNextSector, isHarvestDone, type GameState } from '../game/engine';
import {
  bestOutpost,
  canForge,
  canUpgradeOutpost,
  forgeSegment,
  genesisBoost,
  isGenesisDone,
  isRingDone,
  outpostCost,
  outpostCount,
  outpostLevel,
  outpostRate,
  RINGS,
  ringsAt,
  ringSegments,
  segmentCost,
  starlightRate,
  upgradeOutpost,
} from '../game/genesis';
import { RING_COLORS } from '../scene/sectors';
import { IMMEDIATE_PRESS_IN, keepPressed } from './cardParts';
import { Bar, Glow } from './decor';
import { formatAmount, formatDuration, formatRate } from './format';
import { EnergyIcon, GenesisIcon, StarlightIcon } from './icons';
import { SectionHead, Sheet } from './panels';
import { SectorGlyph } from './SectorMap';
import { C, display } from './theme';
import { Txt } from './Txt';
import { useHoldRepeat } from './useHoldRepeat';

interface GenesisPanelProps {
  state: GameState;
  onAct: (action: (state: GameState) => GameState) => void;
  onClose: () => void;
}

/** Câte avanposturi își permite jucătorul acum; apare pe butonul Genesis. Cu inelul gata, nu mai zorește nimic. */
export const countOutpostUpgrades = (state: GameState) =>
  isRingDone(state) ? 0 : Array.from({ length: outpostCount(state) }, (_, world) => world).filter((world) => canUpgradeOutpost(state, world)).length;

const FULL = Math.PI * 2;

/** Un arc de cerc, ca traseu SVG, în jurul punctului (50, 50). */
function arc(radius: number, from: number, to: number) {
  const point = (angle: number) => `${(50 + radius * Math.sin(angle)).toFixed(2)} ${(50 - radius * Math.cos(angle)).toFixed(2)}`;
  return `M${point(from)}A${radius} ${radius} 0 0 1 ${point(to)}`;
}

/** Inelele văzute din față: segmentele forjate sunt pline, următorul e deschis la culoare, restul abia se văd. */
function Rings({ state, size }: { state: GameState; size: number }) {
  const open = ringsAt(state.sector);
  const grown = state.segments / (RINGS * SEGMENTS_PER_RING);
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Circle cx="50" cy="50" r={7 + 5 * grown} fill="#ffb35c" opacity={0.28} />
      <Circle cx="50" cy="50" r={4 + 5 * grown} fill={isGenesisDone(state) ? '#fffdf4' : '#ffdca0'} />
      {Array.from({ length: RINGS }, (_, ring) => {
        const colors = RING_COLORS[ring % RING_COLORS.length];
        const radius = 15.5 + ring * 6;
        return (
          <G key={ring} fill="none" strokeWidth={4}>
            {Array.from({ length: SEGMENTS_PER_RING }, (_, k) => {
              const index = ring * SEGMENTS_PER_RING + k;
              const from = (k / SEGMENTS_PER_RING) * FULL + 0.7 / radius;
              const to = ((k + 1) / SEGMENTS_PER_RING) * FULL - 0.7 / radius;
              const built = index < state.segments;
              const next = index === state.segments && ring < open;
              return <Path key={k} d={arc(radius, from, to)} stroke={built || next ? colors[k % colors.length] : C.steel2} opacity={built ? 1 : next ? 0.5 : ring < open ? 0.55 : 0.22} />;
            })}
          </G>
        );
      })}
    </Svg>
  );
}

function OutpostRow({ state, world, best, onAct }: { state: GameState; world: number; best: boolean; onAct: GenesisPanelProps['onAct'] }) {
  const level = outpostLevel(state, world);
  const cost = outpostCost(state, world);
  const can = canUpgradeOutpost(state, world);
  const hold = useHoldRepeat(() => onAct((current) => upgradeOutpost(current, world)));
  const price = cost ? formatAmount(cost) : 'Max';
  return (
    <View style={styles.row}>
      <SectorGlyph index={world} current={false} />
      <View style={styles.text}>
        <View style={styles.nameLine}>
          <Txt style={styles.name} numberOfLines={1}>
            {LEVELS[world].name}
          </Txt>
          {best && <Txt style={styles.best}>Best</Txt>}
        </View>
        <View style={styles.rateLine}>
          <Txt style={styles.sub}>Lv {level}</Txt>
          <StarlightIcon size={12} color={C.starlight} />
          <Txt style={styles.sub}>{formatRate(outpostRate(world, level))}/s</Txt>
        </View>
        {/* Bara până la următoarea stea, când producția avanpostului se dublează. */}
        {level < OUTPOST_MAX_LEVEL && <Bar fill={(level % OUTPOST_STAR) / OUTPOST_STAR} height={4} radius={2} track={C.hull3} color={C.starlight} />}
      </View>
      <Pressable
        disabled={!can}
        onPressIn={hold.start}
        {...IMMEDIATE_PRESS_IN}
        onPressOut={hold.stop}
        onLongPress={keepPressed}
        accessibilityRole="button"
        accessibilityState={{ disabled: !can }}
        accessibilityLabel={cost ? `Upgrade the ${LEVELS[world].name} outpost for ${price}` : `${LEVELS[world].name} outpost, maximum level`}
        hitSlop={4}
        style={({ pressed }) => [styles.upgrade, !can ? styles.upgradeOff : pressed && styles.upgradePressed]}
      >
        {cost && <EnergyIcon size={13} color={can ? C.amber2 : '#c99a4a'} />}
        <Txt style={[styles.upgradeText, !can && styles.upgradeTextOff]}>{price}</Txt>
      </Pressable>
    </View>
  );
}

export function GenesisPanel({ state, onAct, onClose }: GenesisPanelProps) {
  const ring = ringsAt(state.sector) - 1;
  const cost = segmentCost(state);
  const can = canForge(state);
  const rate = starlightRate(state);
  const best = isRingDone(state) ? null : bestOutpost(state);
  const missing = cost ? cost.minus(state.starlight).div(rate).toNumber() : 0;
  const done = isGenesisDone(state)
    ? 'The new star is burning.'
    : `${RING_NAMES[ring]} complete. ${!hasNextSector(state) ? '' : isHarvestDone(state) ? `The ${RING_NAMES[ring + 1]} waits beyond the portal.` : 'Harvest every meteorite to open the portal.'}`;
  return (
    <Sheet icon={<GenesisIcon size={28} color={C.starlight} />} title="Genesis Engine" subtitle="Every world you finished sends Starlight. Forge every ring to light a new star." onClose={onClose}>
      <View style={styles.engine}>
        <Rings state={state} size={148} />
        <View style={styles.facts}>
          <Txt style={styles.ringName}>{RING_NAMES[ring]}</Txt>
          <Txt style={styles.fact}>
            <Txt style={styles.strong}>
              {ringSegments(state)}/{SEGMENTS_PER_RING}
            </Txt>{' '}
            segments
          </Txt>
          <Txt style={styles.fact}>
            All output <Txt style={styles.strong}>×{formatRate(genesisBoost(state))}</Txt>
          </Txt>
          <View style={styles.starlight}>
            <StarlightIcon size={17} color={C.starlight} />
            <Txt style={styles.balance}>{formatAmount(state.starlight)}</Txt>
          </View>
          <Txt style={styles.rate}>+{formatRate(rate)}/s</Txt>
        </View>
      </View>

      {cost ? (
        <Pressable
          disabled={!can}
          onPress={() => onAct(forgeSegment)}
          accessibilityRole="button"
          accessibilityState={{ disabled: !can }}
          accessibilityLabel={`Forge a segment for ${formatAmount(cost)} Starlight, all output times ${SEGMENT_BOOST}`}
          style={({ pressed }) => [styles.forge, !can ? styles.forgeOff : pressed && styles.forgePressed]}
        >
          {!can && <View style={[styles.forgeFill, { width: `${Math.min(state.starlight.div(cost).toNumber(), 1) * 100}%` }]} />}
          <View style={styles.forgeLine}>
            <Txt style={[styles.forgeText, !can && styles.forgeTextOff]}>Forge segment</Txt>
            <StarlightIcon size={17} color={can ? '#06222c' : C.starlight} />
            <Txt style={[styles.forgeText, !can && styles.forgeTextOff]}>{formatAmount(cost)}</Txt>
          </View>
          <Txt style={[styles.forgeSub, can && styles.forgeSubOn]}>{can ? `All output ×${SEGMENT_BOOST}` : missing < 60 ? 'less than a minute left' : `${formatDuration(missing)} left`}</Txt>
          {can && <Glow inset={0} radius={12} color={C.starlight} haze="rgba(143, 233, 255, 0.45)" />}
        </Pressable>
      ) : (
        <View style={styles.done}>
          <Txt style={styles.doneText}>{done.trim()}</Txt>
        </View>
      )}

      <SectionHead>Outposts</SectionHead>
      <Txt style={styles.hint}>Output doubles every {OUTPOST_STAR} levels. Hold to buy more.</Txt>
      {Array.from({ length: outpostCount(state) }, (_, world) => (
        <OutpostRow key={world} state={state} world={world} best={world === best} onAct={onAct} />
      ))}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  engine: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 12, padding: 10, borderWidth: 1, borderColor: C.steel, borderRadius: 14, backgroundColor: '#080c1a' },
  facts: { flex: 1, minWidth: 0, gap: 3 },
  ringName: { ...display(17, 700), color: C.text },
  fact: { fontSize: 13.6, lineHeight: 18.4, color: C.textDim },
  strong: { fontWeight: '700', color: C.text },
  starlight: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 },
  balance: { ...display(20, 700), lineHeight: 23, color: C.starlight },
  rate: { ...display(13.1, 600), lineHeight: 15, paddingLeft: 23, color: C.starlight },
  forge: { minHeight: 56, alignItems: 'center', justifyContent: 'center', marginBottom: 16, borderRadius: 12, backgroundColor: C.starlight },
  forgePressed: { backgroundColor: '#6fd2ec' },
  forgeOff: { overflow: 'hidden', backgroundColor: C.hull3 },
  forgeFill: { position: 'absolute', left: 0, top: 0, bottom: 0, backgroundColor: 'rgba(143, 233, 255, 0.16)' },
  forgeLine: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  forgeText: { ...display(16.8, 700), color: '#06222c' },
  forgeTextOff: { color: C.text },
  forgeSub: { fontSize: 12.4, lineHeight: 16, color: C.textDim },
  forgeSubOn: { fontWeight: '600', color: '#0b3a49' },
  done: { marginBottom: 16, paddingVertical: 12, paddingHorizontal: 14, borderWidth: 1, borderColor: 'rgba(126, 226, 184, 0.45)', borderRadius: 12, backgroundColor: 'rgba(126, 226, 184, 0.1)' },
  doneText: { fontSize: 14.4, lineHeight: 19.5, textAlign: 'center', color: C.done },
  hint: { marginTop: -4, marginBottom: 10, fontSize: 12.8, lineHeight: 17, color: C.textDim },
  row: { minHeight: 62, flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8, paddingVertical: 8, paddingHorizontal: 10, borderWidth: 1, borderColor: C.steel, borderRadius: 12, backgroundColor: C.hull2 },
  text: { flex: 1, minWidth: 0, gap: 3 },
  nameLine: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  name: { ...display(14.6, 700), lineHeight: 17.5, flexShrink: 1 },
  best: { ...display(11, 700), overflow: 'hidden', paddingHorizontal: 6, paddingVertical: 1, borderRadius: 6, color: C.done, backgroundColor: 'rgba(126, 226, 184, 0.14)' },
  rateLine: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  sub: { fontSize: 12.8, lineHeight: 16, color: C.textDim, fontVariant: ['tabular-nums'] },
  upgrade: { minWidth: 84, minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, paddingHorizontal: 9, borderRadius: 10, backgroundColor: C.ion },
  upgradePressed: { backgroundColor: C.ion3 },
  upgradeOff: { backgroundColor: C.hull3 },
  upgradeText: { ...display(13.6, 700), color: '#ffffff' },
  upgradeTextOff: { color: C.textDim },
});
