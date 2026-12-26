// @refresh reset
// (Doar în dezvoltare: după o modificare în cod, harta se reface cu totul. Altfel scena se închide și rămâne neagră.)
import { GLView, type ExpoWebGLRenderingContext } from 'expo-gl';
import { useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState, type ComponentRef, type Ref } from 'react';
import { Platform, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { GestureDetector, GestureStateManager, useManualGesture, type TouchData } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming, type SharedValue } from 'react-native-reanimated';
import {
  ANTENNA,
  canAfford,
  canBuildAntenna,
  isStorageFull,
  storageCapacity,
  taskTime,
  UNITS,
  type GameState,
  type UnitId,
} from '../game/engine';
import { CITIES } from '../data/cities';
import { isCityDone, isCityReady, litIn } from '../game/city';
import { LOTS_PER_CITY } from '../data/balance';
import { watchVisibility } from '../platform/lifecycle';
import { ColonyScene, LABEL_COUNT, type LabelId, type SceneOverlay, type TouchPoint, type ViewSettings } from '../scene/ColonyScene';
import { MAX_TOKENS } from '../scene/effects';
import { clamp } from '../scene/cameraRig';
import { LIGHT, nameOf } from './factories';
import { formatAmount } from './format';
import { CityIcon, LockIcon } from './icons';
import type { Box } from './placement';
import { CITY_ID, type TargetId } from './targets';
import { alpha, C, display } from './theme';
import { Txt } from './Txt';
import type { TasksListener } from './useGame';

/** Ce poate face restul interfeței cu camera. */
export interface MapControl {
  /** Aduce ținta în fața camerei, cu loc deasupra pentru card, și întoarce dreptunghiul ei pe ecran. */
  focus: (target: TargetId) => Promise<Box | null>;
  /** Modul camerei (fix, unghi ales, liber); trecerea e lină. */
  setView: (settings: ViewSettings, animate?: boolean) => void;
  resetCamera: () => void;
  /** Rotește asteroidul cu atâtea grade (pozitiv = în sens invers acelor de ceasornic). */
  rotate: (degrees: number) => void;
  /** Camera zboară în fața orașului. */
  focusCity: () => void;
  /** Pune pe deal orașul altei lumi; null = al sectorului de acum. */
  showCity: (city: number | null) => void;
  /** Camera intră în portal, la trecerea în sectorul următor. */
  enterPortal: () => Promise<void>;
}

interface ColonyViewProps {
  state: GameState;
  selected: TargetId | null;
  /** Camera stă în fața orașului: numele lui e în panou, deci eticheta se ascunde. */
  cityOpen: boolean;
  view: ViewSettings;
  /** O atingere pe o țintă (unitate, meteorit, portal, oraș), cu dreptunghiul ei pe hartă. */
  onSelect: (target: TargetId, rect: Box) => void;
  /** O atingere pe sol, în afara țintelor (nu o tragere). */
  onTapEmpty: () => void;
  /** Prima mișcare a camerei. */
  onPan: () => void;
  onTasks: (listener: TasksListener) => () => void;
  getState: () => GameState;
  controlRef?: Ref<MapControl>;
}

/** Sub atâtea secunde pe ciclu, bara ar pâlpâi; rămâne plină și doar pulsează. */
const FAST_CYCLE = 0.25;
/**
 * Etichetele stau într-o cutie lată, de înălțime zero, centrată pe punctul lor: așa textul nu se rupe pe rânduri
 * și eticheta crește în sus din punct (ca `translate(-50%, -100%)` din CSS).
 */
const LABEL_SPACE = 360;

const toPoints = (touches: readonly TouchData[]): TouchPoint[] => touches.map((touch) => ({ id: touch.id, x: touch.x, y: touch.y }));

/** Poziția unui element din strat, din șirul trimis de scenă la fiecare cadru (x, y, opacitate). */
function usePlaced(frame: SharedValue<number[]>, index: number, fade: boolean) {
  return useAnimatedStyle(() => {
    const x = frame.value[index * 3] ?? 0;
    const y = frame.value[index * 3 + 1] ?? 0;
    const shown = frame.value[index * 3 + 2] ?? 0;
    return {
      transform: [{ translateX: x }, { translateY: y }],
      opacity: fade ? withTiming(shown, { duration: 150 }) : shown,
    };
  });
}

interface UnitLabelProps {
  unit: UnitId;
  index: number;
  state: GameState;
  far: boolean;
  frame: SharedValue<number[]>;
  onSize: (label: LabelId, width: number, height: number) => void;
}

/** Eticheta unei unități, deasupra clădirii: numele, nivelul, bara ciclului; pe nucleu, și stocul. */
function UnitLabel({ unit, index, state, far, frame, onSize }: UnitLabelProps) {
  const antenna = unit === ANTENNA;
  const level = antenna ? 0 : state.levels[unit];
  const locked = antenna ? !state.antenna : level === 0;
  const ready = antenna ? canBuildAntenna(state) : canAfford(state, unit);
  const fast = !antenna && !locked && taskTime(state, unit) < FAST_CYCLE;
  const fill = antenna || locked ? 0 : fast ? 1 : state.progress[unit];
  const light = LIGHT[unit];
  const placed = usePlaced(frame, index, true);
  // Departe, etichetele clădirilor blocate dispar: nu mai ocupă loc și nu se mai pot atinge.
  const gone = far && locked;
  useEffect(() => {
    if (gone) onSize(unit, 0, 0);
  }, [gone, unit, onSize]);
  if (gone) return null;
  return (
    <Animated.View style={[styles.anchor, placed]} pointerEvents="none">
      <View
        style={[styles.label, locked && styles.labelLocked, ready && { borderColor: alpha(light, 0.75) }]}
        onLayout={(e: LayoutChangeEvent) => onSize(unit, e.nativeEvent.layout.width, e.nativeEvent.layout.height)}
      >
        {!far && (
          <View style={styles.unitName}>
            {locked && <LockIcon size={11} color={C.textDim} />}
            <Txt style={[styles.unitNameText, locked && styles.dim]}>{nameOf(unit, state.sector)}</Txt>
          </View>
        )}
        {!locked && <Txt style={styles.unitLevel}>{antenna ? 'Online' : `Lv ${level}`}</Txt>}
        {!locked && !antenna && <CycleBar fill={fill} color={light} fast={fast} />}
        {unit === 'core' && (
          <Txt style={[styles.unitStock, isStorageFull(state) && styles.stockFull]}>
            {formatAmount(state.stock)}/{formatAmount(storageCapacity(state))}
          </Txt>
        )}
      </View>
    </Animated.View>
  );
}

/** Eticheta orașului, deasupra monumentului: numele și câte bucăți sunt deblocate. */
function CityLabel({ state, far, hidden, frame, onSize }: { state: GameState; far: boolean; hidden: boolean; frame: SharedValue<number[]>; onSize: UnitLabelProps['onSize'] }) {
  const placed = usePlaced(frame, UNITS.length, true);
  useEffect(() => {
    if (hidden) onSize(CITY_ID, 0, 0);
  }, [hidden, onSize]);
  if (hidden) return null;
  const ready = isCityReady(state);
  return (
    <Animated.View style={[styles.anchor, placed]} pointerEvents="none">
      <View style={[styles.label, ready && { borderColor: alpha(C.amber, 0.8) }]} onLayout={(e: LayoutChangeEvent) => onSize(CITY_ID, e.nativeEvent.layout.width, e.nativeEvent.layout.height)}>
        <View style={styles.unitName}>
          <CityIcon size={13} color={ready || isCityDone(state, state.sector) ? C.amber2 : C.textDim} />
          {!far && <Txt style={styles.unitNameText}>{CITIES[state.sector].name}</Txt>}
        </View>
        <Txt style={styles.unitLevel}>
          {litIn(state, state.sector)}/{LOTS_PER_CITY}
        </Txt>
      </View>
    </Animated.View>
  );
}

/** Bara ciclului de producție, ca o linie subțire pe marginea de jos a etichetei. Ciclurile foarte scurte pulsează. */
function CycleBar({ fill, color, fast }: { fill: number; color: string; fast: boolean }) {
  const shimmer = useSharedValue(1);
  useEffect(() => {
    shimmer.value = fast ? withRepeat(withTiming(0.5, { duration: 300 }), -1, true) : 1;
  }, [fast, shimmer]);
  const animated = useAnimatedStyle(() => ({ opacity: shimmer.value }));
  return (
    <View style={styles.cycle}>
      <Animated.View style={[styles.cycleFill, { width: `${fill * 100}%`, backgroundColor: color }, animated]} />
    </View>
  );
}

interface Chip {
  text: string;
  color: string;
}

/** O valoare care curge pe conductă, deasupra scânteii ei. Locul ei (`slot`) e același cu al scânteii din scenă. */
function FlowChip({ slot, frame, register }: { slot: number; frame: SharedValue<number[]>; register: (slot: number, set: (chip: Chip | null) => void) => void }) {
  const [chip, setChip] = useState<Chip | null>(null);
  useEffect(() => register(slot, setChip), [slot, register]);
  const placed = usePlaced(frame, slot, false);
  if (!chip) return null;
  return (
    <Animated.View style={[styles.anchor, placed]} pointerEvents="none">
      <View style={[styles.flow, { borderColor: alpha(chip.color, 0.55) }]}>
        <Txt style={[styles.flowText, { color: chip.color }]}>{chip.text}</Txt>
      </View>
    </Animated.View>
  );
}

/**
 * Harta: asteroidul în 3D (expo-gl + Three.js), cu clădirile pe sol. Scena se desenează singură, la fiecare
 * cadru; React îi dă starea jocului și primește atingerile. Etichetele și valorile de pe conducte sunt
 * view-uri deasupra, mutate de scenă prin valori Reanimated (fără randări React la fiecare cadru).
 */
export function ColonyView({ state, selected, cityOpen, view, onSelect, onTapEmpty, onPan, onTasks, getState, controlRef }: ColonyViewProps) {
  const sceneRef = useRef<ColonyScene | null>(null);
  const [far, setFar] = useState(false);
  const labelFrame = useSharedValue<number[]>(new Array(LABEL_COUNT * 3).fill(0));
  const flowFrame = useSharedValue<number[]>(new Array(MAX_TOKENS * 3).fill(0));
  const chips = useRef<((chip: Chip | null) => void)[]>([]);
  const labelSizes = useRef(new Map<LabelId, { w: number; h: number }>());
  /** Orașul altei lumi, cât e arătat (se păstrează dacă scena se reface). */
  const otherCity = useRef<number | null>(null);
  const size = useRef<{ width: number; height: number } | null>(null);
  /** Aplicația e pe ecran: altfel scena nu desenează. */
  const active = useRef(true);
  const events = useRef({ onSelect, onTapEmpty, onPan });
  events.current = { onSelect, onTapEmpty, onPan };
  const latest = useRef({ state, selected, view });
  latest.current = { state, selected, view };

  const overlay = useMemo<SceneOverlay>(
    () => ({
      frame: (labels, flows) => {
        labelFrame.value = labels as number[];
        flowFrame.value = flows as number[];
      },
      setFar,
      show: (slot, text, color) => chips.current[slot]?.({ text, color }),
      hide: (slot) => chips.current[slot]?.(null),
    }),
    [labelFrame, flowFrame],
  );
  const registerChip = useCallback((slot: number, set: (chip: Chip | null) => void) => {
    chips.current[slot] = set;
  }, []);
  const onLabelSize = useCallback((label: LabelId, width: number, height: number) => {
    labelSizes.current.set(label, { w: width, h: height });
    sceneRef.current?.setLabelSize(label, width, height);
  }, []);

  useImperativeHandle(
    controlRef,
    () => ({
      focus: async (target) => (await sceneRef.current?.focus(target)) ?? null,
      setView: (settings, animate) => sceneRef.current?.setView(settings, animate),
      resetCamera: () => sceneRef.current?.resetCamera(),
      rotate: (degrees) => sceneRef.current?.rotate(degrees),
      focusCity: () => void sceneRef.current?.focusCity(),
      showCity: (city) => {
        otherCity.current = city;
        sceneRef.current?.showCity(city);
      },
      enterPortal: async () => sceneRef.current?.enterPortal(),
    }),
    [],
  );

  const onContextCreate = useCallback(
    (gl: ExpoWebGLRenderingContext) => {
      sceneRef.current?.dispose();
      const scene = new ColonyScene(
        gl,
        overlay,
        {
          onSelect: (target, rect) => events.current.onSelect(target, rect),
          onTapEmpty: () => events.current.onTapEmpty(),
          onMove: () => events.current.onPan(),
        },
        latest.current.state.sector,
      );
      sceneRef.current = scene;
      for (const [label, { w, h }] of labelSizes.current) scene.setLabelSize(label, w, h);
      scene.showCity(otherCity.current);
      scene.setView(latest.current.view, false);
      scene.update(latest.current.state, latest.current.selected);
      if (size.current) scene.resize(size.current.width, size.current.height);
      scene.setActive(active.current);
      // În dezvoltare, scena se poate inspecta din consolă (de exemplu pentru verificarea atingerilor).
      if (__DEV__) {
        const tools = globalThis as unknown as { colonyScene?: ColonyScene; colonyPortraits?: (only?: number) => Promise<number> };
        tools.colonyScene = scene;
        // Pozele fabricilor pentru meniuri (vezi src/scene/portraits.ts); în jocul publicat, modulul lipsește.
        if (Platform.OS === 'web') tools.colonyPortraits = (only) => (require('../scene/portraits') as typeof import('../scene/portraits')).takePortraits(only);
      }
    },
    [overlay],
  );

  useEffect(
    () => () => {
      sceneRef.current?.dispose();
      sceneRef.current = null;
    },
    [],
  );

  useEffect(() => {
    const setActive = (on: boolean) => {
      active.current = on;
      sceneRef.current?.setActive(on);
    };
    return watchVisibility(
      () => setActive(false),
      () => setActive(true),
    );
  }, []);

  useEffect(() => {
    sceneRef.current?.update(state, selected);
  }, [state, selected]);

  const first = useRef(true);
  useEffect(() => {
    sceneRef.current?.setView(view, !first.current);
    first.current = false;
  }, [view]);

  useEffect(() => onTasks((tasks, earned) => sceneRef.current?.onTasks(tasks, earned, getState())), [onTasks, getState]);

  // Degetele pe hartă: gestul manual primește atingerile brute, iar scena le tratează ca în versiunea web
  // (tragere cu punctul apucat sub deget, ciupit pentru zoom, răsucit pentru rotire, atingere pentru țintă).
  const gesture = useManualGesture({
    runOnJS: true,
    onTouchesDown: (e) => {
      GestureStateManager.activate(e.handlerTag);
      sceneRef.current?.touchesDown(toPoints(e.changedTouches));
    },
    onTouchesMove: (e) => sceneRef.current?.touchesMove(toPoints(e.allTouches)),
    onTouchesUp: (e) => {
      sceneRef.current?.touchesUp(toPoints(e.changedTouches));
      if (e.numberOfTouches <= e.changedTouches.length) GestureStateManager.deactivate(e.handlerTag);
    },
    onTouchesCancel: (e) => {
      sceneRef.current?.touchesUp(toPoints(e.changedTouches), true);
      GestureStateManager.deactivate(e.handlerTag);
    },
  });

  // Pe web, rotița mouse-ului (sau ciupitul pe touchpad, care vine tot ca rotiță, cu Ctrl) face zoom.
  const viewport = useRef<ComponentRef<typeof View>>(null);
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const node = viewport.current as unknown as HTMLElement | null;
    if (!node) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const box = node.getBoundingClientRect();
      const step = clamp(e.deltaY * (e.deltaMode === 1 ? 33 : 1), -120, 120) * (e.ctrlKey ? 0.01 : 0.0016);
      sceneRef.current?.zoomAt(Math.exp(step), e.clientX - box.left, e.clientY - box.top);
    };
    node.addEventListener('wheel', onWheel, { passive: false });
    return () => node.removeEventListener('wheel', onWheel);
  }, []);

  return (
    <GestureDetector gesture={gesture}>
      <View
        ref={viewport}
        style={styles.viewport}
        collapsable={false}
        onLayout={(e: LayoutChangeEvent) => {
          const { width, height } = e.nativeEvent.layout;
          size.current = { width, height };
          sceneRef.current?.resize(width, height);
        }}
      >
        <GLView style={StyleSheet.absoluteFill} onContextCreate={onContextCreate} msaaSamples={4} />
        <View style={styles.layer} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {UNITS.map((unit, index) => (
            <UnitLabel key={unit} unit={unit} index={index} state={state} far={far} frame={labelFrame} onSize={onLabelSize} />
          ))}
          <CityLabel state={state} far={far} hidden={cityOpen} frame={labelFrame} onSize={onLabelSize} />
          {Array.from({ length: MAX_TOKENS }, (_, slot) => (
            <FlowChip key={slot} slot={slot} frame={flowFrame} register={registerChip} />
          ))}
        </View>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  viewport: { ...StyleSheet.absoluteFill, overflow: 'hidden' },
  layer: { ...StyleSheet.absoluteFill, overflow: 'hidden' },
  anchor: {
    position: 'absolute',
    left: -LABEL_SPACE / 2,
    top: 0,
    width: LABEL_SPACE,
    height: 0,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  label: {
    maxWidth: 170,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    justifyContent: 'center',
    columnGap: 6,
    paddingTop: 3,
    paddingHorizontal: 8,
    paddingBottom: 5,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    borderRadius: 9,
    backgroundColor: 'rgba(6, 8, 16, 0.8)',
  },
  labelLocked: { backgroundColor: 'rgba(6, 8, 16, 0.62)' },
  unitName: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  unitNameText: { fontSize: 11, fontWeight: '700', lineHeight: 12.7, color: '#ffffff' },
  dim: { color: C.textDim },
  unitLevel: { ...display(11, 700), lineHeight: 12.7, color: C.amber2 },
  cycle: { position: 'absolute', left: 8, right: 8, bottom: 2, height: 2, overflow: 'hidden', borderRadius: 1, backgroundColor: 'rgba(255, 255, 255, 0.12)' },
  cycleFill: { height: '100%', borderRadius: 2 },
  unitStock: { ...display(10.5, 600), width: '100%', textAlign: 'center', color: C.amber2 },
  stockFull: { color: C.danger },
  flow: {
    paddingTop: 1,
    paddingHorizontal: 6,
    borderWidth: 1,
    borderRadius: 999,
    backgroundColor: 'rgba(6, 8, 16, 0.82)',
  },
  flowText: { ...display(11, 600), lineHeight: 15.4 },
});
