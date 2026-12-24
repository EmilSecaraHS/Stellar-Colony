// Panoul Copacului-lume: părțile lui, lăstarul următor, floarea de aur și agenții, cu talentele și antrenamentul lor.
import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { BLOOM_SECONDS, SHOOT_BOOST, SHOOTS_PER_PART, TRAIN_MAX_LEVEL, TRAIN_STAR, type Owner } from '../data/balance';
import { AGENT_NAMES, TREE_PARTS, type Talent } from '../data/config';
import { isHired } from '../game/agents';
import { hasNextSector, income, isHarvestDone, OWNERS, type GameState } from '../game/engine';
import {
  agentSap,
  bestTrainee,
  bloomSeconds,
  canGrow,
  canTrain,
  chooseTalent,
  crewOf,
  growShoot,
  isBloomOpen,
  isPartDone,
  isTreeDone,
  isTreeOpen,
  partsAt,
  partShoots,
  pickBloom,
  sapRate,
  shootBoost,
  shootCost,
  SHOOTS,
  talentBonus,
  talentCost,
  talentOf,
  TALENTS,
  teamBonus,
  trainAgent,
  trainCost,
  trainingOf,
} from '../game/worldTree';
import { AgentControl, AgentFace } from './agents';
import { IMMEDIATE_PRESS_IN, keepPressed } from './cardParts';
import { Bar, Glow } from './decor';
import { formatAmount, formatDuration, formatRate } from './format';
import { BloomIcon, EnergyIcon, LuckIcon, SapIcon, SpeedIcon, TreeIcon } from './icons';
import { SectionHead, Sheet } from './panels';
import { C, display } from './theme';
import { Txt } from './Txt';
import { useHoldRepeat } from './useHoldRepeat';

interface TreePanelProps {
  state: GameState;
  onAct: (action: (state: GameState) => GameState) => void;
  onClose: () => void;
}

/** Câți agenți își permite jucătorul să antreneze acum; apare pe butonul Tree. Cu partea crescută, nu mai zorește nimic. */
export const countTrainings = (state: GameState) => (isPartDone(state) ? 0 : crewOf(state).filter((owner) => canTrain(state, owner)).length);

const TALENT_LOOK: Record<Talent, { name: string; gives: string; color: string; icon: (size: number, color: string) => ReactNode }> = {
  speed: { name: 'Swift', gives: 'Sap', color: C.sap, icon: (size, color) => <SapIcon size={size} color={color} /> },
  output: { name: 'Strong', gives: 'Output', color: C.amber2, icon: (size, color) => <SpeedIcon size={size} color={color} /> },
  luck: { name: 'Lucky', gives: 'Golden Blooms', color: '#ff9cc4', icon: (size, color) => <LuckIcon size={size} color={color} /> },
};
const percent = (value: number) => `+${Math.round(value * 100)}%`;

/** Copacul văzut din față: fiecare parte are opt puncte, câte unul pentru fiecare lăstar. */
function Tree({ state, size }: { state: GameState; size: number }) {
  const open = partsAt(state.sector);
  const spots = (part: number): [number, number][] =>
    Array.from({ length: SHOOTS_PER_PART }, (_, i) => {
      const p = i / (SHOOTS_PER_PART - 1);
      const s = p * 2 - 1;
      switch (part) {
        case 0:
          return [50 + s * 26, 90 + 5 * (1 - s * s) + (i % 2) * 2];
        case 1:
          return [50 + (i % 2 ? 1.8 : -1.8), 86 - i * 4.4];
        case 2:
          return [50 + s * 27, 56 - Math.abs(s) * 13 + (Math.abs(s) < 0.2 ? 0 : 1)];
        case 3:
          return [50 + 36 * Math.cos(Math.PI * (1 - p)), 38 - 6 * Math.sin(Math.PI * p) - (i % 2) * 4];
        case 4:
          return [50 + 30 * Math.cos(Math.PI * (1 - p)), 29 - 7 * Math.sin(Math.PI * p) + (i % 2) * 4];
        case 5:
          return [50 + 21 * Math.cos(Math.PI * (1 - p)), 23 - 7 * Math.sin(Math.PI * p) + (i % 2) * 3.4];
        default:
          return [50 + 27 * Math.cos(Math.PI * (0.92 - p * 0.84)), 20 - 15 * Math.sin(Math.PI * (0.92 - p * 0.84))];
      }
    });
  const colors = ['#c08a4a', '#d9a55c', '#a87a44', '#6fc04a', '#ff9cc4', '#ffd3e4', '#ffcf4d'];
  const grown = (part: number) => Math.min(Math.max(state.shoots - part * SHOOTS_PER_PART, 0), SHOOTS_PER_PART) / SHOOTS_PER_PART;
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Circle cx="50" cy="30" r={16 + 14 * grown(3)} fill="#6fc04a" opacity={0.08 + 0.2 * grown(3)} />
      <Path d="M44 90c3-12 3-22 2-34h8c-1 12-1 22 2 34Z" fill="#a5733f" opacity={0.12 + 0.6 * grown(1)} />
      <Path d="M48 58C40 52 30 52 24 44M52 58c8-6 18-6 24-14M50 58V34" stroke="#a5733f" strokeWidth="3" strokeLinecap="round" fill="none" opacity={0.1 + 0.6 * grown(2)} />
      {TREE_PARTS.map((name, part) =>
        spots(part).map(([x, y], i) => {
          const index = part * SHOOTS_PER_PART + i;
          const built = index < state.shoots;
          const next = index === state.shoots && part < open;
          return <Circle key={`${name}-${i}`} cx={x} cy={y} r={built ? 2.7 : 2.1} fill={built || next ? colors[part] : C.steel2} opacity={built ? 1 : next ? 0.6 : part < open ? 0.6 : 0.22} />;
        }),
      )}
    </Svg>
  );
}

/** Floarea de aur: cât mai are până se deschide sau ce aduce dacă o culege jucătorul acum. */
function BloomRow({ state, onAct }: { state: GameState; onAct: TreePanelProps['onAct'] }) {
  const open = isBloomOpen(state);
  const seconds = bloomSeconds(state, true);
  return (
    <View style={[styles.bloom, open && styles.bloomOpen]}>
      <BloomIcon size={30} />
      <View style={styles.text}>
        <Txt style={styles.name}>Golden Bloom</Txt>
        <Txt style={styles.sub}>{open ? `Brings ${formatDuration(seconds)} of energy and Sap` : `Opens in ${formatDuration(Math.max(BLOOM_SECONDS - state.bloom, 1))}`}</Txt>
        {!open && <Bar fill={state.bloom / BLOOM_SECONDS} height={4} radius={2} track={C.hull3} color={C.amber} />}
      </View>
      {open && (
        <Pressable onPress={() => onAct((current) => pickBloom(current, income(current)))} accessibilityRole="button" accessibilityLabel="Pick the Golden Bloom" style={({ pressed }) => [styles.pick, pressed && styles.pickPressed]}>
          <Txt style={styles.pickText}>Pick</Txt>
        </Pressable>
      )}
    </View>
  );
}

function TraineeRow({ state, owner, best, onAct }: { state: GameState; owner: Owner; best: boolean; onAct: TreePanelProps['onAct'] }) {
  /** Talentul atins, care își așteaptă confirmarea: schimbarea costă după prima alegere. */
  const [asked, setAsked] = useState<Talent | null>(null);
  const hold = useHoldRepeat(() => onAct((current) => trainAgent(current, owner)));
  const hired = isHired(state, owner);
  const level = trainingOf(state, owner);
  const talent = talentOf(state, owner);
  const cost = trainCost(state, owner);
  const can = canTrain(state, owner);
  const name = AGENT_NAMES[owner];
  const change = asked !== null && asked !== talent ? asked : null;
  const price = talentCost(state, owner);
  const affordable = price !== null && state.energy.gte(price);
  return (
    <View style={[styles.agent, !hired && styles.idle]}>
      <View style={styles.agentLine}>
        <AgentFace owner={owner} sector={state.sector} size={42} awake={hired} />
        <View style={styles.text}>
          <View style={styles.nameLine}>
            <Txt style={styles.name} numberOfLines={1}>
              {name}
            </Txt>
            {best && <Txt style={styles.best}>Best</Txt>}
          </View>
          {hired ? (
            <View style={styles.rateLine}>
              <Txt style={styles.sub}>Lv {level}</Txt>
              <SapIcon size={12} color={C.sap} />
              <Txt style={styles.sub}>{formatRate(agentSap(level) * (1 + teamBonus(state, 'speed')))}/s</Txt>
            </View>
          ) : (
            <Txt style={styles.sub}>Hire to gather Sap</Txt>
          )}
          {/* Bara până la următoarea stea, când agentul strânge de două ori mai multă sevă. */}
          {hired && level < TRAIN_MAX_LEVEL && <Bar fill={(level % TRAIN_STAR) / TRAIN_STAR} height={4} radius={2} track={C.hull3} color={C.sap} />}
        </View>
        {hired ? (
          <Pressable
            disabled={!can}
            onPressIn={hold.start}
            {...IMMEDIATE_PRESS_IN}
            onPressOut={hold.stop}
            onLongPress={keepPressed}
            accessibilityRole="button"
            accessibilityState={{ disabled: !can }}
            accessibilityLabel={cost ? `Train ${name} for ${formatAmount(cost)}` : `${name}, maximum level`}
            hitSlop={4}
            style={({ pressed }) => [styles.train, !can ? styles.trainOff : pressed && styles.trainPressed]}
          >
            {cost && <EnergyIcon size={13} color={can ? C.amber2 : '#c99a4a'} />}
            <Txt style={[styles.trainText, !can && styles.trainTextOff]}>{cost ? formatAmount(cost) : 'Max'}</Txt>
          </Pressable>
        ) : (
          <AgentControl owner={owner} state={state} onAct={onAct} />
        )}
      </View>
      {hired && (
        <View style={styles.talents} accessibilityRole="radiogroup" accessibilityLabel={`Talent of ${name}`}>
          {TALENTS.map((item) => {
            const look = TALENT_LOOK[item];
            const on = item === talent;
            return (
              <Pressable
                key={item}
                onPress={() => setAsked(item === talent ? null : item)}
                accessibilityRole="radio"
                accessibilityState={{ checked: on }}
                accessibilityLabel={`${look.name}: ${percent(talentBonus(item, level))} ${look.gives}`}
                style={[styles.talent, on && { borderColor: look.color, backgroundColor: 'rgba(255, 255, 255, 0.06)' }, change === item && styles.talentAsked]}
              >
                {look.icon(13, on || change === item ? look.color : C.textDim)}
                <Txt style={[styles.talentText, (on || change === item) && { color: look.color }]}>{look.name}</Txt>
              </Pressable>
            );
          })}
        </View>
      )}
      {hired && change && price && (
        <View style={styles.ask}>
          <Txt style={styles.askText}>
            <Txt style={{ color: TALENT_LOOK[change].color }}>{percent(talentBonus(change, level))}</Txt> {TALENT_LOOK[change].gives} instead of {percent(talentBonus(talent, level))} {TALENT_LOOK[talent].gives}
          </Txt>
          <Pressable
            disabled={!affordable}
            onPress={() => {
              onAct((current) => chooseTalent(current, owner, change));
              setAsked(null);
            }}
            accessibilityRole="button"
            accessibilityState={{ disabled: !affordable }}
            accessibilityLabel={`Make ${name} ${TALENT_LOOK[change].name}${price.gt(0) ? ` for ${formatAmount(price)}` : ', free'}`}
            style={({ pressed }) => [styles.train, !affordable ? styles.trainOff : pressed && styles.trainPressed]}
          >
            {price.gt(0) && <EnergyIcon size={13} color={affordable ? C.amber2 : '#c99a4a'} />}
            <Txt style={[styles.trainText, !affordable && styles.trainTextOff]}>{price.gt(0) ? formatAmount(price) : 'Choose'}</Txt>
          </Pressable>
        </View>
      )}
    </View>
  );
}

export function TreePanel({ state, onAct, onClose }: TreePanelProps) {
  const part = partsAt(state.sector) - 1;
  const cost = shootCost(state);
  const can = canGrow(state);
  const rate = sapRate(state);
  const best = isPartDone(state) ? null : bestTrainee(state);
  const missing = cost && rate > 0 ? Math.max(cost.minus(state.sap).div(rate).toNumber(), 0) : 0;
  const done = isTreeDone(state)
    ? 'The World Tree is in full bloom.'
    : `${TREE_PARTS[part]} grown. ${isHarvestDone(state) ? (hasNextSector(state) ? 'The portal is open.' : '') : 'Harvest the meteorites to open the portal.'}`;
  return (
    <Sheet icon={<TreeIcon size={27} color={C.sap} />} title="World Tree" subtitle="Your agents gather Sap. Every shoot you grow raises all output, forever." onClose={onClose}>
      <View style={styles.tree}>
        <Tree state={state} size={148} />
        <View style={styles.facts}>
          <Txt style={styles.part}>{TREE_PARTS[part]}</Txt>
          <Txt style={styles.fact}>
            <Txt style={styles.strong}>
              {partShoots(state)}/{SHOOTS_PER_PART}
            </Txt>{' '}
            shoots
            {part > 0 && ` · ${state.shoots}/${SHOOTS} in all`}
          </Txt>
          <Txt style={styles.fact}>
            All output <Txt style={styles.strong}>×{formatRate(shootBoost(state))}</Txt>
          </Txt>
          <View style={styles.sap}>
            <SapIcon size={17} color={C.sap} />
            <Txt style={styles.balance}>{formatAmount(state.sap)}</Txt>
          </View>
          <Txt style={styles.rate}>+{formatRate(rate)}/s</Txt>
        </View>
      </View>

      {cost ? (
        <Pressable
          disabled={!can}
          onPress={() => onAct(growShoot)}
          accessibilityRole="button"
          accessibilityState={{ disabled: !can }}
          accessibilityLabel={`Grow a shoot for ${formatAmount(cost)} Sap, all output times ${SHOOT_BOOST}`}
          style={({ pressed }) => [styles.grow, !can ? styles.growOff : pressed && styles.growPressed]}
        >
          {!can && <View style={[styles.growFill, { width: `${Math.min(state.sap.div(cost).toNumber(), 1) * 100}%` }]} />}
          <View style={styles.growLine}>
            <Txt style={[styles.growText, !can && styles.growTextOff]}>Grow a shoot</Txt>
            <SapIcon size={17} color={can ? '#1d2c08' : C.sap} />
            <Txt style={[styles.growText, !can && styles.growTextOff]}>{formatAmount(cost)}</Txt>
          </View>
          <Txt style={[styles.growSub, can && styles.growSubOn]}>
            {can ? `All output ×${SHOOT_BOOST}` : rate === 0 ? 'hire an agent to gather Sap' : missing < 60 ? 'less than a minute left' : `${formatDuration(missing)} left`}
          </Txt>
          {can && <Glow inset={0} radius={12} color={C.sap} haze="rgba(190, 242, 100, 0.45)" />}
        </Pressable>
      ) : (
        <View style={styles.done}>
          <Txt style={styles.doneText}>{done.trim()}</Txt>
        </View>
      )}

      {isTreeOpen(state) && <BloomRow state={state} onAct={onAct} />}

      <SectionHead>Agents</SectionHead>
      <Txt style={styles.hint}>Give each agent a talent and train them. Their Sap doubles every {TRAIN_STAR} levels. Hold to train faster.</Txt>
      <View style={styles.team}>
        {TALENTS.map((talent) => {
          const look = TALENT_LOOK[talent];
          return (
            <View key={talent} style={styles.teamItem}>
              <Txt style={[styles.teamValue, { color: look.color }]}>{percent(teamBonus(state, talent))}</Txt>
              <Txt style={styles.teamName}>{look.gives}</Txt>
            </View>
          );
        })}
      </View>
      {OWNERS.map((owner) => (
        <TraineeRow key={owner} state={state} owner={owner} best={owner === best} onAct={onAct} />
      ))}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  tree: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 12, padding: 10, borderWidth: 1, borderColor: C.steel, borderRadius: 14, backgroundColor: '#08140f' },
  facts: { flex: 1, minWidth: 0, gap: 3 },
  part: { ...display(17, 700), color: C.text },
  fact: { fontSize: 13.6, lineHeight: 18.4, color: C.textDim },
  strong: { fontWeight: '700', color: C.text },
  sap: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 },
  balance: { ...display(20, 700), lineHeight: 23, color: C.sap },
  rate: { ...display(13.1, 600), lineHeight: 15, paddingLeft: 23, color: C.sap },
  grow: { minHeight: 56, alignItems: 'center', justifyContent: 'center', marginBottom: 12, borderRadius: 12, backgroundColor: C.sap },
  growPressed: { backgroundColor: '#9fd548' },
  growOff: { overflow: 'hidden', backgroundColor: C.hull3 },
  growFill: { position: 'absolute', left: 0, top: 0, bottom: 0, backgroundColor: 'rgba(190, 242, 100, 0.16)' },
  growLine: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  growText: { ...display(16.8, 700), color: '#1d2c08' },
  growTextOff: { color: C.text },
  growSub: { fontSize: 12.4, lineHeight: 16, color: C.textDim },
  growSubOn: { fontWeight: '600', color: '#33490f' },
  done: { marginBottom: 12, paddingVertical: 12, paddingHorizontal: 14, borderWidth: 1, borderColor: 'rgba(126, 226, 184, 0.45)', borderRadius: 12, backgroundColor: 'rgba(126, 226, 184, 0.1)' },
  doneText: { fontSize: 14.4, lineHeight: 19.5, textAlign: 'center', color: C.done },
  bloom: { minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16, paddingVertical: 8, paddingHorizontal: 12, borderWidth: 1, borderColor: C.steel, borderRadius: 12, backgroundColor: C.hull2 },
  bloomOpen: { borderColor: C.amber, backgroundColor: 'rgba(255, 181, 71, 0.12)' },
  pick: { minWidth: 84, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 10, backgroundColor: C.amber },
  pickPressed: { backgroundColor: C.amber2 },
  pickText: { ...display(15.2, 700), color: '#1a1206' },
  hint: { marginTop: -4, marginBottom: 10, fontSize: 12.8, lineHeight: 17, color: C.textDim },
  team: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  teamItem: { flex: 1, alignItems: 'center', paddingVertical: 7, borderRadius: 10, backgroundColor: C.hull2 },
  teamValue: { ...display(15.2, 700), lineHeight: 18 },
  teamName: { fontSize: 11.8, lineHeight: 15, color: C.textDim },
  agent: { gap: 8, marginBottom: 8, paddingVertical: 8, paddingHorizontal: 10, borderWidth: 1, borderColor: C.steel, borderRadius: 12, backgroundColor: C.hull2 },
  idle: { opacity: 0.85 },
  agentLine: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  text: { flex: 1, minWidth: 0, gap: 3 },
  nameLine: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  name: { ...display(14.6, 700), lineHeight: 17.5, flexShrink: 1 },
  best: { ...display(11, 700), overflow: 'hidden', paddingHorizontal: 6, paddingVertical: 1, borderRadius: 6, color: C.done, backgroundColor: 'rgba(126, 226, 184, 0.14)' },
  rateLine: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  sub: { fontSize: 12.8, lineHeight: 16, color: C.textDim, fontVariant: ['tabular-nums'] },
  train: { minWidth: 84, minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, paddingHorizontal: 9, borderRadius: 10, backgroundColor: C.ion },
  trainPressed: { backgroundColor: C.ion3 },
  trainOff: { backgroundColor: C.hull3 },
  trainText: { ...display(13.6, 700), color: '#ffffff' },
  trainTextOff: { color: C.textDim },
  talents: { flexDirection: 'row', gap: 6 },
  talent: { flex: 1, minHeight: 36, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, borderWidth: 1, borderColor: C.steel, borderRadius: 9 },
  talentAsked: { borderColor: C.steel2, borderStyle: 'dashed' },
  talentText: { ...display(12.4, 600), color: C.textDim },
  ask: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  askText: { flex: 1, fontSize: 12.8, lineHeight: 17, color: C.textDim },
});
