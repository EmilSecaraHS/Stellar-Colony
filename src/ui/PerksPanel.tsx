import { Pressable, StyleSheet, View } from 'react-native';
import { CORE, FACTORIES, type Owner } from '../data/balance';
import { buyPerk, canBuyPerk, isPerkLocked, perkOffer, perkTotal, type GameState, type PerkTarget } from '../game/engine';
import { Thumb } from './decor';
import { artOf } from './art';
import { nameOf } from './factories';
import { formatAmount, formatMultiplier } from './format';
import { EnergyIcon, PerksIcon } from './icons';
import { Sheet } from './panels';
import { C, display } from './theme';
import { Txt } from './Txt';

interface PerkRow {
  label: string;
  target: PerkTarget;
}

interface PerkGroup {
  key: string;
  /** Clădirea grupului, pentru nume și imagine; rețeaua nu are una. */
  owner?: Owner;
  rows: PerkRow[];
}

export const PERK_GROUPS: PerkGroup[] = [
  { key: 'network', rows: [{ label: 'Network output', target: { kind: 'revenue' } }] },
  {
    key: CORE.id,
    owner: CORE.id,
    rows: [
      { label: 'Output per interval', target: { kind: 'multiplier', owner: CORE.id } },
      { label: 'Storage', target: { kind: 'storage' } },
    ],
  },
  ...FACTORIES.map((factory) => ({
    key: factory.id,
    owner: factory.id,
    rows: [
      { label: 'Output per cycle', target: { kind: 'multiplier', owner: factory.id } as const },
      { label: 'Speed', target: { kind: 'speed', owner: factory.id } as const },
    ],
  })),
];

/** Câte perkuri își permite jucătorul acum; apare pe butonul de perkuri. */
export const countAffordablePerks = (state: GameState) =>
  PERK_GROUPS.flatMap((group) => group.rows).filter((row) => canBuyPerk(state, row.target)).length;

interface PerksPanelProps {
  state: GameState;
  onAct: (action: (state: GameState) => GameState) => void;
  onClose: () => void;
}

export function PerksPanel({ state, onAct, onClose }: PerksPanelProps) {
  return (
    <Sheet icon={<PerksIcon size={26} color={C.amber} />} title="Perks" subtitle="They stack. Each one costs more than the last." onClose={onClose}>
      {PERK_GROUPS.map((group) => {
        const locked = group.rows.some((row) => isPerkLocked(state, row.target));
        return (
          <View key={group.key} style={[styles.group, locked && styles.groupLocked]}>
            <View style={styles.head}>
              {group.owner ? (
                <Thumb art={artOf(group.owner, state.sector)} size={30} />
              ) : (
                <View style={styles.network}>
                  <EnergyIcon size={18} color={C.amber} />
                </View>
              )}
              <Txt style={styles.headText} accessibilityRole="header">
                {group.owner ? nameOf(group.owner, state.sector) : 'Colony network'}
              </Txt>
            </View>
            {group.rows.map((row, i) => {
              const offer = perkOffer(state, row.target);
              const can = canBuyPerk(state, row.target);
              return (
                <View key={row.label} style={[styles.row, i > 0 && styles.rowLine]}>
                  <View style={styles.name}>
                    <Txt style={styles.nameText}>{row.label}</Txt>
                    <Txt style={styles.nameSub}>{locked ? 'Unlock the factory first' : `now ×${formatMultiplier(perkTotal(state, row.target))}`}</Txt>
                  </View>
                  <Pressable
                    disabled={!can}
                    onPress={() => onAct((current) => buyPerk(current, row.target))}
                    accessibilityRole="button"
                    accessibilityLabel={offer ? `${row.label} ×${offer.value} for ${formatAmount(offer.cost)}` : `${row.label} complete`}
                    style={({ pressed }) => [styles.buy, !can ? styles.buyOff : pressed && styles.buyPressed]}
                  >
                    {offer ? (
                      <Txt style={[styles.buyText, !can && styles.buyTextOff]} numberOfLines={1}>
                        ×{offer.value} <Txt style={styles.cost}>{formatAmount(offer.cost)}</Txt>
                      </Txt>
                    ) : (
                      <Txt style={[styles.buyText, styles.buyTextOff]}>Complete</Txt>
                    )}
                  </Pressable>
                </View>
              );
            })}
          </View>
        );
      })}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  group: {
    marginBottom: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: C.steel,
    borderRadius: 12,
    backgroundColor: C.hull2,
  },
  groupLocked: { opacity: 0.5 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 2, marginBottom: 6 },
  headText: { ...display(16, 700), flexShrink: 1 },
  network: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center', borderRadius: 7, backgroundColor: C.hull3 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 7 },
  rowLine: { borderTopWidth: 1, borderTopColor: C.steel },
  name: { flex: 1 },
  nameText: { fontSize: 14.4, fontWeight: '700' },
  nameSub: { fontSize: 12.8, color: C.textDim },
  buy: { minWidth: 118, minHeight: 40, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12, borderRadius: 10, backgroundColor: C.ion },
  buyPressed: { backgroundColor: C.ion3 },
  buyOff: { backgroundColor: C.hull3 },
  buyText: { ...display(16, 700), color: '#ffffff' },
  buyTextOff: { color: C.textDim },
  cost: { opacity: 0.85 },
});
