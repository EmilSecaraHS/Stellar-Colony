// Cardurile pentru finalul sectorului: Antena (ultima unitate) și meteoriții de cules.
import { FACTORIES } from '../data/balance';
import {
  ANTENNA,
  antennaCost,
  buildAntenna,
  canBuildAntenna,
  canHarvest,
  harvest,
  isAntennaAvailable,
  meteoriteCost,
  meteoriteCount,
  type GameState,
} from '../game/engine';
import { AnchoredCard } from './AnchoredCard';
import { BuyButton, BuyText, buyEnergy, CardBar, CardNote, CardTitle } from './cardParts';
import { nameOf } from './factories';
import { formatAmount } from './format';
import { EnergyIcon } from './icons';
import type { Box } from './placement';

interface GoalCardProps {
  state: GameState;
  anchor: Box;
  bounds: Box;
  onAct: (action: (state: GameState) => GameState) => void;
  onClose: () => void;
}

/** Bara „câți meteoriți s-au cules”. */
function HarvestBar({ state }: { state: GameState }) {
  const count = meteoriteCount(state);
  const done = state.harvested.length;
  return <CardBar fill={done / count} text={`${done}/${count}`} />;
}

/** Antena: se construiește o dată pe sector, după ultima fabrică, și deschide etapa meteoriților. */
export function AntennaCard({ state, anchor, bounds, onAct, onClose }: GoalCardProps) {
  const built = state.antenna;
  const available = isAntennaAvailable(state);
  const canBuy = canBuildAntenna(state);
  const last = nameOf(FACTORIES[FACTORIES.length - 1].id, state.sector);
  const name = nameOf(ANTENNA, state.sector);
  return (
    <AnchoredCard anchor={anchor} bounds={bounds} label={name} onClose={onClose}>
      <CardTitle level={built ? 'Online' : 'Locked'} name={name} fresh={state.unseen.includes(ANTENNA)} />
      <CardNote>{built ? 'Meteorites harvested' : `Finds ${meteoriteCount(state)} meteorites. Harvest them all to open the portal.`}</CardNote>
      {built ? (
        <HarvestBar state={state} />
      ) : (
        <BuyButton
          ready={canBuy}
          disabled={!available}
          label={available ? `Build for ${formatAmount(antennaCost(state))}` : `Unlock ${last} first`}
          onPress={() => canBuy && onAct(buildAntenna)}
        >
          {available ? (
            <>
              <BuyText ready={canBuy}>Build</BuyText>
              <EnergyIcon size={18} color={buyEnergy(canBuy)} />
              <BuyText ready={canBuy}>{formatAmount(antennaCost(state))}</BuyText>
            </>
          ) : (
            <BuyText ready={false} note>
              Unlock {last} first
            </BuyText>
          )}
        </BuyButton>
      )}
    </AnchoredCard>
  );
}

/** Un meteorit: fiecare costă mai mult decât cel dinainte, oricare ar fi ales. */
export function MeteoriteCard({ state, index, anchor, bounds, onAct, onClose }: GoalCardProps & { index: number }) {
  const cost = meteoriteCost(state);
  const canBuy = canHarvest(state);
  return (
    <AnchoredCard anchor={anchor} bounds={bounds} label="Meteorite" onClose={onClose}>
      <CardTitle level="Meteorite" name="Stellar ore inside" />
      <HarvestBar state={state} />
      <BuyButton
        ready={canBuy}
        disabled={cost === null}
        label={cost ? `Harvest for ${formatAmount(cost)}` : 'Harvested'}
        onPress={() => canBuy && onAct((current) => harvest(current, index))}
      >
        <BuyText ready={canBuy}>Harvest</BuyText>
        <EnergyIcon size={18} color={buyEnergy(canBuy)} />
        <BuyText ready={canBuy}>{cost ? formatAmount(cost) : '—'}</BuyText>
      </BuyButton>
    </AnchoredCard>
  );
}
