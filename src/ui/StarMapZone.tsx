// O zonă de pe Star Map: lumea sectorului în mijloc, șase locuri în jurul ei și ceața de deasupra. Zona se redesenează
// doar când i se schimbă ceva (un loc descoperit, prețul, alegerea), nu la fiecare actualizare a energiei.
import { memo, useEffect, useRef, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, Line, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { PLACES_PER_ZONE, ZONE_OUTPUT } from '../data/balance';
import { LEVELS } from '../data/config';
import type { PlaceReward } from '../data/places';
import { placeId, placeOf, rewardText } from '../game/starMap';
import { SECTOR_LOOKS, type BodyLook } from '../scene/sectors';
import { Glow } from './decor';
import { EnergyIcon, LockIcon, PerksIcon, RadarIcon, RockIcon, SapIcon, StarlightIcon, StorageIcon } from './icons';
import { FogPuff, PlacePicture } from './placeArt';
import { alpha, C, display } from './theme';
import { Txt } from './Txt';

export const ZONE_HEIGHT = 410;
const PLACE_SIZE = 62;
const WORLD_SIZE = 104;
const NODE_WIDTH = 104;

/** Locurile din jurul lumii, față de mijlocul zonei: din dreapta-sus, în sensul acelor de ceasornic. */
const SLOTS: readonly (readonly [number, number])[] = [
  [0.27, -132],
  [0.355, -4],
  [0.25, 128],
  [-0.25, 128],
  [-0.355, -4],
  [-0.27, -132],
];

/** Numere „la întâmplare”, mereu aceleași pentru aceeași zonă. */
function random(seed: number) {
  let value = (seed + 1) * 2654435761;
  return () => {
    value = (value ^ (value << 13)) >>> 0;
    value = (value ^ (value >>> 17)) >>> 0;
    value = (value ^ (value << 5)) >>> 0;
    return value / 4294967296;
  };
}

/** Unde stau locurile unei zone, în puncte, cu o mică abatere, ca zonele să nu semene între ele. */
function layout(zone: number, width: number) {
  const next = random(zone * 7 + 3);
  return SLOTS.map(([x, y]) => ({ x: width * (0.5 + x) + (next() - 0.5) * 14, y: ZONE_HEIGHT / 2 + y + (next() - 0.5) * 22 }));
}

/** Culorile zonei: norii, planeta și lumina sectorului ei. */
export function zoneColors(zone: number) {
  const look = SECTOR_LOOKS[zone];
  return { tint: look.clouds[1]?.color ?? look.light.sky, haze: look.clouds[0]?.color ?? look.light.sky, light: look.light.sky, body: look.bodies[0] };
}

const ICONS: Record<PlaceReward, (size: number) => ReactNode> = {
  output: (size) => <PerksIcon size={size} color="#ffffff" />,
  meteorites: (size) => <RockIcon size={size} color="#ffb06b" />,
  storage: (size) => <StorageIcon size={size} color="#b9c6ff" />,
  cache: (size) => <EnergyIcon size={size} color={C.amber2} />,
  scan: (size) => <RadarIcon size={size} color={C.scan} />,
  starlight: (size) => <StarlightIcon size={size} color={C.starlight} />,
  sap: (size) => <SapIcon size={size} color={C.sap} />,
};
/** Semnul bonusului pe care îl ascunde un loc. */
export const RewardIcon = ({ reward, size }: { reward: PlaceReward; size: number }) => <>{ICONS[reward](size)}</>;

// ---------- fundalul ----------

const Backdrop = memo(function Backdrop({ zone, width, open }: { zone: number; width: number; open: boolean }) {
  const { tint, haze } = zoneColors(zone);
  const next = random(zone * 31 + 11);
  const dots = (count: number) =>
    Array.from({ length: count }, () => `M${(next() * width).toFixed(1)} ${(next() * ZONE_HEIGHT).toFixed(1)}h.01`).join('');
  const side = zone % 2 === 0 ? 1 : -1;
  return (
    <Svg style={StyleSheet.absoluteFill} width={width} height={ZONE_HEIGHT}>
      <Defs>
        <RadialGradient id={`haze-${zone}`} cx={width * (0.5 + 0.22 * side)} cy={ZONE_HEIGHT * 0.47} r={ZONE_HEIGHT * 0.47} gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor={haze} stopOpacity={open ? 0.42 : 0.12} />
          <Stop offset="0.6" stopColor={haze} stopOpacity={open ? 0.14 : 0.04} />
          <Stop offset="1" stopColor={haze} stopOpacity="0" />
        </RadialGradient>
        <RadialGradient id={`tint-${zone}`} cx={width * (0.5 - 0.26 * side)} cy={ZONE_HEIGHT * 0.58} r={ZONE_HEIGHT * 0.42} gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor={tint} stopOpacity={open ? 0.36 : 0.1} />
          <Stop offset="1" stopColor={tint} stopOpacity="0" />
        </RadialGradient>
      </Defs>
      <Rect width={width} height={ZONE_HEIGHT} fill={`url(#haze-${zone})`} />
      <Rect width={width} height={ZONE_HEIGHT} fill={`url(#tint-${zone})`} />
      <Path d={dots(60)} stroke="#c9d6ff" strokeWidth={1.3} strokeLinecap="round" opacity={open ? 0.6 : 0.3} />
      <Path d={dots(14)} stroke="#ffffff" strokeWidth={2.4} strokeLinecap="round" opacity={open ? 0.85 : 0.35} />
    </Svg>
  );
});

/** Lumea din mijlocul zonei, cu benzile și atmosfera planetei sectorului. */
function World({ zone, body, dim }: { zone: number; body: BodyLook; dim: boolean }) {
  const bands = body.kind === 'gas' ? body.colors : [body.colors[1] ?? body.colors[0]];
  const height = 64 / bands.length;
  const lean = `rotate(${(body.tilt * -57).toFixed(1)} 52 52)`;
  return (
    <Svg width={WORLD_SIZE} height={WORLD_SIZE} viewBox="0 0 104 104" opacity={dim ? 0.28 : 1}>
      <Defs>
        <ClipPath id={`disc-${zone}`}>
          <Circle cx="52" cy="52" r="32" />
        </ClipPath>
        <RadialGradient id={`shade-${zone}`} cx="40" cy="38" r="48" gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor="#ffffff" stopOpacity="0.3" />
          <Stop offset="0.45" stopColor="#ffffff" stopOpacity="0" />
          <Stop offset="1" stopColor="#04050c" stopOpacity="0.8" />
        </RadialGradient>
        <RadialGradient id={`halo-${zone}`} cx="52" cy="52" r="50" gradientUnits="userSpaceOnUse">
          <Stop offset="0.6" stopColor={body.halo} stopOpacity="0.5" />
          <Stop offset="1" stopColor={body.halo} stopOpacity="0" />
        </RadialGradient>
      </Defs>
      <Circle cx="52" cy="52" r="50" fill={`url(#halo-${zone})`} />
      {body.ring && <Path d="M4 52a48 12 0 0 1 96 0" stroke={body.ring.colors[0]} strokeWidth="5" fill="none" opacity="0.6" transform={lean} />}
      <G clipPath={`url(#disc-${zone})`}>
        <G transform={lean}>
          {bands.map((color, i) => (
            <Rect key={i} x="0" y={84 - (i + 1) * height - 0.4} width="104" height={height + 0.8} fill={color} />
          ))}
          {body.kind === 'lava' && (
            <Path d="M18 40l14 6 8-8 12 10 14-6 18 8M24 62l16-6 10 9 14-7 18 6M44 46l4 14M66 42l-4 16" stroke={body.colors[2]} strokeWidth="2.4" fill="none" strokeLinecap="round" />
          )}
          {body.storm && <Ellipse cx="60" cy="60" rx="9" ry="4.6" fill={body.storm} />}
          {body.caps && <Path d="M20 26h64v-8H20ZM20 78h64v8H20Z" fill={body.caps} />}
        </G>
        <Circle cx="52" cy="52" r="32" fill={`url(#shade-${zone})`} />
      </G>
      {body.ring && <Path d="M4 52a48 12 0 0 0 96 0" stroke={body.ring.colors[1]} strokeWidth="5" fill="none" opacity="0.9" transform={lean} />}
    </Svg>
  );
}

/** Raza Antenei: un sector de cerc care se rotește încet în jurul lumii de acum. */
function Sweep({ color }: { color: string }) {
  const turn = useSharedValue(0);
  useEffect(() => {
    turn.value = withRepeat(withTiming(360, { duration: 9000, easing: Easing.linear }), -1);
  }, [turn]);
  const animated = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.value}deg` }] }));
  const size = SWEEP * 2;
  return (
    <Animated.View pointerEvents="none" style={[styles.sweep, animated]}>
      <Svg width={size} height={size} viewBox="-100 -100 200 200">
        <Path d="M0 0 0 -98A98 98 0 0 1 33.5 -92Z" fill={color} opacity="0.1" />
        <Path d="M0 0 16.5 -96.6A98 98 0 0 1 33.5 -92Z" fill={color} opacity="0.14" />
        <Line x1="0" y1="0" x2="33.5" y2="-92" stroke={color} strokeWidth="1" opacity="0.6" />
      </Svg>
    </Animated.View>
  );
}
const SWEEP = 165;

// ---------- un loc ----------

interface PlaceNodeProps {
  id: number;
  x: number;
  y: number;
  found: boolean;
  /** Energia ajunge pentru el. */
  ready: boolean;
  selected: boolean;
  tint: string;
  light: string;
  onSelect: (id: number) => void;
}

function PlaceNode({ id, x, y, found, ready, selected, tint, light, onSelect }: PlaceNodeProps) {
  const place = placeOf(id);
  // Descoperirea: ceața se umflă și se risipește, locul crește în ea, iar un inel de lumină pleacă din el.
  const shown = useSharedValue(found ? 1 : 0);
  const before = useRef(found);
  useEffect(() => {
    if (before.current === found) return;
    before.current = found;
    shown.value = found ? withTiming(1, { duration: 900, easing: Easing.out(Easing.cubic) }) : 0;
  }, [found, shown]);
  const art = useAnimatedStyle(() => ({ opacity: Math.min(shown.value * 2, 1), transform: [{ scale: 0.35 + 0.65 * shown.value }] }));
  const fog = useAnimatedStyle(() => ({ opacity: 1 - shown.value, transform: [{ scale: 1 + 0.9 * shown.value }] }));
  const flash = useAnimatedStyle(() => ({ opacity: shown.value === 0 ? 0 : 1 - shown.value, transform: [{ scale: 0.4 + 1.8 * shown.value }] }));
  const status = found ? place.name : 'Hidden place';
  return (
    <Pressable
      onPress={() => onSelect(id)}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={`${status}. ${rewardText(place.reward)}${found ? ', found' : ready ? ', can be discovered now' : ''}`}
      style={[styles.node, { left: x - NODE_WIDTH / 2, top: y - PLACE_SIZE / 2 }]}
    >
      <View style={styles.picture}>
        {selected && <View style={[styles.ring, { borderColor: light, backgroundColor: alpha(tint, 0.18) }]} />}
        <Animated.View pointerEvents="none" style={[styles.flash, { borderColor: light }, flash]} />
        <Animated.View style={[styles.layer, art]}>
          <PlacePicture art={place.art} tint={tint} light={light} size={PLACE_SIZE - 6} />
        </Animated.View>
        <Animated.View style={[styles.layer, fog]}>
          <FogPuff tint={tint} size={PLACE_SIZE} />
          <View style={styles.sign}>
            <RewardIcon reward={place.reward} size={19} />
          </View>
          {ready && !found && <Glow inset={-5} radius={PLACE_SIZE / 2} color={C.scan} haze={alpha(C.scan, 0.45)} />}
        </Animated.View>
      </View>
      {found && (
        <Txt style={styles.name} numberOfLines={2}>
          {place.name}
        </Txt>
      )}
    </Pressable>
  );
}

// ---------- zona ----------

export interface ZoneProps {
  zone: number;
  width: number;
  /** `here`: zona sectorului de acum; `wait`: la fel, dar fără Antenă; `locked`: mai departe. */
  status: 'open' | 'here' | 'wait' | 'locked';
  /** Locurile descoperite pe toată harta; lista se schimbă doar la o descoperire. */
  found: readonly number[];
  /** Prețul locului următor, gata scris; null dacă nu mai e nimic de descoperit. */
  price: string | null;
  ready: boolean;
  /** Locul ales, dacă e în zona asta. */
  selected: number | null;
  onSelect: (id: number) => void;
}

export const Zone = memo(function Zone({ zone, width, status, found, price, ready, selected, onSelect }: ZoneProps) {
  const { tint, light, body } = zoneColors(zone);
  const open = status === 'open' || status === 'here';
  const spots = layout(zone, width);
  const center = { x: width / 2, y: ZONE_HEIGHT / 2 - 12 };
  const ids = spots.map((_, slot) => placeId(zone, slot));
  const count = ids.filter((id) => found.includes(id)).length;
  const charted = count === PLACES_PER_ZONE;
  return (
    <View style={{ width, height: ZONE_HEIGHT }}>
      <Backdrop zone={zone} width={width} open={open} />
      <Svg style={StyleSheet.absoluteFill} width={width} height={ZONE_HEIGHT} pointerEvents="none">
        {/* Drumul coloniei, de la o lume la alta, și firele dintre lume și locurile găsite. */}
        {zone > 0 && <Line x1={center.x} y1={center.y} x2={center.x} y2={ZONE_HEIGHT} stroke={open || status === 'wait' ? C.amber : C.steel2} strokeWidth={2} strokeDasharray="2 8" strokeLinecap="round" />}
        {zone < LEVELS.length - 1 && <Line x1={center.x} y1={center.y} x2={center.x} y2={0} stroke={status === 'open' ? C.amber : C.steel2} strokeWidth={2} strokeDasharray="2 8" strokeLinecap="round" />}
        {open &&
          spots.map((spot, slot) => {
            const known = found.includes(ids[slot]);
            return <Line key={slot} x1={center.x} y1={center.y} x2={spot.x} y2={spot.y} stroke={known ? light : C.steel2} strokeWidth={known ? 1.6 : 1} strokeDasharray={known ? undefined : '3 6'} opacity={known ? 0.7 : 0.5} />;
          })}
        {charted && <Path d={`M${spots.map((spot) => `${spot.x.toFixed(1)} ${spot.y.toFixed(1)}`).join('L')}Z`} fill={alpha(tint, 0.1)} stroke={light} strokeWidth={1.6} opacity={0.75} />}
      </Svg>
      {status === 'here' && (
        <View pointerEvents="none" style={[styles.sweepSpot, { left: center.x - SWEEP, top: center.y - SWEEP }]}>
          <Sweep color={C.scan} />
        </View>
      )}
      <View pointerEvents="none" style={[styles.world, { left: center.x - 80, top: center.y - WORLD_SIZE / 2 }]}>
        <World zone={zone} body={body} dim={!open} />
        {!open && (
          <View style={styles.lock}>
            <LockIcon size={24} color={C.text} />
          </View>
        )}
        <View style={styles.plate}>
          <Txt style={[styles.zoneName, !open && styles.zoneOff]} numberOfLines={1}>
            {LEVELS[zone].name}
          </Txt>
          {charted ? (
            <Txt style={styles.charted}>Charted · output +{Math.round((ZONE_OUTPUT - 1) * 100)}%</Txt>
          ) : open ? (
            <View style={styles.priceLine}>
              <Txt style={styles.count}>
                {count}/{PLACES_PER_ZONE}
              </Txt>
              <EnergyIcon size={13} color={ready ? C.amber2 : '#c99a4a'} />
              <Txt style={[styles.count, { color: ready ? C.amber2 : C.textDim }]}>{price}</Txt>
            </View>
          ) : (
            <Txt style={styles.count}>{status === 'wait' ? 'Build the Antenna here' : 'Uncharted space'}</Txt>
          )}
        </View>
      </View>
      {/* Mai departe se ghicesc doar norii: acolo e ceva, dar Antena nu ajunge încă. */}
      {!open &&
        spots.map((spot, slot) => (
          <View key={slot} pointerEvents="none" style={[styles.far, { left: spot.x - PLACE_SIZE / 2, top: spot.y - PLACE_SIZE / 2 }]}>
            <FogPuff tint={tint} size={PLACE_SIZE} />
          </View>
        ))}
      {open &&
        spots.map((spot, slot) => (
          <PlaceNode key={slot} id={ids[slot]} x={spot.x} y={spot.y} found={found.includes(ids[slot])} ready={ready} selected={selected === ids[slot]} tint={tint} light={light} onSelect={onSelect} />
        ))}
    </View>
  );
});

const styles = StyleSheet.create({
  node: { position: 'absolute', width: NODE_WIDTH, alignItems: 'center' },
  picture: { width: PLACE_SIZE, height: PLACE_SIZE },
  layer: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  sign: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  far: { position: 'absolute', opacity: 0.32 },
  ring: { position: 'absolute', top: -4, left: -4, right: -4, bottom: -4, borderWidth: 2, borderRadius: PLACE_SIZE },
  flash: { ...StyleSheet.absoluteFill, borderWidth: 3, borderRadius: PLACE_SIZE },
  name: { ...display(11.5, 600), lineHeight: 13.5, marginTop: 6, textAlign: 'center', color: C.text, textShadowColor: '#04050c', textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 5 },
  world: { position: 'absolute', width: 160, alignItems: 'center' },
  lock: { position: 'absolute', top: WORLD_SIZE / 2 - 12 },
  plate: { alignItems: 'center', marginTop: -10, paddingVertical: 4, paddingHorizontal: 10, borderRadius: 10, backgroundColor: '#070a15' },
  zoneName: { ...display(14.5, 700), lineHeight: 17, color: C.text },
  zoneOff: { color: C.textDim },
  priceLine: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  count: { ...display(12.5, 600), lineHeight: 16, color: C.textDim },
  charted: { ...display(12.5, 600), lineHeight: 16, color: C.done },
  sweepSpot: { position: 'absolute', width: SWEEP * 2, height: SWEEP * 2 },
  sweep: { width: SWEEP * 2, height: SWEEP * 2 },
});
