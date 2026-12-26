import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, useWindowDimensions, View, type LayoutChangeEvent, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FACTORIES, type Owner } from '../data/balance';
import { CITIES } from '../data/cities';
import { LEVELS, RING_NAMES, TREE_PARTS } from '../data/config';
import { cityBonus, cityOf, countReadyCities, isCityDone, isCityReady, nextLot } from '../game/city';
import {
  ANTENNA,
  income,
  isAntennaAvailable,
  isPortalOpen,
  lightLot,
  markSeen,
  meteoriteCount,
  sectorStage,
  travel,
  type GameState,
} from '../game/engine';
import { canForge, genesisBoost, isGenesisDone, isGenesisOpen, isRingDone, outpostCount, ringsAt } from '../game/genesis';
import type { LoadStatus } from '../game/session';
import { countDiscoveries, isMapOpen } from '../game/starMap';
import { bloomSeconds, canGrow, isBloomOpen, isPartDone, isTreeDone, isTreeOpen, partsAt, pickBloom, sapRate, shootBoost } from '../game/worldTree';
import { watchBack } from '../platform/back';
import { useLocalTools } from '../platform/localTools';
import { deviceStorage } from '../platform/storage';
import type { ViewSettings } from '../scene/ColonyScene';
import { countHirableAgents } from './agents';
import { AgentsPanel } from './AgentsPanel';
import { CityBar } from './CityBar';
import { ColonyView, type MapControl } from './ColonyView';
import { Glow } from './decor';
import { FactoryCard } from './FactoryCard';
import { loreOf, nameOf } from './factories';
import { countOutpostUpgrades, GenesisPanel } from './GenesisPanel';
import { AntennaCard, finishText, MeteoriteCard } from './GoalCards';
import { formatAmount, formatMultiplier, formatRate } from './format';
import { Hud } from './Hud';
import { AgentsIcon, BloomIcon, CityIcon, CloseIcon, CompassIcon, GenesisIcon, PerksIcon, RadarIcon, RotateLeftIcon, RotateRightIcon, SectorsIcon, TreeIcon } from './icons';
import { InfoPanel } from './InfoPanel';
import { meteoriteSpots } from './mapLayout';
import { MissionsPanel } from './MissionsPanel';
import { Appear } from './panels';
import { countAffordablePerks, PerksPanel } from './PerksPanel';
import type { Box } from './placement';
import { loadPrefs, savePrefs } from './prefs';
import { SectorMap } from './SectorMap';
import { SettingsPanel } from './SettingsPanel';
import { StarMap } from './StarMap';
import { CITY_ID, isUnit, lotOfTarget, lotTarget, meteoriteId, meteoriteIndex, PORTAL_ID, type TargetId } from './targets';
import { C, display } from './theme';
import { countTrainings, TreePanel } from './TreePanel';
import { Txt } from './Txt';
import { useGame } from './useGame';
import { Warp, WARP_MS } from './Warp';
import { WelcomeDialog } from './WelcomeDialog';

type Panel = 'agents' | 'genesis' | 'info' | 'map' | 'missions' | 'perks' | 'sectors' | 'settings' | 'tree';

interface OpenCard {
  target: TargetId;
  anchor: Box;
  bounds: Box;
}

/** Orașul din fața camerei și bucata aleasă din el. */
interface OpenCity {
  city: number;
  lot: number | null;
}

const NOTICES: Partial<Record<LoadStatus, string>> = {
  outdated: 'The game has changed, so a new colony starts here. Your old save is kept as a backup.',
  recovered: 'Your save could not be read. A copy is kept and a new game has started.',
};

interface Toast {
  key: number;
  title: string;
  text: string;
}

const TOAST_MS = 5200;
/** Cât se vede cerul liber când se termină un inel sau o parte a copacului, înainte să vină mesajul peste el. */
const SKY_SHOW_MS = 2000;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Ce urmărește povestea între două actualizări: fabricile deblocate, sectorul, Antena, portalul, Genesis Engine, copacul, orașul. */
interface Seen {
  unlocked: Set<Owner>;
  sector: number;
  antenna: boolean;
  portal: boolean;
  segments: number;
  shoots: number;
  lots: readonly number[];
  /** Se poate debloca ceva în orașul de acum. */
  cityReady: boolean;
}

/** Următorul meteorit de cules: cel mai aproape de nucleu dintre cei rămași. */
function nextMeteorite(state: GameState): TargetId | null {
  const count = meteoriteSpots(state.sector, meteoriteCount(state)).length;
  for (let i = 0; i < count; i++) if (!state.harvested.includes(i)) return meteoriteId(i);
  return null;
}

/** Un buton rotund de pe hartă (orașul, rotire, camera înapoi la pornire). */
function MapButton({ label, onPress, children }: { label: string; onPress: () => void; children: ReactNode }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={({ pressed }) => [styles.mapButton, pressed && styles.mapButtonPressed]}>
      {children}
    </Pressable>
  );
}

/** Ecranul de încărcare, cât se citesc salvarea și preferințele. */
function Loading() {
  return (
    <View style={[styles.app, styles.loading]}>
      <Txt style={styles.loadingText}>Loading…</Txt>
    </View>
  );
}

export function App() {
  const tools = useLocalTools();
  const game = useGame(tools.storage);
  const insets = useSafeAreaInsets();
  const screen = useWindowDimensions();
  const [panel, setPanel] = useState<Panel | null>(null);
  const [card, setCard] = useState<OpenCard | null>(null);
  const [city, setCity] = useState<OpenCity | null>(null);
  const [hint, setHint] = useState(true);
  const [noticeClosed, setNoticeClosed] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);
  const [warp, setWarp] = useState<'in' | 'out' | null>(null);
  // Modul camerei vine din preferințele jucătorului; harta apare după ce se citesc.
  const [view, setView] = useState<ViewSettings | null>(null);
  useEffect(() => {
    let cancelled = false;
    void loadPrefs(deviceStorage).then((prefs) => {
      if (!cancelled) setView(prefs.view);
    });
    return () => {
      cancelled = true;
    };
  }, []);
  const changeView = useCallback((next: ViewSettings) => {
    setView(next);
    void savePrefs(deviceStorage, { view: next });
  }, []);
  const stageSize = useRef({ width: 1, height: 1 });
  const mapRef = useRef<MapControl>(null);
  const seen = useRef<Seen | null>(null);

  const hideHint = useCallback(() => setHint(false), []);
  /** Orașul e deschis acum (citit și de funcțiile care nu se refac la fiecare schimbare). */
  const inCity = useRef(false);
  /** Închide panoul orașului; `fly` = camera se întoarce la privirea de la pornire. */
  const leaveCity = useCallback((fly: boolean) => {
    if (!inCity.current) return;
    inCity.current = false;
    setCity(null);
    mapRef.current?.showCity(null);
    if (fly) mapRef.current?.resetCamera();
  }, []);
  const closeAll = useCallback(() => {
    setPanel(null);
    setCard(null);
    leaveCity(true);
  }, [leaveCity]);
  const closeCard = useCallback(() => setCard(null), []);
  const openPanel = useCallback(
    (next: Panel) => {
      setCard(null);
      leaveCity(true);
      setPanel(next);
      setHint(false);
    },
    [leaveCity],
  );
  const showToast = useCallback((title: string, text: string) => setToast({ key: Date.now(), title, text }), []);

  /** Deschide cardul unei ținte, fixat unde e ea acum pe hartă. */
  const openCard = useCallback((target: TargetId, rect: Box) => {
    const { width, height } = stageSize.current;
    leaveCity(false);
    setPanel(null);
    setHint(false);
    setCard({ target, anchor: rect, bounds: { left: 0, top: 0, width, height } });
  }, [leaveCity]);

  /**
   * Trecerea prin portal: progresul se salvează întâi, apoi ecranul intră în lumina portalului,
   * colonia trece în sectorul următor și lumina se stinge peste sectorul nou.
   */
  const act = game?.act;
  const save = game?.save;
  const latest = game?.getState;

  /** Camera zboară în fața orașului și panoul lui se deschide, cu următoarea bucată aleasă (sau cu cea atinsă). */
  const openCity = useCallback(
    (which?: number, lot?: number) => {
      const now = latest?.();
      if (!now) return;
      const next = which ?? now.sector;
      setPanel(null);
      setCard(null);
      setHint(false);
      setCity({ city: next, lot: lot ?? nextLot(now, next) });
      mapRef.current?.showCity(next === now.sector ? null : next);
      if (!inCity.current) mapRef.current?.focusCity();
      inCity.current = true;
    },
    [latest],
  );
  /** Deblochează o bucată și o alege pe următoarea, ca jucătorul să poată apăsa mai departe. */
  const unlockLot = useCallback(
    (id: number) => {
      if (!act || !latest) return;
      const before = latest().lots;
      act((current) => lightLot(current, id));
      const now = latest();
      if (now.lots !== before) setCity({ city: cityOf(id), lot: nextLot(now, cityOf(id), id) });
    },
    [act, latest],
  );
  const warping = useRef(false);
  const travelThroughPortal = useCallback(async () => {
    if (!act || !save || warping.current) return;
    warping.current = true;
    leaveCity(false);
    setCard(null);
    setPanel(null);
    await save();
    setWarp('in');
    await Promise.all([mapRef.current?.enterPortal(), wait(WARP_MS)]);
    act(travel);
    // Sectorul nou începe cu privirea de la pornire, peste toată colonia.
    mapRef.current?.resetCamera();
    setWarp('out');
    await wait(WARP_MS);
    setWarp(null);
    warping.current = false;
  }, [act, save, leaveCity]);

  /** O atingere pe hartă: portalul duce mai departe; orașul își deschide panoul; o unitate sau un meteorit își deschide cardul (a doua atingere îl închide). */
  const selectTarget = useCallback(
    (target: TargetId, rect: Box) => {
      if (target === PORTAL_ID) {
        void travelThroughPortal();
        return;
      }
      const lot = lotOfTarget(target);
      if (target === CITY_ID || lot !== null) {
        // De departe, atingerea doar aduce orașul în față; abia de aproape se alege bucata de sub deget.
        if (lot !== null && inCity.current) openCity(cityOf(lot), lot);
        else openCity();
        return;
      }
      if (card?.target === target) setCard(null);
      else openCard(target, rect);
    },
    [card, openCard, openCity, travelThroughPortal],
  );

  /** Din recomandări, din Info sau din HUD: camera aduce ținta în față, apoi se deschide cardul ei. */
  const focusAndOpen = useCallback(
    async (target: TargetId) => {
      setPanel(null);
      setCard(null);
      leaveCity(false);
      setHint(false);
      const rect = await mapRef.current?.focus(target);
      if (rect && target !== PORTAL_ID) openCard(target, rect);
    },
    [openCard, leaveCity],
  );

  const state = game?.state;

  // În dezvoltare, jocul se poate pregăti din consolă pentru verificări (de exemplu un sector aproape terminat).
  useEffect(() => {
    if (__DEV__ && game) (globalThis as unknown as { colonyGame?: Pick<typeof game, 'act' | 'getState'> }).colonyGame = { act: game.act, getState: game.getState };
  }, [game?.act, game?.getState]);

  /** Butonul sectorului din HUD duce la pasul următor: Antena, un meteorit, inelul, copacul sau portalul. */
  const showObjective = useCallback(() => {
    if (!state) return;
    const stage = sectorStage(state);
    if (stage === 'build' && isAntennaAvailable(state)) void focusAndOpen(ANTENNA);
    else if (stage === 'meteorites') {
      const next = nextMeteorite(state);
      if (next) void focusAndOpen(next);
    } else if (stage === 'ring') openPanel('genesis');
    else if (stage === 'tree') openPanel('tree');
    else if (stage === 'portal') void focusAndOpen(PORTAL_ID);
    else openPanel('sectors');
  }, [state, focusAndOpen, openPanel]);

  // Mesajul unui inel terminat (sau al unei părți din copac) vine abia după ce se vede pe cer.
  const skyTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(skyTimer.current), []);

  // Povestea urcă odată cu cifrele: o fabrică nouă își spune povestea, Antena anunță meteoriții,
  // portalul se arată când se deschide, iar un sector nou își anunță bonusul.
  useEffect(() => {
    if (!state) return;
    const unlocked = new Set(FACTORIES.filter((f) => state.levels[f.id] > 0).map((f) => f.id));
    const portal = isPortalOpen(state);
    const before = seen.current;
    seen.current = { unlocked, sector: state.sector, antenna: state.antenna, portal, segments: state.segments, shoots: state.shoots, lots: state.lots, cityReady: isCityReady(state) };
    if (!before) return;
    // Orașul: prima bucată care se poate plăti îl face cunoscut, iar ultima îl termină.
    if (state.lots.length === 0 && isCityReady(state) && !before.cityReady && state.sector === before.sector) {
      showToast(`${CITIES[state.sector].name} is dark`, 'A whole city stands on the hill behind your colony. Tap it to unlock it piece by piece with Stellar Energy.');
    }
    const lately = state.lots.length > before.lots.length ? cityOf(state.lots[state.lots.length - 1]) : null;
    if (lately !== null && isCityDone(state, lately)) {
      const { name, landmark } = CITIES[lately];
      showToast(`${name} is alive`, `${landmark.lore} Your cities now make all output ×${cityBonus(state).output.toFixed(2)}.`);
    }
    const fresh = [...unlocked].find((id) => !before.unlocked.has(id));
    if (fresh) showToast(nameOf(fresh, state.sector), loreOf(fresh, state.sector));
    if (state.antenna && !before.antenna && state.sector === before.sector) {
      showToast(`${nameOf(ANTENNA, state.sector)} online`, `${meteoriteCount(state)} meteorites fell around the colony, and ${LEVELS[state.sector].name} is open on the Star Map. ${finishText(state)}`);
    }
    // Un inel terminat sau o parte a copacului se vede pe cer: panoul se închide și camera revine la privirea de la pornire.
    const ringDone = state.segments > before.segments && state.sector === before.sector && isRingDone(state);
    const partDone = state.shoots > before.shoots && state.sector === before.sector && isPartDone(state);
    const opened = portal && !before.portal;
    if (ringDone || partDone) {
      setPanel(null);
      mapRef.current?.resetCamera();
      const boost = ringDone ? `All output is now ×${formatRate(genesisBoost(state))}.` : `The World Tree now makes all output ×${formatRate(shootBoost(state))}.`;
      const name = ringDone ? RING_NAMES[ringsAt(state.sector) - 1] : TREE_PARTS[partsAt(state.sector) - 1];
      clearTimeout(skyTimer.current);
      skyTimer.current = setTimeout(() => {
        if (ringDone && isGenesisDone(state)) showToast('A new star is burning', `The Genesis Engine is complete, and the colony has lit a star of its own. ${boost}`);
        else if (partDone && isTreeDone(state)) showToast('The World Tree is in bloom', `From its roots to its crown, every world now holds on to one tree, and your colony planted it. ${boost}`);
        else showToast(ringDone ? `${name} complete` : `${name} grown`, opened ? `${boost} The portal to ${LEVELS[state.sector + 1].name} is open.` : boost);
        if (opened) void mapRef.current?.focus(PORTAL_ID);
      }, SKY_SHOW_MS);
    } else if (opened) {
      showToast('Portal open', `Tap the portal to travel to ${LEVELS[state.sector + 1].name}.`);
      void mapRef.current?.focus(PORTAL_ID);
    }
    if (state.sector > before.sector && isGenesisOpen(state)) {
      const ring = RING_NAMES[ringsAt(state.sector) - 1];
      showToast(
        `Sector ${state.sector + 1} · ${LEVELS[state.sector].name}`,
        isGenesisOpen({ sector: before.sector })
          ? `${LEVELS[state.sector - 1].name} now sends Starlight too. Forge the ${ring} next. Every building makes ×${formatMultiplier(2 ** state.sector)}.`
          : `This is where stars are born. Your ${outpostCount(state)} finished worlds send Starlight: open Genesis and forge the ${ring}.`,
      );
    } else if (state.sector > before.sector && isTreeOpen(state)) {
      const part = TREE_PARTS[partsAt(state.sector) - 1];
      showToast(
        `Sector ${state.sector + 1} · ${LEVELS[state.sector].name}`,
        isTreeOpen({ sector: before.sector })
          ? `Grow the ${part} of the World Tree next. Every building makes ×${formatMultiplier(2 ** state.sector)}.`
          : `Your star woke the living worlds. Here nothing is built, it is grown: your agents gather Sap. Open Tree and grow the ${part}.`,
      );
    } else if (state.sector > before.sector) {
      showToast(`Sector ${state.sector + 1} · ${LEVELS[state.sector].name}`, `The factories were rebuilt for this world, at the same levels. Every building now makes ×${formatMultiplier(2 ** state.sector)}.`);
    }
  }, [state, showToast]);

  // Un meteorit cules dispare de pe hartă, deci și cardul lui.
  const cardIndex = card ? meteoriteIndex(card.target) : null;
  const harvestedCard = cardIndex !== null && state?.harvested.includes(cardIndex);
  useEffect(() => {
    if (harvestedCard) setCard(null);
  }, [harvestedCard]);

  // Punctul roșu al unei unități noi dispare după prima ei deschidere: când i se închide cardul.
  const shownCard = useRef<TargetId | null>(null);
  useEffect(() => {
    const previous = shownCard.current;
    shownCard.current = card?.target ?? null;
    if (previous && previous !== card?.target && isUnit(previous) && latest?.().unseen.includes(previous)) {
      act?.((current) => markSeen(current, previous));
    }
  }, [card?.target, act, latest]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), TOAST_MS);
    return () => clearTimeout(timer);
  }, [toast]);

  // Cardul se închide când se schimbă mărimea ecranului, fiindcă ținta nu mai e unde era.
  useEffect(() => setCard(null), [screen.width, screen.height]);

  // Înapoi, pe Android: închide întâi ce e deschis peste hartă; altfel iese din joc.
  const away = game?.away ?? null;
  const dismissAway = game?.dismissAway;
  useEffect(
    () =>
      watchBack(() => {
        if (away) dismissAway?.();
        else if (panel || card || city) closeAll();
        else return false;
        return true;
      }),
    [away, dismissAway, panel, card, city, closeAll],
  );

  if (!game || !state || !view) return <Loading />;
  const localGame = { state, act: game.act, save: game.save, closeAll, showToast };
  const localMap = tools.map?.(localGame);

  const notSaving = game.status === 'readonly' || game.saveFailed;
  const notice = noticeClosed ? undefined : NOTICES[game.status];
  const affordablePerks = countAffordablePerks(state);
  const hirableAgents = countHirableAgents(state);
  const outpostUpgrades = countOutpostUpgrades(state);
  const forgeReady = canForge(state);
  const trainings = countTrainings(state);
  const growReady = canGrow(state);
  const bloomOpen = isBloomOpen(state);
  const discoveries = countDiscoveries(state);
  const readyCities = countReadyCities(state);
  /** Floarea de aur de pe hartă: jucătorul o culege și vede ce a adus. */
  const pickGoldenBloom = () => {
    const now = game.getState();
    if (!isBloomOpen(now)) return;
    const seconds = bloomSeconds(now, true);
    game.act((current) => pickBloom(current, income(current)));
    showToast('Golden Bloom', `+${formatAmount(income(now).times(seconds))} Stellar Energy and +${formatAmount(sapRate(now) * seconds)} Sap.`);
  };
  const cardProps = card && { state, anchor: card.anchor, bounds: card.bounds, onAct: game.act, onClose: closeCard };
  const openIndex = card ? meteoriteIndex(card.target) : null;

  return (
    <View style={styles.app}>
      {/* O atingere în afara cardului (în HUD sau în bara de jos) îl închide; harta își tratează singură atingerile. */}
      <View onTouchStart={closeCard}>
        <Hud
          state={state}
          onInfo={() => openPanel('info')}
          onMissions={() => openPanel('missions')}
          onSettings={() => openPanel('settings')}
          onSectors={() => openPanel('sectors')}
          onObjective={showObjective}
          onRecommendation={focusAndOpen}
        />
      </View>

      <View
        style={styles.stage}
        onLayout={(e: LayoutChangeEvent) => {
          stageSize.current = { width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height };
        }}
      >
        <ColonyView
          state={state}
          selected={city ? (city.lot === null ? CITY_ID : lotTarget(city.lot)) : (card?.target ?? null)}
          cityOpen={city !== null}
          view={view}
          onSelect={selectTarget}
          onTapEmpty={city ? hideHint : closeAll}
          onPan={hideHint}
          onTasks={game.onTasks}
          getState={game.getState}
          controlRef={mapRef}
        />

        {notSaving && (
          <View style={[styles.banner, styles.bannerWarn]} accessibilityRole="alert">
            <Txt style={styles.bannerText}>Progress is not being saved right now.</Txt>
          </View>
        )}
        {!notSaving && notice && (
          <View style={styles.banner} accessibilityLiveRegion="polite">
            <Txt style={styles.bannerText}>{notice}</Txt>
            <Pressable onPress={() => setNoticeClosed(true)} accessibilityRole="button" accessibilityLabel="Dismiss" style={styles.bannerClose}>
              <CloseIcon size={16} color={C.text} />
            </Pressable>
          </View>
        )}

        {toast && (
          <Appear key={toast.key} rise={6} style={styles.toast}>
            <View pointerEvents="none" accessibilityLiveRegion="polite">
              <Txt style={styles.toastTitle}>{toast.title}</Txt>
              <Txt style={styles.toastText}>{toast.text}</Txt>
            </View>
          </Appear>
        )}

        {/* Orașul, rotirea asteroidului, cu pași de 45°, și readucerea camerei la privirea de la pornire. */}
        {!city && <View style={styles.mapControls}>
          <MapButton label={readyCities > 0 ? `City, something can be unlocked in ${readyCities} ${readyCities === 1 ? 'city' : 'cities'}` : 'City'} onPress={() => openCity()}>
            <CityIcon size={21} color={C.amber2} />
            {readyCities > 0 && <View style={styles.mapDot} />}
          </MapButton>
          <MapButton label="Rotate left" onPress={() => mapRef.current?.rotate(45)}>
            <RotateLeftIcon size={20} color={C.text} />
          </MapButton>
          <MapButton label="Rotate right" onPress={() => mapRef.current?.rotate(-45)}>
            <RotateRightIcon size={20} color={C.text} />
          </MapButton>
          <MapButton label="Reset camera" onPress={() => mapRef.current?.resetCamera()}>
            <CompassIcon size={20} color={C.text} />
          </MapButton>
        </View>}

        {city && <CityBar state={state} city={city.city} lot={city.lot} onPick={(lot) => setCity({ city: city.city, lot })} onUnlock={unlockLot} onCity={(next) => openCity(next)} onClose={closeAll} />}

        {/* Floarea de aur: apare din când în când pe planetele vii și așteaptă o atingere. */}
        {bloomOpen && !city && (
          <Appear rise={10} style={styles.bloomSpot}>
            <Pressable onPress={pickGoldenBloom} accessibilityRole="button" accessibilityLabel="Pick the Golden Bloom" hitSlop={6} style={({ pressed }) => [styles.bloom, pressed && styles.bloomPressed]}>
              <BloomIcon size={46} />
              <Glow inset={0} radius={34} color={C.amber2} haze="rgba(255, 210, 122, 0.55)" />
            </Pressable>
          </Appear>
        )}

        {!city && localMap}

        {hint && !localMap && !city && (
          <View style={styles.hint} pointerEvents="none">
            <Txt style={styles.hintText}>{view.mode === 'free' ? 'Two fingers: rotate · tilt · zoom' : 'Drag to move · twist or pinch to rotate and zoom'}</Txt>
          </View>
        )}

        <View style={styles.cardLayer} pointerEvents="box-none">
          {card && cardProps && card.target === ANTENNA && <AntennaCard key={card.target} {...cardProps} onMap={() => openPanel('map')} />}
          {card && cardProps && isUnit(card.target) && card.target !== ANTENNA && <FactoryCard key={card.target} owner={card.target} {...cardProps} />}
          {card && cardProps && openIndex !== null && <MeteoriteCard key={card.target} index={openIndex} {...cardProps} />}
        </View>
      </View>

      <View style={[styles.dock, { paddingBottom: insets.bottom + 8 }]} onTouchStart={closeCard} accessibilityLabel="Game menu">
        <Pressable onPress={() => openPanel('sectors')} accessibilityRole="button" style={({ pressed }) => [styles.dockButton, pressed && styles.dockPressed]}>
          <SectorsIcon size={22} color={C.textDim} />
          <Txt style={styles.dockText}>Sectors</Txt>
        </Pressable>
        <Pressable
          onPress={() => openPanel('agents')}
          accessibilityRole="button"
          accessibilityLabel={hirableAgents > 0 ? `Agents, ${hirableAgents} can be hired` : 'Agents'}
          style={({ pressed }) => [styles.dockButton, pressed && styles.dockPressed]}
        >
          <AgentsIcon size={22} color={C.textDim} />
          <Txt style={styles.dockText}>Agents</Txt>
          {hirableAgents > 0 && (
            <View style={styles.count}>
              <Txt style={styles.countText}>{hirableAgents}</Txt>
            </View>
          )}
        </Pressable>
        {isMapOpen(state) && (
          <Pressable
            onPress={() => openPanel('map')}
            accessibilityRole="button"
            accessibilityLabel={discoveries > 0 ? `Star Map, places can be discovered around ${discoveries} worlds` : 'Star Map'}
            style={({ pressed }) => [styles.dockButton, pressed && styles.dockPressed]}
          >
            <RadarIcon size={22} color={C.scan} />
            <Txt style={styles.dockText}>Map</Txt>
            {discoveries > 0 && (
              <View style={styles.count}>
                <Txt style={styles.countText}>{discoveries}</Txt>
              </View>
            )}
          </Pressable>
        )}
        {isGenesisOpen(state) && (
          <Pressable
            onPress={() => openPanel('genesis')}
            accessibilityRole="button"
            accessibilityLabel={forgeReady ? 'Genesis, a segment is ready to forge' : outpostUpgrades > 0 ? `Genesis, ${outpostUpgrades} outposts can be upgraded` : 'Genesis'}
            style={({ pressed }) => [styles.dockButton, pressed && styles.dockPressed]}
          >
            <GenesisIcon size={23} color={C.starlight} />
            <Txt style={styles.dockText}>Genesis</Txt>
            {outpostUpgrades > 0 && (
              <View style={styles.count}>
                <Txt style={styles.countText}>{outpostUpgrades}</Txt>
              </View>
            )}
            {forgeReady && <Glow inset={0} radius={12} color={C.starlight} haze="rgba(143, 233, 255, 0.45)" />}
          </Pressable>
        )}
        {isTreeOpen(state) && (
          <Pressable
            onPress={() => openPanel('tree')}
            accessibilityRole="button"
            accessibilityLabel={growReady ? 'Tree, a shoot is ready to grow' : trainings > 0 ? `Tree, ${trainings} agents can be trained` : 'Tree'}
            style={({ pressed }) => [styles.dockButton, pressed && styles.dockPressed]}
          >
            <TreeIcon size={23} color={C.sap} />
            <Txt style={styles.dockText}>Tree</Txt>
            {trainings > 0 && (
              <View style={styles.count}>
                <Txt style={styles.countText}>{trainings}</Txt>
              </View>
            )}
            {growReady && <Glow inset={0} radius={12} color={C.sap} haze="rgba(190, 242, 100, 0.45)" />}
          </Pressable>
        )}
        <Pressable
          onPress={() => openPanel('perks')}
          accessibilityRole="button"
          accessibilityLabel={affordablePerks > 0 ? `Perks, ${affordablePerks} affordable` : 'Perks'}
          style={({ pressed }) => [styles.dockButton, styles.dockPerks, pressed && styles.dockPerksPressed]}
        >
          <PerksIcon size={22} color="#ffffff" />
          <Txt style={styles.dockText}>Perks</Txt>
          {affordablePerks > 0 && (
            <View style={styles.count}>
              <Txt style={styles.countText}>{affordablePerks}</Txt>
            </View>
          )}
        </Pressable>
      </View>

      {panel === 'agents' && <AgentsPanel state={state} onAct={game.act} onClose={closeAll} />}
      {panel === 'genesis' && isGenesisOpen(state) && <GenesisPanel state={state} onAct={game.act} onClose={closeAll} />}
      {panel === 'tree' && isTreeOpen(state) && <TreePanel state={state} onAct={game.act} onClose={closeAll} />}
      {panel === 'map' && isMapOpen(state) && <StarMap state={state} onAct={game.act} onClose={closeAll} />}
      {panel === 'perks' && <PerksPanel state={state} onAct={game.act} onClose={closeAll} />}
      {panel === 'info' && <InfoPanel state={state} onPick={focusAndOpen} onClose={closeAll} />}
      {panel === 'missions' && (
        <MissionsPanel state={state} onUnit={focusAndOpen} onMeteorite={showObjective} onPerks={() => openPanel('perks')} onGenesis={() => openPanel('genesis')} onTree={() => openPanel('tree')} onMap={() => openPanel('map')} onCity={(which) => openCity(which)} onClose={closeAll} />
      )}
      {panel === 'settings' && <SettingsPanel view={view} onView={changeView} onResetCamera={() => mapRef.current?.resetCamera()} onClose={closeAll}>{tools.settings?.(localGame)}</SettingsPanel>}
      {panel === 'sectors' && <SectorMap state={state} onShowPortal={() => void focusAndOpen(PORTAL_ID)} onClose={closeAll} />}

      {warp && <Warp phase={warp} />}

      {game.away && <WelcomeDialog report={game.away} onClose={game.dismissAway} />}
    </View>
  );
}

/** În browser: o apăsare lungă nu selectează nimic și nu deschide meniul telefonului peste joc. */
const NO_SELECTION = (Platform.OS === 'web' ? { userSelect: 'none', WebkitTouchCallout: 'none' } : {}) as ViewStyle;

const styles = StyleSheet.create({
  app: { ...NO_SELECTION, flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center', overflow: 'hidden', backgroundColor: C.space },
  loading: { alignItems: 'center', justifyContent: 'center' },
  loadingText: { ...display(16, 600), color: C.textDim },
  stage: { flex: 1, minHeight: 0, overflow: 'hidden', backgroundColor: C.space },
  banner: {
    position: 'absolute',
    top: 10,
    left: 10,
    right: 10,
    zIndex: 3,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: C.steel2,
    borderRadius: 12,
    backgroundColor: C.hull2,
  },
  bannerWarn: { borderColor: C.danger, backgroundColor: '#3a1620' },
  bannerText: { flex: 1, fontSize: 13.6, lineHeight: 18.4 },
  bannerClose: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: C.steel2, borderRadius: 16 },
  toast: {
    position: 'absolute',
    top: 10,
    left: 12,
    right: 12,
    zIndex: 4,
    gap: 3,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 181, 71, 0.45)',
    borderRadius: 12,
    backgroundColor: 'rgba(12, 18, 34, 0.96)',
    boxShadow: '0 10px 24px rgba(0, 0, 0, 0.45)',
  },
  toastTitle: { ...display(16, 700), color: C.amber2 },
  toastText: { fontSize: 13.6, lineHeight: 18.4, color: C.textDim },
  mapControls: { position: 'absolute', right: 10, bottom: 12, zIndex: 2, gap: 6 },
  mapButton: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: C.steel2,
    borderRadius: 21,
    backgroundColor: 'rgba(12, 18, 34, 0.88)',
  },
  mapButtonPressed: { backgroundColor: C.hull3 },
  mapDot: { position: 'absolute', top: -2, right: -2, width: 13, height: 13, borderWidth: 2, borderColor: C.space, borderRadius: 7, backgroundColor: C.amber },
  // Deasupra butoanelor camerei, la îndemâna degetului mare.
  bloomSpot: { position: 'absolute', right: 10, bottom: 216, zIndex: 3 },
  bloom: { width: 68, height: 68, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: C.amber, borderRadius: 34, backgroundColor: 'rgba(38, 27, 8, 0.9)' },
  bloomPressed: { backgroundColor: 'rgba(90, 64, 16, 0.95)' },
  // Indiciul stă în stânga, lângă butoanele hărții, și se rupe pe rânduri dacă nu încape.
  hint: {
    position: 'absolute',
    left: 12,
    right: 64,
    bottom: 14,
    zIndex: 2,
    alignItems: 'flex-start',
  },
  hintText: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: C.steel,
    borderRadius: 16,
    backgroundColor: 'rgba(12, 18, 34, 0.92)',
    fontSize: 13.6,
    lineHeight: 17.7,
    color: C.textDim,
  },
  cardLayer: { ...StyleSheet.absoluteFill, zIndex: 5 },
  dock: {
    zIndex: 3,
    flexDirection: 'row',
    gap: 8,
    paddingTop: 8,
    paddingHorizontal: 12,
    borderTopWidth: 1,
    borderTopColor: C.steel,
    backgroundColor: C.hull,
  },
  dockButton: {
    flex: 1,
    minHeight: 54,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    borderWidth: 1,
    borderColor: C.steel2,
    borderRadius: 12,
    backgroundColor: C.hull2,
  },
  dockPressed: { backgroundColor: C.hull3 },
  dockPerks: { borderColor: C.ion2, backgroundColor: C.ion },
  dockPerksPressed: { backgroundColor: C.ion3 },
  dockText: { ...display(13.1, 600) },
  count: {
    position: 'absolute',
    top: -7,
    right: -5,
    minWidth: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
    borderRadius: 11,
    backgroundColor: C.amber,
  },
  countText: { fontSize: 12, fontWeight: '700', color: '#1a1206' },
});
