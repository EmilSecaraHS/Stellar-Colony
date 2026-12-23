import Slider from '@react-native-community/slider';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { CAMERA_TILT_DEG, CUSTOM_TILT_MAX, CUSTOM_TILT_MIN } from '../data/config';
import type { ViewMode, ViewSettings } from '../scene/ColonyScene';
import { SettingsIcon } from './icons';
import { SectionHead, Sheet } from './panels';
import { C, display } from './theme';
import { Txt } from './Txt';

interface SettingsPanelProps {
  view: ViewSettings;
  onView: (view: ViewSettings) => void;
  onResetCamera: () => void;
  onClose: () => void;
  /** Ce mai apare la capătul panoului. */
  children?: ReactNode;
}

const MODES: { mode: ViewMode; title: string; text: string }[] = [
  { mode: 'fixed', title: 'Fixed', text: `Camera at ${CAMERA_TILT_DEG}°. Drag to move, pinch to zoom.` },
  { mode: 'custom', title: 'Custom angle', text: 'Choose how steep the camera looks at the colony.' },
  { mode: 'free', title: 'Free cam', text: 'Two fingers: twist to rotate, slide up or down to tilt.' },
];

/** Setările jocului: modul camerei (View mode) și readucerea ei la privirea de la pornire. */
export function SettingsPanel({ view, onView, onResetCamera, onClose, children }: SettingsPanelProps) {
  return (
    <Sheet icon={<SettingsIcon size={26} color={C.amber} />} title="Settings" onClose={onClose}>
      <SectionHead>View mode</SectionHead>
      <View style={styles.modes} accessibilityRole="radiogroup" accessibilityLabel="View mode">
        {MODES.map(({ mode, title, text }) => {
          const on = view.mode === mode;
          return (
            <Pressable
              key={mode}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              onPress={() => onView({ ...view, mode })}
              style={[styles.mode, on && styles.modeOn]}
            >
              <View style={[styles.dot, on && styles.dotOn]}>{on && <View style={styles.dotFill} />}</View>
              <View style={styles.modeText}>
                <Txt style={styles.modeTitle}>{title}</Txt>
                <Txt style={styles.modeSub}>{text}</Txt>
              </View>
            </Pressable>
          );
        })}
      </View>

      {view.mode === 'custom' && (
        <View style={styles.tilt}>
          <View style={styles.tiltHead}>
            <Txt style={styles.tiltLabel}>Camera tilt</Txt>
            <Txt style={styles.tiltValue}>{view.tilt}°</Txt>
          </View>
          <Slider
            accessibilityLabel="Camera tilt"
            minimumValue={CUSTOM_TILT_MIN}
            maximumValue={CUSTOM_TILT_MAX}
            step={1}
            value={view.tilt}
            onValueChange={(tilt) => onView({ ...view, tilt: Math.round(tilt) })}
            minimumTrackTintColor={C.amber}
            maximumTrackTintColor={C.steel2}
            thumbTintColor={C.amber}
          />
          <View style={styles.tiltScale}>
            <Txt style={styles.scaleText}>{CUSTOM_TILT_MIN}° low</Txt>
            <Txt style={styles.scaleText}>{CUSTOM_TILT_MAX}° high</Txt>
          </View>
        </View>
      )}

      <Pressable onPress={onResetCamera} accessibilityRole="button" style={({ pressed }) => [styles.reset, pressed && styles.resetPressed]}>
        <Txt style={styles.resetText}>Reset camera</Txt>
      </Pressable>

      {children}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  modes: { gap: 6, marginBottom: 14 },
  mode: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: C.steel,
    borderRadius: 12,
    backgroundColor: C.hull2,
  },
  modeOn: { borderColor: C.amber, backgroundColor: 'rgba(255, 181, 71, 0.09)' },
  dot: { width: 18, height: 18, marginTop: 1, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: C.steel2, borderRadius: 9 },
  dotOn: { borderColor: C.amber },
  dotFill: { width: 8, height: 8, borderRadius: 4, backgroundColor: C.amber },
  modeText: { flex: 1, gap: 3 },
  modeTitle: { ...display(15.2, 700) },
  modeSub: { fontSize: 12.8, lineHeight: 17.3, color: C.textDim },
  tilt: {
    gap: 8,
    marginBottom: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: C.steel,
    borderRadius: 12,
    backgroundColor: C.hull2,
  },
  tiltHead: { flexDirection: 'row', justifyContent: 'space-between' },
  tiltLabel: { fontSize: 14.1, fontWeight: '600' },
  tiltValue: { ...display(14.1, 700), color: C.amber2 },
  tiltScale: { flexDirection: 'row', justifyContent: 'space-between' },
  scaleText: { fontSize: 11.5, color: C.textDim },
  reset: {
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: C.steel2,
    borderRadius: 12,
    backgroundColor: C.hull3,
  },
  resetPressed: { backgroundColor: C.steel },
  resetText: { ...display(15.2, 700) },
});
