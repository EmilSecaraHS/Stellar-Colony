// Agenții în interfață: portretul roboțelului și butonul lui (angajare, apoi pornit/oprit).
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';
import { MAX_LEVEL, type Owner } from '../data/balance';
import { AGENT_NAMES } from '../data/config';
import { agentCost, canHire, hasWork, hireAgent, isHired, isWorking, setWorking } from '../game/agents';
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
    case 'wizard':
      return <Path d="M4 16.5c2-1.6 5-2.4 8-2.8L17 5c2-3 7-4 11-2-3 0-4 1.5-3.5 3.5l2.5 7.2c3.5.4 6.5 1.2 9 2.8-5 2.4-27 2.4-32 0Z" fill={color} />;
    case 'nightcap':
      return (
        <>
          <Path d="M8 16C9 7 16 3 23 5c6 1.5 9 6 11 11-3-2-6-3-9-2l1 2Z" fill={color} />
          <Rect x="6" y="13.5" width="23" height="4.5" rx="2.2" fill="#ffffff" />
          <Circle cx="34.5" cy="17.5" r="3" fill="#ffffff" />
        </>
      );
    case 'pharaoh':
      return (
        <>
          <Path d="M7 33V13C8 7 13 4 20 4s12 3 13 9v20h-3.5V17h-19v16Z" fill={color} />
          <Path d="M8 13.5h24M11 8.5h18" stroke="#f2d48a" strokeWidth="2" />
          <Path d="M18.5 13V8.5a1.5 1.5 0 0 1 3 0V13Z" fill="#f2c552" />
        </>
      );
    case 'headphones':
      return (
        <>
          <Path d="M7 23V18C7 10 12 5.5 20 5.5S33 10 33 18v5" fill="none" stroke={color} strokeWidth="3.2" />
          <Rect x="3.5" y="19" width="6.5" height="11" rx="3" fill={color} />
          <Rect x="30" y="19" width="6.5" height="11" rx="3" fill={color} />
        </>
      );
    case 'unicorn':
      return (
        <>
          <Path d="M17 15.5 20 1.5l3 14Z" fill="#ffd257" />
          <Path d="M8 16.5 9 8l5.5 6ZM32 16.5 31 8l-5.5 6Z" fill={color} />
          <Path d="M13.5 16c.5-3.5 3.5-4.5 6.5-3s4.5 1 6.5 3Z" fill={color} />
        </>
      );
    case 'halo':
      return (
        <>
          <Ellipse cx="20" cy="7" rx="10" ry="3.2" fill="none" stroke={color} strokeWidth="2.6" />
          <Path d="M7 22C2 21 .5 17 .8 13c3 1 6 3 6.7 6ZM33 22c5-1 6.5-5 6.2-9-3 1-6 3-6.7 6Z" fill={color} />
        </>
      );
    case 'leaf':
      return (
        <>
          <Path d="M3 17C6 8 14 4.5 22 6c7 1.3 12 5 15 11-11 2.5-23 2.5-34 0Z" fill={color} />
          <Path d="M7 15.500c8-5 17-6.5 26-.5M20 9.5 22 2.5" fill="none" stroke="#2f7a2c" strokeWidth="1.8" strokeLinecap="round" />
        </>
      );
    case 'snorkel':
      return (
        <>
          <Rect x="8" y="16.5" width="24" height="15" rx="6" fill="none" stroke={color} strokeWidth="2.8" />
          <Path d="M35 29V9c0-3 3-4 4-2" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" />
          <Path d="M10 13.500h20" stroke={color} strokeWidth="3" strokeLinecap="round" />
        </>
      );
    case 'mushroom':
      return (
        <>
          <Path d="M3.5 17C4 8 11 3 20 3s16 5 16.5 14Z" fill={color} />
          <Circle cx="13" cy="10.5" r="2.5" fill="#fff4dc" />
          <Circle cx="21.5" cy="7" r="2.2" fill="#fff4dc" />
          <Circle cx="28.5" cy="12" r="2.7" fill="#fff4dc" />
        </>
      );
    case 'frog':
      return (
        <>
          <Path d="M6 18C6 10 12 7.5 20 7.500S34 10 34 18Z" fill={color} />
          <Circle cx="11.5" cy="7.5" r="4.8" fill={color} />
          <Circle cx="28.5" cy="7.5" r="4.8" fill={color} />
          <Circle cx="11.5" cy="7" r="2.2" fill="#142a16" />
          <Circle cx="28.5" cy="7" r="2.2" fill="#142a16" />
        </>
      );
    case 'bee':
      return (
        <>
          <Path d="M7 21C1 19-1 14 1 10c4 1 6.5 4 7 8ZM33 21c6-2 8-7 6-11-4 1-6.5 4-7 8Z" fill="#eaf6ff" opacity="0.9" />
          <Path d="M9 16.500C10 9.5 14.5 7 20 7s10 2.5 11 9.500Z" fill={color} />
          <Path d="M13.5 9.5 9 2.500M26.5 9.5 31 2.500M17 7.200v9M23 7.200v9" stroke="#33231a" strokeWidth="2.4" strokeLinecap="round" />
          <Circle cx="9" cy="2.8" r="2.2" fill={color} />
          <Circle cx="31" cy="2.8" r="2.2" fill={color} />
        </>
      );
    case 'butterfly':
      return (
        <>
          <Path d="M8 24C0 22-1.5 11 1 5c6 0 10 6 9.5 12ZM32 24c8-2 9.5-13 7-19-6 0-10 6-9.5 12Z" fill={color} />
          <Path d="M7 30c-5 1-7 5-5 8 4 0 7-3 7.5-6ZM33 30c5 1 7 5 5 8-4 0-7-3-7.5-6Z" fill={color} />
          <Path d="M16 15.5 12.5 5M24 15.5 27.5 5" stroke={color} strokeWidth="2" strokeLinecap="round" />
        </>
      );
    case 'sprout':
      return (
        <>
          <Path d="M8 17C9 11.5 14 10 20 10s11 1.5 12 7Z" fill="#a5733f" />
          <Path d="M20 11V6" stroke="#7a5230" strokeWidth="2.4" strokeLinecap="round" />
          <Path d="M20 7C13 8.5 9 5.5 8 .8c6-.8 11 1.2 12 6.200ZM20 7c7 1.5 11-1.5 12-6.200C26 0 21 2 20 7Z" fill={color} />
        </>
      );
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

/** Agentul în cardul clădirii lui, sub butonul de upgrade. Clădirea blocată sau la maxim nu are nevoie de unul (pe planetele vii, da: strânge sevă). */
export function AgentRow({ owner, state, onAct }: ControlProps) {
  const level = state.levels[owner];
  const hired = isHired(state, owner);
  if (!hired && !hasWork(state, owner)) return null;
  const working = isWorking(state, owner);
  return (
    <View style={styles.row}>
      <AgentFace owner={owner} sector={state.sector} size={32} awake={!hired || working} />
      <View style={styles.text}>
        <Txt style={styles.name}>{AGENT_NAMES[owner]}</Txt>
        <Txt style={styles.sub}>{!hired ? 'Autopilot' : level >= MAX_LEVEL ? 'Job done' : working ? 'Working' : 'Paused'}</Txt>
      </View>
      {(level < MAX_LEVEL || !hired) && <AgentControl owner={owner} state={state} onAct={onAct} />}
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
