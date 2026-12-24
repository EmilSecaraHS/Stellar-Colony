import { StyleSheet, View } from 'react-native';
import { MAX_LEVEL } from '../data/balance';
import { AGENT_NAMES } from '../data/config';
import { isHired, isWorking } from '../game/agents';
import { OWNERS, type GameState } from '../game/engine';
import { isTreeOpen } from '../game/worldTree';
import { AgentControl, AgentFace } from './agents';
import { nameOf } from './factories';
import { AgentsIcon, LockIcon } from './icons';
import { Sheet } from './panels';
import { C, display } from './theme';
import { Txt } from './Txt';

interface AgentsPanelProps {
  state: GameState;
  onAct: (action: (state: GameState) => GameState) => void;
  onClose: () => void;
}

/** Panoul agenților: câte unul pentru fiecare clădire, cu prețul angajării sau comutatorul lui. */
export function AgentsPanel({ state, onAct, onClose }: AgentsPanelProps) {
  const living = isTreeOpen(state);
  return (
    <Sheet
      icon={<AgentsIcon size={26} color={C.amber} />}
      title="Agents"
      subtitle={
        living
          ? 'On living worlds every agent gathers Sap, too. Open Tree to train them and pick their talents.'
          : 'Each agent buys upgrades for one building while the game is open, and saves up for your next unlock.'
      }
      onClose={onClose}
    >
      {OWNERS.map((owner) => {
        const level = state.levels[owner];
        const locked = level === 0;
        const hired = isHired(state, owner);
        const working = isWorking(state, owner);
        const maxed = level >= MAX_LEVEL;
        const status = maxed ? (living && hired ? 'gathering Sap' : 'max level') : !hired ? 'no agent' : working ? 'working' : 'paused';
        return (
          <View key={owner} style={[styles.row, locked && styles.locked]}>
            <AgentFace owner={owner} sector={state.sector} size={42} awake={!locked && (!hired || working)} />
            <View style={styles.text}>
              <Txt style={styles.name}>{AGENT_NAMES[owner]}</Txt>
              <Txt style={styles.building}>{nameOf(owner, state.sector)}</Txt>
              {!locked && <Txt style={[styles.status, hired && (working || (living && maxed)) && styles.statusOn]}>{`Lv ${level} · ${status}`}</Txt>}
            </View>
            {locked ? (
              <View style={styles.lock}>
                <LockIcon size={14} color={C.textDim} />
                <Txt style={styles.lockText}>Locked</Txt>
              </View>
            ) : (
              // La nivelul maxim nu mai e nimic de cumpărat, deci nici de oprit; se angajează doar pentru sevă.
              (!maxed || (living && !hired)) && <AgentControl owner={owner} state={state} onAct={onAct} />
            )}
          </View>
        );
      })}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 62,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: C.steel,
    borderRadius: 12,
    backgroundColor: C.hull2,
  },
  locked: { opacity: 0.55 },
  text: { flex: 1, minWidth: 0, gap: 1 },
  name: { ...display(15.2, 700), lineHeight: 18 },
  building: { fontSize: 13.1, lineHeight: 16.5, color: C.text },
  status: { fontSize: 12, lineHeight: 15.5, color: C.textDim },
  statusOn: { color: C.done },
  lock: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  lockText: { fontSize: 12.8, color: C.textDim },
});
