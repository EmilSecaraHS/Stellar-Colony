import { ScrollView, StyleSheet, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Line, Path } from 'react-native-svg';
import { SECTOR_BOOST } from '../data/balance';
import { LEVELS } from '../data/config';
import { isPortalOpen, sectorProgress, type GameState } from '../game/engine';
import { Bar } from './decor';
import { formatAmount } from './format';
import { Modal, Overlay, PrimaryButton } from './panels';
import { C, display } from './theme';
import { Txt } from './Txt';

/** Câte un astru pentru fiecare sector, desenat simplu, în culorile lui. */
function SectorGlyph({ index, current }: { index: number; current: boolean }) {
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

/** Harta sectoarelor: fiecare sector e un nivel, cu pragul lui de Stellar Energy și meteoriții lui. */
export function SectorMap({ state, onShowPortal, onClose }: SectorMapProps) {
  const canTravel = isPortalOpen(state);
  return (
    <Overlay onClose={onClose}>
      <Modal title="Sectors" onClose={onClose}>
        <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
          {canTravel && (
            <View style={styles.news}>
              <Txt style={styles.newsText}>
                <Txt style={styles.newsStrong}>The portal is open.</Txt> Every building keeps its level, and output doubles in the next sector.
              </Txt>
            </View>
          )}
          <View style={styles.route}>
            {/* Traseul punctat dintre sectoare. */}
            <Svg style={styles.trail} width={2} height="100%">
              <Line x1="1" y1="0" x2="1" y2="100%" stroke={C.steel2} strokeWidth={2} strokeDasharray="6 5" />
            </Svg>
            {LEVELS.map((level, i) => {
              const status = i < state.sector ? 'done' : i === state.sector ? 'current' : i === state.sector + 1 && canTravel ? 'next' : 'locked';
              const label = status === 'done' ? 'Done' : status === 'current' ? (canTravel ? 'Done' : 'Here') : status === 'next' ? '' : 'Locked';
              return (
                <View key={level.name} style={[styles.stop, status === 'locked' && styles.stopLocked]}>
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
                      {status === 'current' && <Bar fill={sectorProgress(state)} height={6} radius={3} track={C.hull3} color={C.amber} style={styles.stopBar} />}
                    </View>
                    <Txt style={[styles.stopState, status === 'current' && styles.stateCurrent, status === 'done' && styles.stateDone]}>{label}</Txt>
                  </View>
                  {status === 'next' && <PrimaryButton label="Go to the portal" onPress={onShowPortal} style={styles.travel} />}
                </View>
              );
            })}
          </View>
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
  stopBar: { marginTop: 4 },
  stopState: { ...display(12.8, 700), color: C.textDim },
  stateCurrent: { color: C.amber2 },
  stateDone: { color: C.done },
  travel: { minHeight: 46, marginTop: 8, marginLeft: 56 },
});
