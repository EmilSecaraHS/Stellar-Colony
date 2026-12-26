import { useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { CORE, LOTS_PER_CITY, PLACES_PER_ZONE, SEGMENTS_PER_RING, SHOOTS_PER_PART } from '../data/balance';
import { CITIES } from '../data/cities';
import { CHAPTERS, LEVELS, RING_NAMES, TREE_PARTS, type Chapter, type ChapterUpgrade, type Mission } from '../data/config';
import { ANTENNA, antennaCost, income, levelCost, perkOffer, type GameState, type UnitId } from '../game/engine';
import { litIn } from '../game/city';
import { ringsAt, ringSegments } from '../game/genesis';
import {
  chapterCount,
  chapterMeteorites,
  chapterOf,
  chapterSector,
  chapterState,
  missionProgress,
  perkTargetOf,
  topTraining,
  upgradeProgress,
  upgradeValue,
  type Progress,
} from '../game/missions';
import { foundIn } from '../game/starMap';
import { partsAt, partShoots } from '../game/worldTree';
import { Bar, Thumb } from './decor';
import { artOf, METEORITE_ART, type Art } from './art';
import { nameOf } from './factories';
import { formatAmount, formatRate } from './format';
import { CheckIcon, CityIcon, EnergyIcon, GenesisIcon, LockIcon, MissionsIcon, RadarIcon, SapIcon, StarlightIcon, TreeIcon } from './icons';
import { SectionHead, Sheet } from './panels';
import { C, display } from './theme';
import { Txt } from './Txt';

interface MissionsPanelProps {
  state: GameState;
  /** Duce camera la o unitate și îi deschide cardul. */
  onUnit: (unit: UnitId) => void;
  /** Duce camera la următorul meteorit. */
  onMeteorite: () => void;
  /** Deschide panoul Perks. */
  onPerks: () => void;
  /** Deschide panoul Genesis Engine. */
  onGenesis: () => void;
  /** Deschide panoul Copacului-lume. */
  onTree: () => void;
  /** Deschide Star Map. */
  onMap: () => void;
  /** Duce camera la orașul unui sector. */
  onCity: (city: number) => void;
  onClose: () => void;
}

const STATUS_LABEL = { locked: 'Locked', active: 'In progress', done: 'Done' } as const;

/** Iconița unui rând: ilustrația unei unități sau un semn (energia, Genesis Engine, Starlight, copacul, seva, Star Map, orașul). */
type RowIcon = { art: Art } | keyof typeof SIGNS;
const SIGNS = {
  energy: <EnergyIcon size={20} color={C.amber} />,
  genesis: <GenesisIcon size={22} color={C.starlight} />,
  starlight: <StarlightIcon size={20} color={C.starlight} />,
  tree: <TreeIcon size={22} color={C.sap} />,
  sap: <SapIcon size={20} color={C.sap} />,
  map: <RadarIcon size={22} color={C.scan} />,
  city: <CityIcon size={22} color={C.amber2} />,
};

interface RowProps {
  icon: RowIcon;
  title: string;
  progress: Progress;
  /** Valoarea de acum față de țintă, doar pentru ce e în curs. */
  value?: string;
  onPress?: () => void;
}

function Row({ icon, title, progress, value, onPress }: RowProps) {
  const { status, fill } = progress;
  const locked = status === 'locked';
  const statusColors = { locked: [C.hull3, C.textDim], active: ['rgba(255, 181, 71, 0.14)', C.amber2], done: ['rgba(126, 226, 184, 0.14)', C.done] }[status];
  const body: ReactNode = (
    <>
      {typeof icon === 'string' ? (
        <View style={styles.energyIcon}>
          <Thumb art={EmptyArt} size={34} radius={8} />
          <View style={[StyleSheet.absoluteFill, styles.center]}>
            {SIGNS[icon]}
          </View>
        </View>
      ) : (
        <Thumb art={icon.art} size={34} radius={8} dimmed={locked} />
      )}
      <View style={styles.main}>
        <Txt style={styles.title}>{title}</Txt>
        <View style={styles.track}>
          <Bar fill={fill} height={6} radius={3} track={C.hull3} color={status === 'done' ? C.doneBar : C.amber} style={styles.bar} />
          {status === 'active' && value && <Txt style={styles.amount}>{value}</Txt>}
        </View>
      </View>
      <View style={[styles.status, { backgroundColor: statusColors[0] }]}>
        {status === 'done' && <CheckIcon size={13} color={statusColors[1]} />}
        {status === 'locked' && <LockIcon size={13} color={statusColors[1]} />}
        <Txt style={[styles.statusText, { color: statusColors[1] }]}>{STATUS_LABEL[status]}</Txt>
      </View>
    </>
  );
  const rowStyle = [styles.row, locked && styles.rowLocked];
  return onPress ? (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [...rowStyle, pressed && styles.rowPressed]}>
      {body}
    </Pressable>
  ) : (
    <View style={rowStyle}>{body}</View>
  );
}

/** Fără ilustrație: doar fundalul miniaturii, sub iconița de energie. */
const EmptyArt: Art = () => null;

const art = (unit: UnitId, sector: number): RowIcon => ({ art: artOf(unit, sector) });

function missionRow(state: GameState, mission: Mission, chapter: Chapter, props: MissionsPanelProps, key: number) {
  const progress = missionProgress(state, mission, chapter);
  // Un capitol trecut arată fabricile sectorului lui, nu pe cele de acum.
  const sector = chapterSector(chapter);
  switch (mission.kind) {
    case 'unlock':
      return (
        <Row
          key={key}
          icon={art(mission.unit, sector)}
          title={`Unlock ${nameOf(mission.unit, sector)}`}
          progress={progress}
          value={`${formatAmount(state.energy)} / ${formatAmount(levelCost(mission.unit, 0))}`}
          onPress={() => props.onUnit(mission.unit)}
        />
      );
    case 'level':
      return (
        <Row
          key={key}
          icon={art(mission.unit, sector)}
          title={`${nameOf(mission.unit, sector)} to level ${mission.level}`}
          progress={progress}
          value={`Lv ${state.levels[mission.unit]}/${mission.level}`}
          onPress={() => props.onUnit(mission.unit)}
        />
      );
    case 'earn':
      return (
        <Row
          key={key}
          icon="energy"
          title={`Earn ${formatAmount(mission.amount)} Stellar Energy`}
          progress={progress}
          value={`${formatAmount(state.totalEarned)} / ${formatAmount(mission.amount)}`}
        />
      );
    case 'income':
      return <Row key={key} icon="energy" title={`Reach ${formatAmount(mission.amount)}/s`} progress={progress} value={`${formatRate(income(state))}/s`} />;
    case 'antenna':
      return (
        <Row
          key={key}
          icon={art(ANTENNA, sector)}
          title={`Build the ${nameOf(ANTENNA, sector)}`}
          progress={progress}
          value={`${formatAmount(state.energy)} / ${formatAmount(antennaCost(state))}`}
          onPress={progress.status === 'active' ? () => props.onUnit(ANTENNA) : undefined}
        />
      );
    case 'chart':
      return (
        <Row
          key={key}
          icon="map"
          title={`Chart the space around ${LEVELS[sector].name}`}
          progress={progress}
          value={`${foundIn(state, sector)}/${PLACES_PER_ZONE}`}
          onPress={progress.status === 'active' ? props.onMap : undefined}
        />
      );
    case 'city':
      return (
        <Row
          key={key}
          icon="city"
          title={`Unlock all of ${CITIES[sector].name}`}
          progress={progress}
          value={`${litIn(state, sector)}/${LOTS_PER_CITY}`}
          onPress={progress.status === 'active' ? () => props.onCity(sector) : undefined}
        />
      );
    case 'ring':
      return (
        <Row
          key={key}
          icon="genesis"
          title={`Finish the ${RING_NAMES[ringsAt(sector) - 1]}`}
          progress={progress}
          value={`${ringSegments(state)}/${SEGMENTS_PER_RING}`}
          onPress={progress.status === 'active' ? props.onGenesis : undefined}
        />
      );
    case 'outpost':
      return (
        <Row
          key={key}
          icon="starlight"
          title={`Upgrade an outpost to level ${mission.level}`}
          progress={progress}
          value={`Lv ${Math.max(1, ...state.outposts)}/${mission.level}`}
          onPress={progress.status === 'active' ? props.onGenesis : undefined}
        />
      );
    case 'part':
      return (
        <Row
          key={key}
          icon="tree"
          title={`Grow the ${TREE_PARTS[partsAt(sector) - 1]}`}
          progress={progress}
          value={`${partShoots(state)}/${SHOOTS_PER_PART}`}
          onPress={progress.status === 'active' ? props.onTree : undefined}
        />
      );
    case 'train':
      return (
        <Row
          key={key}
          icon="sap"
          title={`Train an agent to level ${mission.level}`}
          progress={progress}
          value={`Lv ${topTraining(state)}/${mission.level}`}
          onPress={progress.status === 'active' ? props.onTree : undefined}
        />
      );
    case 'meteorites':
      return (
        <Row
          key={key}
          icon={{ art: METEORITE_ART }}
          title={`Harvest ${chapterMeteorites(chapter)} meteorites`}
          progress={progress}
          value={`${state.harvested.length}/${chapterMeteorites(chapter)}`}
          onPress={progress.status === 'active' ? props.onMeteorite : undefined}
        />
      );
  }
}

function upgradeTitle(upgrade: ChapterUpgrade, sector: number) {
  const value = `×${upgradeValue(upgrade)}`;
  switch (upgrade.kind) {
    case 'multiplier':
      return `${nameOf(upgrade.owner, sector)} output ${value}`;
    case 'speed':
      return `${nameOf(upgrade.owner, sector)} speed ${value}`;
    case 'storage':
      return `${nameOf(CORE.id, sector)} storage ${value}`;
    case 'revenue':
      return `Network output ${value}`;
  }
}

function upgradeIcon(upgrade: ChapterUpgrade, sector: number): RowIcon {
  if (upgrade.kind === 'revenue') return 'energy';
  return art(upgrade.kind === 'storage' ? CORE.id : upgrade.owner, sector);
}

/**
 * Progresul misiunilor, pe capitole: implicit capitolul curent, ca jucătorul să nu fie copleșit.
 * Capitolele trecute se deschid din tab-uri; cele viitoare sunt blocate.
 */
export function MissionsPanel(props: MissionsPanelProps) {
  const { state, onPerks, onClose } = props;
  const current = chapterOf(state.sector);
  const [shown, setShown] = useState(current);
  const tabs = useRef<ComponentRef<typeof ScrollView>>(null);
  const chapter = CHAPTERS[shown];
  const { done, total } = chapterCount(state, shown);

  return (
    <Sheet
      icon={<MissionsIcon size={26} color={C.amber} />}
      title="Missions"
      subtitle={`Chapter ${shown + 1} · ${chapter.title} · ${done}/${total} done`}
      onClose={onClose}
    >
      <ScrollView ref={tabs} horizontal showsHorizontalScrollIndicator={false} style={styles.tabs} contentContainerStyle={styles.tabsContent} accessibilityRole="tablist">
        {CHAPTERS.map((item, i) => {
          const when = chapterState(state, i);
          const selected = i === shown;
          return (
            <Pressable
              key={item.title}
              accessibilityRole="tab"
              accessibilityState={{ selected, disabled: when === 'future' }}
              accessibilityLabel={`Chapter ${i + 1}, ${item.title}${when === 'future' ? ', locked' : when === 'past' ? ', finished' : ''}`}
              disabled={when === 'future'}
              onPress={() => setShown(i)}
              // Rândul se deschide la capitolul curent, cu cel dinainte la vedere.
              onLayout={i === current ? (e) => tabs.current?.scrollTo({ x: Math.max(e.nativeEvent.layout.x - 90, 0), animated: false }) : undefined}
              style={[styles.tab, selected && styles.tabOn, when === 'future' && styles.tabOff]}
            >
              {when === 'future' && <LockIcon size={13} color={C.textDim} />}
              {when === 'past' && <CheckIcon size={13} color={C.done} />}
              <Txt style={[styles.tabText, selected && styles.tabTextOn]}>Ch. {i + 1}</Txt>
            </Pressable>
          );
        })}
      </ScrollView>

      <SectionHead>Missions</SectionHead>
      <View style={styles.list}>{chapter.missions.map((mission, i) => missionRow(state, mission, chapter, props, i))}</View>

      {chapter.upgrades.length > 0 && (
        <>
          <SectionHead>Upgrades</SectionHead>
          <View style={styles.list}>
            {chapter.upgrades.map((upgrade, i) => {
              const offer = perkOffer(state, perkTargetOf(upgrade));
              return (
                <Row
                  key={i}
                  icon={upgradeIcon(upgrade, chapterSector(chapter))}
                  title={upgradeTitle(upgrade, chapterSector(chapter))}
                  progress={upgradeProgress(state, upgrade)}
                  value={offer ? `${formatAmount(state.energy)} / ${formatAmount(offer.cost)}` : undefined}
                  onPress={onPerks}
                />
              );
            })}
          </View>
        </>
      )}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  tabs: { marginTop: -2, marginBottom: 14, flexGrow: 0 },
  tabsContent: { gap: 6 },
  tab: {
    minHeight: 36,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: C.steel2,
    borderRadius: 18,
    backgroundColor: C.hull2,
  },
  tabOn: { borderColor: C.amber, backgroundColor: 'rgba(255, 181, 71, 0.12)' },
  tabOff: { opacity: 0.45 },
  tabText: { ...display(13.6, 700), color: C.textDim },
  tabTextOn: { color: C.amber2 },
  list: { gap: 6, marginBottom: 14 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingTop: 7,
    paddingRight: 10,
    paddingBottom: 8,
    paddingLeft: 7,
    borderWidth: 1,
    borderColor: C.steel,
    borderRadius: 12,
    backgroundColor: C.hull2,
  },
  rowPressed: { backgroundColor: C.hull3 },
  rowLocked: { opacity: 0.6 },
  energyIcon: { width: 34, height: 34 },
  center: { alignItems: 'center', justifyContent: 'center' },
  main: { flex: 1, minWidth: 0, gap: 5 },
  title: { fontSize: 13.8, fontWeight: '600', lineHeight: 17.2 },
  track: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  bar: { flex: 1 },
  amount: { ...display(11.5, 600), color: C.textDim },
  status: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 3, paddingHorizontal: 8, borderRadius: 999 },
  statusText: { fontSize: 11.5, fontWeight: '700' },
});
