import { StyleSheet, View } from 'react-native';
import { MAX_LEVEL, MILESTONES, type Owner } from '../data/balance';
import {
  buyLevels,
  isAvailable,
  isCore,
  lastMilestoneLevel,
  nextCost,
  nextMilestone,
  perSecond,
  perTask,
  previousFactory,
  starsAt,
  taskTime,
  type GameState,
} from '../game/engine';
import { AgentRow } from './agents';
import { AnchoredCard } from './AnchoredCard';
import { BuyButton, BuyText, buyEnergy, CardBar, CardTitle } from './cardParts';
import { nameOf } from './factories';
import { formatAmount, formatRate, formatSeconds } from './format';
import { ArrowUpIcon, EnergyIcon, SpeedIcon, StarIcon } from './icons';
import type { Box } from './placement';
import { C, display } from './theme';
import { Txt } from './Txt';
import { useHoldRepeat } from './useHoldRepeat';

interface FactoryCardProps {
  owner: Owner;
  state: GameState;
  anchor: Box;
  bounds: Box;
  onAct: (action: (state: GameState) => GameState) => void;
  onClose: () => void;
}

/** Cardul unei fabrici sau al nucleului: nivel, nume, stele, drumul spre steaua următoare, două valori și upgrade-ul. */
export function FactoryCard({ owner, state, anchor, bounds, onAct, onClose }: FactoryCardProps) {
  const level = state.levels[owner];
  const locked = level === 0;
  const maxed = level >= MAX_LEVEL;
  // Fabrica următoare arată cum va lucra la nivelul 1; cele de după ea își țin valorile ascunse.
  const hidden = !isAvailable(state, owner);
  const previous = previousFactory(owner);
  const name = nameOf(owner, state.sector);
  const previousName = previous && nameOf(previous, state.sector);
  const shown = locked ? { ...state, levels: { ...state.levels, [owner]: 1 } } : state;
  const stars = starsAt(level);
  const next = nextMilestone(level);
  const from = lastMilestoneLevel(level);
  const to = next?.level ?? MAX_LEVEL;
  const cost = nextCost(state, owner);
  const canBuy = cost !== null && state.energy.gte(cost);
  const fresh = state.unseen.includes(owner);

  const amount = formatAmount(perTask(shown, owner));
  const interval = formatSeconds(taskTime(shown, owner));
  const rate = formatRate(perSecond(shown, owner));
  const perInterval = isCore(owner) ? 'Released per interval' : 'Produced per interval';

  const upgrade = useHoldRepeat(() => onAct((current) => buyLevels(current, owner, 1)));

  const reward = next && (
    <View
      style={styles.reward}
      accessibilityLabel={`At level ${next.level}: ${next.output > 1 ? `output ×${next.output}` : `speed ×${next.speed}`}`}
    >
      {next.output > 1 ? <EnergyIcon size={13} color={C.amber2} /> : <SpeedIcon size={13} color={C.amber2} />}
      <Txt style={styles.rewardText}>×{next.output > 1 ? next.output : next.speed}</Txt>
    </View>
  );

  return (
    <AnchoredCard anchor={anchor} bounds={bounds} label={name} onClose={onClose}>
      <CardTitle level={locked ? 'Locked' : `Level ${level}`} name={name} fresh={fresh} />
      <View style={styles.stars} accessibilityLabel={`${stars} of ${MILESTONES.length} stars`}>
        {MILESTONES.map((milestone, i) => (
          <StarIcon key={milestone.level} size={18} filled={i < stars} color={i < stars ? C.star : C.starOff} />
        ))}
      </View>

      <CardBar fill={maxed ? 1 : (level - from) / (to - from)} text={maxed ? 'MAX' : `${level}/${to}`} side={reward} />

      {/* Producția: cât face clădirea la fiecare interval („1.45M / 1.5s”) și, alături, cât înseamnă pe secundă. */}
      <View
        style={styles.values}
        accessible
        accessibilityLabel={hidden ? `${perInterval}: unknown` : `${perInterval}: ${amount} every ${interval}, ${rate} per second`}
      >
        <View style={styles.stat}>
          <EnergyIcon size={16} color={C.amber} />
          <Txt style={styles.valueText}>
            {hidden ? '???' : amount}
            <Txt style={styles.per}> / {hidden ? '???' : interval}</Txt>
          </Txt>
        </View>
        {!hidden && <Txt style={styles.rate}>= {rate}/s</Txt>}
      </View>

      <BuyButton
        ready={canBuy}
        disabled={cost === null}
        label={
          cost === null
            ? hidden && previousName
              ? `Unlock ${previousName} first`
              : 'Max level'
            : `${locked ? 'Unlock' : `Upgrade to level ${level + 1}`} for ${formatAmount(cost)}`
        }
        onPressIn={() => {
          if (canBuy) upgrade.start();
        }}
        onPressOut={upgrade.stop}
      >
        {cost === null ? (
          <BuyText ready={false} note={hidden && previous !== null}>
            {hidden && previousName ? `Unlock ${previousName} first` : 'Max level'}
          </BuyText>
        ) : (
          <>
            {locked ? <BuyText ready={canBuy}>Unlock</BuyText> : <ArrowUpIcon size={18} color={canBuy ? '#e8fffb' : C.cardDim} />}
            <EnergyIcon size={18} color={buyEnergy(canBuy)} />
            <BuyText ready={canBuy}>{formatAmount(cost)}</BuyText>
          </>
        )}
      </BuyButton>
      <AgentRow owner={owner} state={state} onAct={onAct} />
    </AnchoredCard>
  );
}

const styles = StyleSheet.create({
  stars: { flexDirection: 'row', gap: 3, marginBottom: 9 },
  reward: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingTop: 2,
    paddingRight: 7,
    paddingBottom: 1,
    paddingLeft: 5,
    borderWidth: 1,
    borderColor: 'rgba(255, 181, 71, 0.5)',
    borderRadius: 999,
    backgroundColor: 'rgba(255, 181, 71, 0.12)',
  },
  rewardText: { ...display(12, 700), color: C.amber2 },
  values: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    rowGap: 2,
    columnGap: 10,
    marginBottom: 10,
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: C.card2,
  },
  stat: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  valueText: { ...display(16.3, 700), color: C.cardText },
  per: { ...display(13.1, 600), color: C.cardDim },
  rate: { ...display(13.1, 700), color: C.cardDim },
});
