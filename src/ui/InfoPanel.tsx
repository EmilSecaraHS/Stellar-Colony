import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { ANTENNA, OWNERS, perSecond, perTask, taskTime, type GameState, type UnitId } from '../game/engine';
import { NewDot, Thumb } from './decor';
import { artOf } from './art';
import { nameOf } from './factories';
import { formatAmount, formatRate, formatSeconds } from './format';
import { LockIcon } from './icons';
import { Modal, Overlay } from './panels';
import { C, display } from './theme';
import { Txt } from './Txt';

interface InfoPanelProps {
  state: GameState;
  /** Atingerea unui rând aduce unitatea în fața camerei și îi deschide cardul. */
  onPick: (unit: UnitId) => void;
  onClose: () => void;
}

/** Ce scrie în locul valorilor unei unități încă blocate. */
const HIDDEN = '???';

/** Pe telefoanele mici (până la 360 de puncte), coloanele se strâng. */
const useColumns = () => {
  const narrow = useWindowDimensions().width <= 360;
  return { thumb: narrow ? 28 : 36, cell: narrow ? 46 : 52, gap: narrow ? 5 : 6 };
};

interface RowProps {
  unit: UnitId;
  sector: number;
  fresh: boolean;
  locked: boolean;
  status: string;
  values: [string, string, string];
  onPress: () => void;
}

function Row({ unit, sector, fresh, locked, status, values, onPress }: RowProps) {
  const cols = useColumns();
  const labels = ['Time per task', 'Production per task', 'Production per second'];
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${nameOf(unit, sector)}, ${status}, ${values.map((value, i) => `${labels[i]}: ${value}`).join(', ')}`}
      style={({ pressed }) => [styles.row, { gap: cols.gap }, pressed && styles.rowPressed]}
    >
      <Thumb art={artOf(unit, sector)} size={cols.thumb} radius={8} dimmed={locked} />
      <View style={styles.name}>
        <View style={styles.nameLine}>
          <Txt style={styles.nameText}>{nameOf(unit, sector)}</Txt>
          {fresh && <NewDot />}
        </View>
        <View style={styles.status}>
          {locked && <LockIcon size={12} color={C.textDim} />}
          <Txt style={styles.statusText}>{status}</Txt>
        </View>
      </View>
      {values.map((value, i) => (
        <Txt key={labels[i]} numberOfLines={1} style={[styles.cell, { width: cols.cell }, i === 2 && styles.valueLast, locked && styles.valueLocked]}>
          {value}
        </Txt>
      ))}
    </Pressable>
  );
}

/**
 * Meniul Info: toate unitățile nivelului, câte una pe rând, cu durata unui ciclu, producția pe ciclu
 * și producția pe secundă. Valorile vin din starea jocului, deci se schimbă după fiecare upgrade.
 */
export function InfoPanel({ state, onPick, onClose }: InfoPanelProps) {
  const cols = useColumns();
  return (
    <Overlay onClose={onClose} padding={12}>
      <Modal title="Info" onClose={onClose} style={styles.modal}>
        <View style={[styles.cols, { gap: cols.gap }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <Txt style={[styles.colText, styles.colFirst]}>Unit</Txt>
          <Txt style={[styles.colText, { width: cols.cell }]}>{'Time\n/ task'}</Txt>
          <Txt style={[styles.colText, { width: cols.cell }]}>{'Prod.\n/ task'}</Txt>
          <Txt style={[styles.colText, { width: cols.cell }]}>{'Prod.\n/ s'}</Txt>
        </View>
        <ScrollView style={styles.list} contentContainerStyle={styles.listContent}>
          {OWNERS.map((owner) => {
            const level = state.levels[owner];
            const locked = level === 0;
            return (
              <Row
                key={owner}
                unit={owner}
                sector={state.sector}
                fresh={state.unseen.includes(owner)}
                locked={locked}
                status={locked ? 'Locked' : `Lv ${level}`}
                values={locked ? [HIDDEN, HIDDEN, HIDDEN] : [formatSeconds(taskTime(state, owner)), formatAmount(perTask(state, owner)), formatRate(perSecond(state, owner))]}
                onPress={() => onPick(owner)}
              />
            );
          })}
          {/* Antena nu produce: găsește meteoriții. */}
          <Row
            unit={ANTENNA}
            sector={state.sector}
            fresh={state.unseen.includes(ANTENNA)}
            locked={!state.antenna}
            status={state.antenna ? 'Online' : 'Locked'}
            values={state.antenna ? ['—', '—', '—'] : [HIDDEN, HIDDEN, HIDDEN]}
            onPress={() => onPick(ANTENNA)}
          />
        </ScrollView>
      </Modal>
    </Overlay>
  );
}

const styles = StyleSheet.create({
  modal: { maxWidth: 440, maxHeight: '92%', paddingTop: 12, paddingHorizontal: 12, paddingBottom: 10, overflow: 'hidden' },
  cols: { flexDirection: 'row', alignItems: 'center', paddingTop: 0, paddingRight: 9, paddingBottom: 6, paddingLeft: 7 },
  colText: { fontSize: 10.5, fontWeight: '600', lineHeight: 12.6, color: C.textDim, textAlign: 'right' },
  colFirst: { flex: 1, textAlign: 'left' },
  list: { flexGrow: 0, flexShrink: 1 },
  listContent: { gap: 6, paddingBottom: 2 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 6,
    paddingRight: 8,
    paddingBottom: 6,
    paddingLeft: 6,
    borderWidth: 1,
    borderColor: C.steel,
    borderRadius: 12,
    backgroundColor: C.hull2,
  },
  rowPressed: { backgroundColor: C.hull3 },
  name: { flex: 1, minWidth: 0, gap: 2 },
  nameLine: { flexDirection: 'row', alignItems: 'center' },
  nameText: { ...display(13.8, 700), lineHeight: 15.9, flexShrink: 1 },
  status: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  statusText: { fontSize: 11.8, color: C.textDim },
  cell: { ...display(12.8, 600), textAlign: 'right' },
  valueLast: { color: C.amber2 },
  valueLocked: { color: C.textDim },
});
