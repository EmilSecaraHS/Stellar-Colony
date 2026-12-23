// Agenții în interfață: portretul roboțelului și butonul lui (angajare, apoi pornit/oprit).
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { MAX_LEVEL, type Owner } from '../data/balance';
import { AGENT_NAMES } from '../data/config';
import { agentCost, canHire, hireAgent, isHired, isWorking, setWorking } from '../game/agents';
import { OWNERS, type GameState } from '../game/engine';
import { agentGearOf, type AgentGear } from '../scene/sectors';
import { LIGHT, nameOf } from './factories';
import { formatAmount } from './format';
import { EnergyIcon } from './icons';
import { C, display } from './theme';
import { Txt } from './Txt';

/** Câți agenți își permite jucătorul acum; apare pe butonul Agents. */
export const countHirableAgents = (state: GameState) => OWNERS.filter((owner) => canHire(state, owner)).length;

/** Ce poartă pe cap, în același fel ca roboțelul de pe hartă (src/scene/crew.ts). */
function Gear({ shape, color }: { shape: AgentGear['shape']; color: string }) {
  switch (shape) {
    case 'helmet':
      return <Path d="M9 15a11 10 0 0 1 22 0h3v3H6v-3Zm9.5-11h3v8h-3Z" fill={color} />;
    case 'hood':
      return (
        <>
          <Path d="M8 17c0-8 5-12 12-12s12 4 12 12Z" fill={color} />
          <Circle cx="20" cy="4.5" r="3" fill="#ffffff" />
          <Circle cx="6.5" cy="23" r="4" fill={color} />
          <Circle cx="33.5" cy="23" r="4" fill={color} />
        </>
      );
    case 'cog':
      return <Path d="M10 17V12h3V8h4V5h6v3h4v4h3v5Z" fill={color} />;
    case 'horns':
      return <Path d="M9 18C3 15 3 8 7 3c0 5 2 8 7 11ZM31 18c6-3 6-10 2-15 0 5-2 8-7 11ZM16 16l4-9 4 9Z" fill={color} />;
    case 'crown':
      return <Path d="M9 17 7 6l7 5 6-8 6 8 7-5-2 11Z" fill={color} />;
  }
}

/** Portretul unui agent: capul de robot, cu ochii în lumina clădirii și echipamentul sectorului. */
export function AgentFace({ owner, sector, size, awake = true }: { owner: Owner; sector: number; size: number; awake?: boolean }) {
  const { shape, body, gear } = agentGearOf(sector);
  const eyes = awake ? LIGHT[owner] : '#4a5372';
  return (
    <View style={[styles.face, { width: size, height: size, borderRadius: size * 0.24 }, !awake && styles.asleep]}>
      <Svg width={size * 0.86} height={size * 0.86} viewBox="0 0 40 40">
        <Rect x="7" y="15" width="26" height="19" rx="6" fill={body} />
        <Rect x="10.5" y="19" width="19" height="10.5" rx="4" fill="#141a2c" />
        <Rect x="13" y="21.5" width="5" height="5.5" rx="1.8" fill={eyes} />
        <Rect x="22" y="21.5" width="5" height="5.5" rx="1.8" fill={eyes} />
        <Path d="M15 36h10v3H15Z" fill={body} />
        <Gear shape={shape} color={gear} />
      </Svg>
    </View>
  );
}

interface ControlProps {
  owner: Owner;
  state: GameState;
  onAct: (action: (state: GameState) => GameState) => void;
}

/** Butonul agentului: prețul angajării, apoi un comutator pornit/oprit. */
export function AgentControl({ owner, state, onAct }: ControlProps) {
  const name = AGENT_NAMES[owner];
  if (isHired(state, owner)) {
    const on = isWorking(state, owner);
    return (
      <Pressable
        onPress={() => onAct((current) => setWorking(current, owner, !isWorking(current, owner)))}
        accessibilityRole="switch"
        aria-checked={on}
        accessibilityLabel={`Agent ${name}, upgrades the ${nameOf(owner, state.sector)}`}
        hitSlop={8}
        style={[styles.track, on && styles.trackOn]}
      >
        <View style={[styles.knob, on && styles.knobOn]} />
      </Pressable>
    );
  }
  const cost = formatAmount(agentCost(owner));
  const can = canHire(state, owner);
  return (
    <Pressable
      disabled={!can}
      onPress={() => onAct((current) => hireAgent(current, owner))}
      accessibilityRole="button"
      accessibilityState={{ disabled: !can }}
      accessibilityLabel={`Hire agent ${name} for ${cost}`}
      hitSlop={4}
      style={({ pressed }) => [styles.hire, !can ? styles.hireOff : pressed && styles.hirePressed]}
    >
      <Txt style={[styles.hireText, !can && styles.hireTextOff]}>Hire</Txt>
      <EnergyIcon size={13} color={can ? C.amber2 : '#c99a4a'} />
      <Txt style={[styles.hireText, !can && styles.hireTextOff]}>{cost}</Txt>
    </Pressable>
  );
}

/** Agentul în cardul clădirii lui, sub butonul de upgrade. Clădirea blocată sau la maxim nu mai are nevoie de unul. */
export function AgentRow({ owner, state, onAct }: ControlProps) {
  const level = state.levels[owner];
  const hired = isHired(state, owner);
  if (level === 0 || (level >= MAX_LEVEL && !hired)) return null;
  const working = isWorking(state, owner);
  return (
    <View style={styles.row}>
      <AgentFace owner={owner} sector={state.sector} size={32} awake={!hired || working} />
      <View style={styles.text}>
        <Txt style={styles.name}>{AGENT_NAMES[owner]}</Txt>
        <Txt style={styles.sub}>{!hired ? 'Autopilot' : level >= MAX_LEVEL ? 'Job done' : working ? 'Working' : 'Paused'}</Txt>
      </View>
      {level < MAX_LEVEL && <AgentControl owner={owner} state={state} onAct={onAct} />}
    </View>
  );
}

const styles = StyleSheet.create({
  face: { alignItems: 'center', justifyContent: 'center', backgroundColor: '#1d2440' },
  asleep: { opacity: 0.7 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 9, marginBottom: -4, paddingTop: 8, borderTopWidth: 1, borderTopColor: C.cardLine },
  text: { flex: 1, minWidth: 0 },
  name: { ...display(13.8, 700), lineHeight: 16, color: C.cardText },
  sub: { fontSize: 11.5, lineHeight: 14, color: C.cardDim },
  track: { width: 46, height: 26, justifyContent: 'center', paddingHorizontal: 3, borderWidth: 1, borderColor: C.steel2, borderRadius: 13, backgroundColor: C.hull },
  trackOn: { borderColor: C.buyEdge, backgroundColor: C.buy },
  knob: { width: 18, height: 18, borderRadius: 9, backgroundColor: C.textDim },
  knobOn: { alignSelf: 'flex-end', backgroundColor: '#e8fffb' },
  hire: { minHeight: 36, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, paddingHorizontal: 9, borderRadius: 10, backgroundColor: C.ion },
  hirePressed: { backgroundColor: C.ion3 },
  hireOff: { backgroundColor: C.hull3 },
  hireText: { ...display(13.1, 700), color: '#ffffff' },
  hireTextOff: { color: C.textDim },
});
