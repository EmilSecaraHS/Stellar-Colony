import { useRef, type ComponentRef } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Line, Path } from 'react-native-svg';
import { SECTOR_BOOST } from '../data/balance';
import { LEVELS, RING_NAMES, SEASONS } from '../data/config';
import { isPortalOpen, sectorProgress, type GameState } from '../game/engine';
import { Bar } from './decor';
import { formatAmount } from './format';
import { Modal, Overlay, PrimaryButton } from './panels';
import { C, display } from './theme';
import { Txt } from './Txt';

/** Câte un astru pentru fiecare sector, desenat simplu, în culorile lui. */
export function SectorGlyph({ index, current }: { index: number; current: boolean }) {
  const glyphs = [
    // Asteroidul părăsit: rocă cu cratere.
    <G key="0">
      <Path d="M8 22c-2-7 3-14 10-15s15 3 15 11-5 14-13 14S9 29 8 22Z" fill="#6c6380" />
      <Circle cx="16" cy="18" r="3" fill="#4a4359" />
      <Circle cx="25" cy="25" r="2.2" fill="#4a4359" />
      <Circle cx="24" cy="14" r="1.6" fill="#4a4359" />
    </G>,
    // Centura de gheață: cristale pe un inel.
    <G key="1">
      <Ellipse cx="20" cy="21" rx="16" ry="6" fill="none" stroke="#7fe3ff" strokeWidth="2" />
      <Path d="M13 9l4 6-4 6-4-6Z" fill="#bdf3ff" />
      <Path d="M25 12l3 5-3 5-3-5Z" fill="#7fe3ff" />
      <Path d="M20 22l2.5 4-2.5 4-2.5-4Z" fill="#dff9ff" />
    </G>,
    // Luna de fier: o sferă de oțel cu un inel.
    <G key="2">
      <Circle cx="20" cy="20" r="11" fill="#8f9ab3" />
      <Path d="M11 17a11 11 0 0 1 18-6" stroke="#d6dcea" strokeWidth="2" fill="none" />
      <Ellipse cx="20" cy="22" rx="17" ry="4.5" fill="none" stroke="#c4cbdc" strokeWidth="1.6" />
    </G>,
    // Nebuloasa purpurie: un nor care se rotește.
    <G key="3">
      <Path d="M6 24c3-12 18-16 26-8-6-2-14 0-16 6 5-3 12-1 14 5-7 6-21 7-24-3Z" fill="#ff5a6e" opacity="0.9" />
      <Circle cx="21" cy="20" r="3" fill="#ffd0d6" />
    </G>,
    // Marginea galaxiei: o spirală aurie.
    <G key="4">
      <Path d="M20 20c0-3 4-4 6-1s0 9-6 9-10-6-8-12 10-9 16-6" fill="none" stroke="#ffc861" strokeWidth="2.4" strokeLinecap="round" />
      <Circle cx="20" cy="20" r="2.6" fill="#fff0c4" />
    </G>,
    // Creșa stelelor: o stea mică pe un norișor.
    <G key="5">
      <Path d="M20 5l3 6.5 7 .8-5.2 4.8 1.4 7-6.2-3.5-6.2 3.5 1.4-7L10 12.3l7-.8Z" fill="#ffe08a" />
      <Path d="M8 31a5 5 0 0 1 4-8 7 7 0 0 1 13-1 5.5 5.5 0 0 1 7 9Z" fill="#ffc4dc" />
    </G>,
    // Ruinele timpului: o clepsidră.
    <G key="6">
      <Path d="M11 6h18v3H11ZM11 31h18v3H11Z" fill="#c4812f" />
      <Path d="M13 9h14c0 6-4 8-5.5 11 1.5 3 5.5 5 5.5 11H13c0-6 4-8 5.5-11C17 17 13 15 13 9Z" fill="#1f6f68" />
      <Path d="M15.5 12h9c-1 3-3 4.5-4.5 7-1.5-2.5-3.5-4-4.5-7ZM15 31c.5-4 3-5.5 5-6 2 .5 4.5 2 5 6Z" fill="#f2d48a" />
    </G>,
    // Sălile cântecului: o notă și undele ei.
    <G key="7">
      <Path d="M16 28V10l13-3v17" fill="none" stroke="#dde3f8" strokeWidth="2.6" strokeLinejoin="round" />
      <Path d="M16 14.5 29 11.5" stroke="#dde3f8" strokeWidth="2.6" />
      <Ellipse cx="13" cy="28.5" rx="4" ry="3.2" fill="#7189ff" />
      <Ellipse cx="26" cy="24.5" rx="4" ry="3.2" fill="#7189ff" />
      <Path d="M5 16a9 9 0 0 1 4-7M34 30a9 9 0 0 0 2-7" fill="none" stroke="#5468ff" strokeWidth="1.8" strokeLinecap="round" />
    </G>,
    // Raiul prismelor: o prismă care desface lumina.
    <G key="8">
      <Path d="M3 23 16 19" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
      <Path d="M24 17 37 12" stroke="#ff5c6c" strokeWidth="2.2" strokeLinecap="round" />
      <Path d="M25 20 37 18" stroke="#ffdf52" strokeWidth="2.2" strokeLinecap="round" />
      <Path d="M26 23h11" stroke="#63e084" strokeWidth="2.2" strokeLinecap="round" />
      <Path d="M27 26 37 28" stroke="#45b2ff" strokeWidth="2.2" strokeLinecap="round" />
      <Path d="M20 8 31 30H9Z" fill="#dfeaff" opacity="0.92" />
      <Path d="M20 8v22H9Z" fill="#b4c6ee" />
    </G>,
    // Prima lumină: un răsărit de aur.
    <G key="9">
      <Path d="M20 4v6M8.5 9l3.8 4.8M31.5 9l-3.8 4.8M3.5 20.5l6 1.5M36.5 20.5l-6 1.5" stroke="#ffd257" strokeWidth="2.4" strokeLinecap="round" />
      <Path d="M10.5 27a9.5 9.5 0 0 1 19 0Z" fill="#fff6dc" />
      <Path d="M5 30h30M10 34h20" stroke="#f4c145" strokeWidth="2.4" strokeLinecap="round" />
    </G>,
    // Abisul violet: ametiste în jurul unei găuri negre.
    <G key="10">
      <Ellipse cx="20" cy="20" rx="17" ry="5" fill="none" stroke="#c060ff" strokeWidth="2.6" transform="rotate(-18 20 20)" />
      <Circle cx="20" cy="20" r="7.5" fill="#0b0418" stroke="#f0c8ff" strokeWidth="1.6" />
      <Path d="M9 25l3 3v7H6v-7Z" fill="#a060ff" />
      <Path d="M30 27l2.5 2.5V36h-5v-6.5Z" fill="#d8a0ff" />
    </G>,
  ];
  return (
    <View style={[styles.glyph, current && styles.glyphCurrent]}>
      <Svg width={42} height={42} viewBox="0 0 40 40">
        {glyphs[index % glyphs.length]}
      </Svg>
    </View>
  );
}

interface SectorMapProps {
  state: GameState;
  /** Duce camera la portal, pe hartă. */
  onShowPortal: () => void;
  onClose: () => void;
}

/** Harta sectoarelor, pe sezoane: fiecare sector e un nivel, cu pragul lui de Stellar Energy și meteoriții lui. */
export function SectorMap({ state, onShowPortal, onClose }: SectorMapProps) {
  const canTravel = isPortalOpen(state);
  // Lista se deschide la sectorul curent: cu mai multe sezoane, el nu mai încape de la început pe ecran.
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const place = useRef<{ season?: number; stop?: number }>({});
  const onPlace = (part: 'season' | 'stop', y: number) => {
    place.current[part] = y;
    const { season, stop } = place.current;
    if (season !== undefined && stop !== undefined) scroll.current?.scrollTo({ y: Math.max(season + stop - 60, 0), animated: false });
  };
  return (
    <Overlay onClose={onClose}>
      <Modal title="Sectors" onClose={onClose}>
        <ScrollView ref={scroll} style={styles.scroll} contentContainerStyle={styles.scrollContent}>
          {canTravel && (
            <View style={styles.news}>
              <Txt style={styles.newsText}>
                <Txt style={styles.newsStrong}>The portal is open.</Txt> Every building keeps its level, and output doubles in the next sector.
              </Txt>
            </View>
          )}
          {SEASONS.map((season, n) => (
            <View key={season.title} onLayout={season.sectors.includes(state.sector) ? (e) => onPlace('season', e.nativeEvent.layout.y) : undefined}>
              <Txt style={styles.season} accessibilityRole="header">
                Season {n + 1} · {season.title}
              </Txt>
              <View style={styles.route}>
                {/* Traseul punctat dintre sectoare. */}
                <Svg style={styles.trail} width={2} height="100%">
                  <Line x1="1" y1="0" x2="1" y2="100%" stroke={C.steel2} strokeWidth={2} strokeDasharray="6 5" />
                </Svg>
                {season.sectors.map((i, k) => {
                  const level = LEVELS[i];
                  const status = i < state.sector ? 'done' : i === state.sector ? 'current' : i === state.sector + 1 && canTravel ? 'next' : 'locked';
                  const label = status === 'done' ? 'Done' : status === 'current' ? (canTravel ? 'Done' : 'Here') : status === 'next' ? '' : 'Locked';
                  return (
                    <View
                      key={level.name}
                      style={[styles.stop, status === 'locked' && styles.stopLocked]}
                      onLayout={status === 'current' ? (e) => onPlace('stop', e.nativeEvent.layout.y) : undefined}
                    >
                      <View style={styles.stopRow}>
                        <SectorGlyph index={i} current={status === 'current'} />
                        <View style={styles.stopText}>
                          <Txt style={styles.stopTitle}>
                            Sector {i + 1} · {level.name}
                          </Txt>
                          <Txt style={styles.stopSub}>
                            Goal {formatAmount(level.checkpoint)} · {level.meteorites.count} meteorites
                            {i > 0 && ` · output ×${SECTOR_BOOST ** i}`}
                          </Txt>
                          {season.genesis && <Txt style={styles.stopRing}>Builds the {RING_NAMES[k]}</Txt>}
                          {status === 'current' && <Bar fill={sectorProgress(state)} height={6} radius={3} track={C.hull3} color={C.amber} style={styles.stopBar} />}
                        </View>
                        <Txt style={[styles.stopState, status === 'current' && styles.stateCurrent, status === 'done' && styles.stateDone]}>{label}</Txt>
                      </View>
                      {status === 'next' && <PrimaryButton label="Go to the portal" onPress={onShowPortal} style={styles.travel} />}
                    </View>
                  );
                })}
              </View>
            </View>
          ))}
        </ScrollView>
      </Modal>
    </Overlay>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 0 },
  // Loc pentru bara de derulare (pe web ocupă spațiu), ca starea sectorului să nu stea sub ea.
  scrollContent: { paddingRight: 8 },
  news: {
    marginBottom: 14,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 181, 71, 0.4)',
    borderRadius: 10,
    backgroundColor: 'rgba(255, 181, 71, 0.1)',
  },
  newsText: { fontSize: 13.6, lineHeight: 19 },
  newsStrong: { fontWeight: '700', color: C.amber2 },
  season: { ...display(13.6, 700), color: C.amber2, marginBottom: 6 },
  route: { gap: 6 },
  trail: { position: 'absolute', left: 21, top: 26, bottom: 26 },
  stop: { paddingVertical: 6 },
  stopLocked: { opacity: 0.5 },
  stopRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  glyph: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: C.steel2,
    borderRadius: 22,
    backgroundColor: C.hull2,
  },
  glyphCurrent: { borderColor: C.amber, boxShadow: '0 0 0 3px rgba(255, 181, 71, 0.18)' },
  stopText: { flex: 1, minWidth: 0, gap: 2 },
  stopTitle: { ...display(15.2, 700) },
  stopSub: { fontSize: 12.8, color: C.textDim, fontVariant: ['tabular-nums'] },
  stopRing: { fontSize: 12.8, color: C.starlight },
  stopBar: { marginTop: 4 },
  stopState: { ...display(12.8, 700), color: C.textDim },
  stateCurrent: { color: C.amber2 },
  stateDone: { color: C.done },
  travel: { minHeight: 46, marginTop: 8, marginLeft: 56 },
});
