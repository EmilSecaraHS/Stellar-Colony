import { useMemo, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Owner } from '../data/balance';
import { SEGMENTS_PER_RING, SHOOTS_PER_PART } from '../data/balance';
import { LEVELS, RING_NAMES, TREE_PARTS } from '../data/config';
import { recommendations } from '../game/advisor';
import {
  canBuildAntenna,
  income,
  isAntennaAvailable,
  lastMilestoneLevel,
  meteoriteCount,
  sectorGoal,
  sectorProgress,
  sectorStage,
  type GameState,
} from '../game/engine';
import { isGenesisOpen, ringsAt, ringSegments } from '../game/genesis';
import { chapterCount, chapterOf } from '../game/missions';
import { isTreeOpen, partsAt, partShoots } from '../game/worldTree';
import { Bar, Glow, NewDot, Thumb } from './decor';
import { artOf } from './art';
import { nameOf } from './factories';
import { formatAmount, formatRate } from './format';
import { EnergyIcon, InfoIcon, MissionsIcon, SapIcon, SettingsIcon, StarlightIcon } from './icons';
import { C, body, display } from './theme';
import { Txt } from './Txt';

interface HudProps {
  state: GameState;
  onInfo: () => void;
  onMissions: () => void;
  onSettings: () => void;
  onSectors: () => void;
  /** Pasul următor al sectorului: Antena, un meteorit, inelul, copacul sau portalul. */
  onObjective: () => void;
  onRecommendation: (owner: Owner) => void;
}

/** Culorile barei sectorului, pe etape. */
const STAGE_BAR: Record<string, readonly [string, string]> = {
  meteorites: ['#d4581a', '#ffb06b'],
  ring: ['#2f8fb0', C.starlight],
  tree: ['#4a8f2a', C.sap],
  portal: ['#6d7dff', '#b9f4ff'],
};
const GOAL_BAR = ['#e08a12', C.amber2] as const;

/** Ce arată butonul sectorului: drumul spre prag, Antena, meteoriții, inelul din Genesis Engine, Copacul-lume sau portalul. */
function objective(state: GameState): { action: boolean; ready?: boolean; fill: number; values: ReactNode } {
  const stage = sectorStage(state);
  const strong = (text: string) => <Txt style={[styles.sectorValues, { color: stage === 'portal' ? '#c9c0ff' : C.amber2 }]}>{text}</Txt>;
  if (stage === 'meteorites') {
    const count = meteoriteCount(state);
    return { action: true, fill: state.harvested.length / count, values: <Txt style={styles.sectorValues}>Meteorites: {state.harvested.length}/{count}</Txt> };
  }
  if (stage === 'ring') {
    const built = ringSegments(state);
    return { action: true, fill: built / SEGMENTS_PER_RING, values: <Txt style={styles.sectorValues}>{RING_NAMES[ringsAt(state.sector) - 1]}: {built}/{SEGMENTS_PER_RING}</Txt> };
  }
  if (stage === 'tree') {
    const grown = partShoots(state);
    return { action: true, fill: grown / SHOOTS_PER_PART, values: <Txt style={styles.sectorValues}>{TREE_PARTS[partsAt(state.sector) - 1]}: {grown}/{SHOOTS_PER_PART}</Txt> };
  }
  if (stage === 'portal') return { action: true, fill: 1, values: strong('Portal open') };
  if (stage === 'done') return { action: false, fill: 1, values: strong('All sectors complete') };
  // Până la Antenă, bara arată pragul de energie al sectorului. Când Antena e disponibilă, butonul duce la ea
  // și strălucește cât timp balanța ajunge pentru ea.
  return {
    action: isAntennaAvailable(state),
    ready: canBuildAntenna(state),
    fill: sectorProgress(state),
    values: (
      <Txt style={styles.sectorValues}>
        {formatAmount(state.totalEarned)} / <Txt style={{ color: C.amber2 }}>{formatAmount(sectorGoal(state))}</Txt>
      </Txt>
    ),
  };
}

/** Un buton pătrat din colțurile barei de sus (Info, setări). */
function HudIcon({ onPress, label, children }: { onPress: () => void; label: string; children: ReactNode }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={({ pressed }) => [styles.hudIcon, pressed && styles.pressed]}>
      {children}
    </Pressable>
  );
}

/**
 * Bara de sus: meniul Info în colțul din stânga, energia și venitul, drumul spre pragul sectorului
 * și cele trei upgrade-uri recomandate. Stă deasupra hărții și nu se înclină cu camera.
 */
export function Hud({ state, onInfo, onMissions, onSettings, onSectors, onObjective, onRecommendation }: HudProps) {
  const insets = useSafeAreaInsets();
  const missions = chapterCount(state, chapterOf(state.sector));
  const goal = objective(state);
  const stage = sectorStage(state);
  // Recomandările se recalculează când se schimbă nivelurile sau când energia crește vizibil (cam 12%), nu la fiecare actualizare.
  const levelsKey = JSON.stringify(state.levels);
  const energyKey = Math.floor(state.energy.log10() * 20);
  const picks = useMemo(() => recommendations(state), [levelsKey, energyKey, state.sector]);

  return (
    <View style={[styles.hud, { paddingTop: insets.top + 10 }]}>
      <View style={styles.top}>
        <HudIcon onPress={onInfo} label={state.unseen.length > 0 ? 'Info: all units, new unit available' : 'Info: all units'}>
          <InfoIcon size={22} color={C.text} />
          {state.unseen.length > 0 && <NewDot corner />}
        </HudIcon>
        <View style={styles.money}>
          <View style={styles.amountRow}>
            <EnergyIcon size={20} color={C.amber} />
            <Txt style={styles.amount} numberOfLines={1}>
              {formatAmount(state.energy)}
            </Txt>
          </View>
          <View style={styles.rateRow}>
            <Txt style={styles.rate}>+{formatRate(income(state))}/s</Txt>
            {isGenesisOpen(state) && (
              <View style={styles.starlight} accessibilityLabel={`${formatAmount(state.starlight)} Starlight`}>
                <StarlightIcon size={12} color={C.starlight} />
                <Txt style={styles.starlightText}>{formatAmount(state.starlight)}</Txt>
              </View>
            )}
            {isTreeOpen(state) && (
              <View style={styles.starlight} accessibilityLabel={`${formatAmount(state.sap)} Sap`}>
                <SapIcon size={12} color={C.sap} />
                <Txt style={[styles.starlightText, { color: C.sap }]}>{formatAmount(state.sap)}</Txt>
              </View>
            )}
          </View>
        </View>
        <Pressable
          onPress={onMissions}
          accessibilityRole="button"
          accessibilityLabel={`Missions: ${missions.done} of ${missions.total} done in this chapter`}
          style={({ pressed }) => [styles.missions, pressed && styles.pressed]}
        >
          <MissionsIcon size={20} color={C.amber} />
          <Txt style={styles.missionsText}>
            {missions.done}/{missions.total}
          </Txt>
        </Pressable>
        <HudIcon onPress={onSettings} label="Settings">
          <SettingsIcon size={21} color={C.text} />
        </HudIcon>
      </View>

      <Pressable
        onPress={goal.action ? onObjective : onSectors}
        accessibilityRole="button"
        style={[styles.sector, stage === 'portal' && styles.sectorPortal]}
      >
        <View style={styles.sectorHead}>
          <Txt style={styles.sectorName} numberOfLines={1}>
            Sector {state.sector + 1} · {LEVELS[state.sector].name}
          </Txt>
          {goal.values}
        </View>
        <Bar fill={goal.fill} height={8} radius={4} track={C.hull3} gradient={STAGE_BAR[stage] ?? GOAL_BAR} />
        {goal.ready && <Glow inset={3} radius={12} color={C.antennaGlow} haze="rgba(223, 233, 255, 0.4)" />}
      </Pressable>

      {picks.length > 0 && (
        <View style={styles.picks} accessibilityLabel="Recommended upgrades">
          {picks.map((pick) => {
            const level = state.levels[pick.owner];
            const from = pick.target === 1 ? 0 : lastMilestoneLevel(level);
            const fill = pick.target === 1 ? Math.min(state.energy.div(pick.cost).toNumber(), 1) : (level - from) / (pick.target - from);
            const affordable = state.energy.gte(pick.cost);
            return (
              <Pressable
                key={pick.owner}
                onPress={() => onRecommendation(pick.owner)}
                accessibilityRole="button"
                style={({ pressed }) => [styles.pick, affordable && styles.pickReady, pressed && styles.pressed]}
              >
                <Thumb art={artOf(pick.owner, state.sector)} size={30} />
                <View style={styles.pickText}>
                  <Txt style={styles.pickName} numberOfLines={1}>
                    {nameOf(pick.owner, state.sector)}
                  </Txt>
                  <Txt style={styles.pickGoal} numberOfLines={1}>
                    {pick.target === 1 ? `Unlock · ${formatAmount(pick.cost)}` : `Lv ${level} → ${pick.target}`}
                  </Txt>
                  <Bar fill={fill} height={4} radius={2} track={C.hull3} color={affordable ? C.ion2 : C.steel2} style={styles.pickBar} />
                </View>
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  hud: {
    zIndex: 3,
    gap: 8,
    paddingHorizontal: 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: C.steel,
    backgroundColor: C.hull,
  },
  top: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  hudIcon: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: C.steel2,
    borderRadius: 12,
    backgroundColor: C.hull2,
  },
  pressed: { backgroundColor: C.hull3 },
  money: { flex: 1, minWidth: 0, gap: 3 },
  amountRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  amount: { ...display(24.8, 700), lineHeight: 26, flexShrink: 1 },
  rate: { ...display(13.1, 600), lineHeight: 14, paddingLeft: 27, color: C.amber2 },
  rateRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  starlight: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  starlightText: { ...display(13.1, 600), lineHeight: 14, color: C.starlight },
  missions: {
    height: 42,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingLeft: 9,
    paddingRight: 11,
    borderWidth: 1,
    borderColor: C.steel2,
    borderRadius: 12,
    backgroundColor: C.hull2,
  },
  missionsText: { ...display(14.1, 700) },
  sector: {
    gap: 5,
    paddingTop: 7,
    paddingHorizontal: 10,
    paddingBottom: 9,
    borderWidth: 1,
    borderColor: C.steel,
    borderRadius: 10,
    backgroundColor: C.hull2,
  },
  sectorPortal: { borderColor: C.portal, boxShadow: '0 0 0 3px rgba(143, 123, 255, 0.2)' },
  sectorHead: { flexDirection: 'row', alignItems: 'baseline', gap: 10 },
  sectorName: { ...body(12.8, '600'), flex: 1, color: C.textDim },
  sectorValues: { ...display(13.6, 600), color: C.textDim },
  picks: { flexDirection: 'row', gap: 6 },
  pick: {
    flex: 1,
    minWidth: 0,
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingVertical: 6,
    paddingHorizontal: 7,
    borderWidth: 1,
    borderColor: C.steel,
    borderRadius: 10,
    backgroundColor: C.hull2,
  },
  pickReady: { borderColor: C.ion2 },
  pickText: { flex: 1, minWidth: 0 },
  pickName: { ...body(11, '700'), lineHeight: 14 },
  pickGoal: { ...display(11, 600), lineHeight: 14, color: C.textDim },
  pickBar: { marginTop: 3 },
});
