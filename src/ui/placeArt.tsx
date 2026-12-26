// Desenele locurilor de pe Star Map, pe o grilă de 64. Fiecare zonă le colorează în felul ei: `tint` e culoarea
// aprinsă a zonei, iar `light` cea deschisă; metalul și roca rămân la fel peste tot.
import type { ReactNode } from 'react';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import type { PlaceArt } from '../data/places';

const STEEL = '#8d9ab8';
const PALE = '#dbe4f8';
const DARK = '#36415f';
const DEEP = '#1a2138';
const ROCK = '#7d748f';
const ROCK_DARK = '#4d465e';

type Draw = (tint: string, light: string) => ReactNode;

const DRAW: Record<PlaceArt, Draw> = {
  // O navă ruptă în două, cu scântei între jumătăți.
  wreck: (tint, light) => (
    <G transform="rotate(-18 32 32)">
      <Path d="M5 33 11 24h17l-4 5 3 4-4 4 3 5H11Z" fill={STEEL} />
      <Path d="M11 24h17l-3 4H9Z" fill={PALE} />
      <Path d="M36 22h13l10 10-9 9H35l4-5-4-4 4-4Z" fill={STEEL} />
      <Path d="M36 22h13l5 5H38Z" fill={PALE} />
      <Path d="M44 22l5-9h5l-2 11ZM13 41l-3 8h7l4-8Z" fill={DARK} />
      <Circle cx="49" cy="33" r="3" fill={light} />
      <Path d="M13 33h8" stroke={DEEP} strokeWidth="2.4" strokeLinecap="round" />
      <Path d="M31 27l1.5 3M32 35l-1.5 4M33 31l2-1" stroke={tint} strokeWidth="2.2" strokeLinecap="round" />
    </G>
  ),
  // O stație: inelul, butucul și două panouri.
  station: (tint, light) => (
    <G transform="rotate(-14 32 32)">
      <Rect x="2" y="26" width="15" height="12" rx="1.5" fill={DARK} />
      <Rect x="47" y="26" width="15" height="12" rx="1.5" fill={DARK} />
      <Path d="M7 26v12M12 26v12M52 26v12M57 26v12M2 32h15M47 32h15" stroke={tint} strokeWidth="1.2" />
      <Path d="M17 32h30" stroke={STEEL} strokeWidth="3" />
      <Ellipse cx="32" cy="32" rx="14" ry="17" fill="none" stroke={STEEL} strokeWidth="5" />
      <Path d="M20.5 22.5C23 18 27 15 32 15s9 3 11.5 7.5" fill="none" stroke={PALE} strokeWidth="2.4" strokeLinecap="round" />
      <Circle cx="32" cy="32" r="6" fill={PALE} />
      <Circle cx="32" cy="32" r="3" fill={light} />
    </G>
  ),
  // Un far cu două raze.
  beacon: (tint, light) => (
    <G>
      <Path d="M32 17 3 7v18Z" fill={tint} opacity="0.35" />
      <Path d="M32 17 61 9v18Z" fill={light} opacity="0.45" />
      <Path d="M27 24h10l4 30H23Z" fill={PALE} />
      <Path d="M32 24h5l4 30h-9Z" fill={STEEL} />
      <Path d="M26 33h12l1 7H25Z" fill={tint} />
      <Rect x="24" y="21" width="16" height="4" rx="1.5" fill={DARK} />
      <Rect x="27" y="11" width="10" height="10" rx="3" fill={light} />
      <Path d="M26 11l6-6 6 6Z" fill={DARK} />
      <Ellipse cx="32" cy="55" rx="15" ry="4" fill={DARK} />
    </G>
  ),
  // O lună cu cratere și o umbră.
  moon: (tint, light) => (
    <G>
      <Circle cx="32" cy="32" r="27" fill={tint} opacity="0.14" />
      <Circle cx="32" cy="32" r="21" fill={light} />
      <Path d="M47 17a21 21 0 1 1-30 30c14 3 31-12 30-30Z" fill={tint} opacity="0.55" />
      <Circle cx="25" cy="24" r="5" fill={tint} opacity="0.45" />
      <Circle cx="38" cy="33" r="3.6" fill={tint} opacity="0.5" />
      <Circle cx="25" cy="39" r="3" fill={tint} opacity="0.5" />
      <Circle cx="36" cy="20" r="2" fill={tint} opacity="0.45" />
    </G>
  ),
  // O planetă cu inel.
  ringed: (tint, light) => (
    <G transform="rotate(-20 32 32)">
      <Path d="M4 32c0-5 13-9 28-9s28 4 28 9" fill="none" stroke={PALE} strokeWidth="3.4" opacity="0.65" />
      <Circle cx="32" cy="32" r="16" fill={tint} />
      <Path d="M17 26c9 3 21 3 30 0M16.5 35c9 3 22 3 31 0" stroke={light} strokeWidth="3" fill="none" opacity="0.75" />
      <Path d="M43 20.5a16 16 0 0 1-17 26.3c10-3 17-13 17-26.3Z" fill={DEEP} opacity="0.35" />
      <Path d="M4 32c0 5 13 9 28 9s28-4 28-9" fill="none" stroke={PALE} strokeWidth="3.4" />
    </G>
  ),
  // O cometă cu coada în două nuanțe.
  comet: (tint, light) => (
    <G>
      <Path d="M52 14C38 16 20 28 4 58c22-13 40-24 54-36Z" fill={tint} opacity="0.45" />
      <Path d="M50 17C40 20 27 31 16 47c16-9 30-17 40-26Z" fill={light} opacity="0.7" />
      <Circle cx="49" cy="18" r="12" fill={tint} opacity="0.35" />
      <Circle cx="49" cy="18" r="8.5" fill={light} />
      <Circle cx="47" cy="16" r="3.4" fill="#ffffff" />
    </G>
  ),
  // Un șirag de bolovani.
  rocks: (tint, light) => (
    <G>
      <Path d="M22 21l10-5 10 4 3 9-6 9-11 1-8-7Z" fill={ROCK} />
      <Path d="M22 21l10-5 10 4-8 5-9 1Z" fill={light} opacity="0.55" />
      <Path d="M28 39l11-1 6-9-11 4Z" fill={ROCK_DARK} />
      <Path d="M6 40l7-3 6 5-2 7-8 1-5-4Z" fill={ROCK} />
      <Path d="M6 40l7-3 6 5-8 1Z" fill={tint} opacity="0.7" />
      <Path d="M43 45l8-3 6 5-3 7-8 1-4-5Z" fill={ROCK} />
      <Path d="M43 45l8-3 6 5-9 1Z" fill={tint} opacity="0.7" />
      <Path d="M50 14l5-1 3 4-3 4-5-1ZM9 19l4-1 3 3-3 4-4-1ZM27 50l4-1 2 3-3 3-3-2Z" fill={STEEL} />
    </G>
  ),
  // Un nor cu stele în el.
  nebula: (tint, light) => (
    <G>
      <Path d="M9 40c-7-6-2-17 7-16 1-11 17-14 22-5 10-4 20 4 16 14 7 5 2 16-7 14-4 9-19 9-22 1-7 3-15-1-16-8Z" fill={tint} opacity="0.5" />
      <Path d="M17 40c-4-5 1-12 7-10 1-8 13-9 16-2 7-2 13 4 10 10 3 5-3 9-8 7-4 5-13 5-15-1-4 1-9 0-10-4Z" fill={light} opacity="0.5" />
      <Path d="M23 38c4-7 14-9 20-4-6-1-10 1-12 5-3 1-6 1-8-1Z" fill="#ffffff" opacity="0.45" />
      <Circle cx="24" cy="25" r="1.8" fill="#ffffff" />
      <Circle cx="43" cy="26" r="2.4" fill="#ffffff" />
      <Circle cx="33" cy="45" r="1.6" fill="#ffffff" />
      <Circle cx="50" cy="40" r="1.5" fill="#ffffff" />
    </G>
  ),
  // Un mănunchi de cristale.
  crystal: (tint, light) => (
    <G>
      <Path d="M32 5l8 12v31l-8 8-8-8V17Z" fill={tint} />
      <Path d="M32 5v51l-8-8V17Z" fill={light} />
      <Path d="M16 24l6 8v18l-5 5-7-7V31Z" fill={tint} />
      <Path d="M16 24v30l-6-6V31Z" fill={light} opacity="0.85" />
      <Path d="M48 21l6 9v18l-7 7-5-5V30Z" fill={tint} />
      <Path d="M48 21v33l-6-4V30Z" fill={light} opacity="0.85" />
      <Path d="M29 16v14" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
      <Ellipse cx="32" cy="57" rx="24" ry="3.5" fill={DARK} opacity="0.7" />
    </G>
  ),
  // O gaură neagră mică și discul ei.
  hole: (tint, light) => (
    <G transform="rotate(-16 32 32)">
      <Circle cx="32" cy="32" r="23" fill={tint} opacity="0.18" />
      <Ellipse cx="32" cy="32" rx="29" ry="8" fill="none" stroke={tint} strokeWidth="5" />
      <Circle cx="32" cy="32" r="15.5" fill={light} />
      <Circle cx="32" cy="32" r="13" fill="#05030c" />
      <Path d="M3 32c0 4.4 13 8 29 8s29-3.6 29-8" fill="none" stroke={light} strokeWidth="4" />
    </G>
  ),
  // Un pulsar: steaua, razele de la poli și două unde.
  pulsar: (tint, light) => (
    <G transform="rotate(24 32 32)">
      <Path d="M32 32 25 1h14ZM32 32l-7 31h14Z" fill={tint} opacity="0.55" />
      <Path d="M32 32 29 3h6ZM32 32l-3 29h6Z" fill={light} />
      <Ellipse cx="32" cy="32" rx="26" ry="9" fill="none" stroke={tint} strokeWidth="1.8" opacity="0.85" />
      <Ellipse cx="32" cy="32" rx="19" ry="6" fill="none" stroke={light} strokeWidth="1.6" />
      <Circle cx="32" cy="32" r="12" fill={tint} opacity="0.45" />
      <Circle cx="32" cy="32" r="8" fill={light} />
      <Circle cx="32" cy="32" r="4" fill="#ffffff" />
    </G>
  ),
  // O poartă: un inel de piatră cu lumină înăuntru.
  gate: (tint, light) => (
    <G>
      <Ellipse cx="32" cy="29" rx="17" ry="20" fill={tint} opacity="0.55" />
      <Path d="M32 13c9 3 11 11 7 18-3 5-10 5-12 1-1-4 3-7 6-5" fill="none" stroke={light} strokeWidth="2.6" strokeLinecap="round" />
      <Path d="M15 53C8 42 8 24 15 14 24 3 40 3 49 14c7 10 7 28 0 39" fill="none" stroke={STEEL} strokeWidth="6.5" strokeLinecap="round" />
      <Path d="M16 17C24 5 40 5 48 17" fill="none" stroke={PALE} strokeWidth="2.4" strokeLinecap="round" />
      <Path d="M30 4h4l2 7h-8Z" fill={light} />
      <Path d="M6 53h16l2 6H4ZM42 53h16l2 6H40Z" fill={DARK} />
    </G>
  ),
  // Coloane vechi pe o stâncă plutitoare.
  ruin: (tint, light) => (
    <G>
      <Path d="M5 43h54l-9 10-9 2-7 6-8-6-11-2Z" fill={ROCK_DARK} />
      <Path d="M5 43h54l-5 5H10Z" fill={tint} opacity="0.75" />
      <Path d="M12 18h8v25h-8ZM28 24h8v19h-8ZM44 13h8v30h-8Z" fill={PALE} />
      <Path d="M17 18h3v25h-3ZM33 24h3v19h-3ZM49 13h3v30h-3Z" fill={STEEL} />
      <Path d="M9 14h14v5H9ZM41 9h14v5H41Z" fill={light} />
      <Path d="M28 24l3-4 2 3 3-2v3Z" fill={PALE} />
      <Path d="M22 41l5 2h-7ZM39 40l4 3h-6Z" fill={light} />
    </G>
  ),
  // O lume mică, plină de flori.
  garden: (tint, light) => (
    <G>
      <Path d="M18 30C10 29 7 23 8 16c7 1 11 6 10 14ZM46 30c8-1 11-7 10-14-7 1-11 6-10 14Z" fill="#6fbf5a" />
      <Path d="M32 26V11M22 30l-4-13M42 30l4-13" stroke="#4d9a4a" strokeWidth="2.6" strokeLinecap="round" />
      <Circle cx="32" cy="42" r="18" fill="#3f8f58" />
      <Path d="M44 29a18 18 0 0 1-22 28c13 0 23-12 22-28Z" fill="#1f5a48" opacity="0.6" />
      <Path d="M17 38c5-3 9 1 13-1s8-3 12 1" stroke="#8fd87a" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <Circle cx="32" cy="10" r="6" fill={tint} />
      <Circle cx="32" cy="10" r="2.6" fill={light} />
      <Circle cx="18" cy="16" r="5" fill={light} />
      <Circle cx="18" cy="16" r="2" fill={tint} />
      <Circle cx="46" cy="16" r="5" fill={light} />
      <Circle cx="46" cy="16" r="2" fill={tint} />
    </G>
  ),
  // O balenă a spațiului, cu stele pe spate.
  whale: (tint, light) => (
    <G>
      <Path d="M4 34C6 21 20 15 33 18c9 2 14 8 17 14 1-4-1-8-5-10 6-2 10 1 11 5 2-4 6-5 8-3-1 6-4 9-9 11-2 11-14 17-28 15C15 48 3 43 4 34Z" fill={tint} />
      <Path d="M4 35c7 5 20 7 33 4-3 8-12 12-22 9C8 46 4 41 4 35Z" fill={light} />
      <Path d="M9 40l3 5M15 42l2 6M21 42.5l1 6.5" stroke={tint} strokeWidth="1.5" strokeLinecap="round" />
      <Path d="M27 40c1 7 5 11 11 12-1-6-3-10-7-13Z" fill={tint} />
      <Circle cx="14" cy="32" r="2.2" fill={DEEP} />
      <Circle cx="24" cy="25" r="1.5" fill="#ffffff" />
      <Circle cx="32" cy="23.5" r="1.2" fill="#ffffff" />
      <Circle cx="38" cy="29" r="1.6" fill="#ffffff" />
      <Path d="M20 14c-1-4-4-5-7-4M20 14c1-4 4-5 7-4" stroke={light} strokeWidth="2" fill="none" strokeLinecap="round" />
    </G>
  ),
  // Un satelit cu antenă și panouri.
  satellite: (tint, light) => (
    <G transform="rotate(-28 32 32)">
      <Rect x="1" y="25" width="18" height="14" rx="1.5" fill={DARK} />
      <Rect x="45" y="25" width="18" height="14" rx="1.5" fill={DARK} />
      <Path d="M7 25v14M13 25v14M51 25v14M57 25v14M1 32h18M45 32h18" stroke={tint} strokeWidth="1.3" />
      <Path d="M19 32h26" stroke={STEEL} strokeWidth="3" />
      <Rect x="24" y="23" width="16" height="20" rx="3" fill={PALE} />
      <Path d="M34 23h3a3 3 0 0 1 3 3v14a3 3 0 0 1-3 3h-3Z" fill={STEEL} />
      <Path d="M22 14c3 8 17 8 20 0Z" fill={light} />
      <Path d="M32 20v3M32 14V8" stroke={STEEL} strokeWidth="2.2" strokeLinecap="round" />
      <Circle cx="32" cy="7" r="2.4" fill={tint} />
    </G>
  ),
  // O capsulă cu lumină în crăpătură.
  capsule: (tint, light) => (
    <G transform="rotate(16 32 32)">
      <Rect x="15" y="6" width="34" height="52" rx="17" fill={STEEL} />
      <Path d="M32 6a17 17 0 0 1 17 17v18a17 17 0 0 1-17 17Z" fill={DARK} opacity="0.55" />
      <Path d="M15 30h34v6H15Z" fill={light} />
      <Path d="M11 31.5h42v3H11Z" fill={tint} opacity="0.55" />
      <Path d="M21 23c0-6 3-10 8-11.5" stroke={PALE} strokeWidth="3" fill="none" strokeLinecap="round" />
      <Circle cx="32" cy="45" r="4.5" fill={DEEP} />
      <Circle cx="32" cy="45" r="2.4" fill={tint} />
      <Path d="M19 56l-5 5M45 56l5 5" stroke={STEEL} strokeWidth="3.2" strokeLinecap="round" />
    </G>
  ),
  // Două stele care se rotesc una în jurul celeilalte.
  twins: (tint, light) => (
    <G>
      <Ellipse cx="32" cy="32" rx="28" ry="12" fill="none" stroke={PALE} strokeWidth="1.4" strokeDasharray="3 4" opacity="0.7" transform="rotate(-24 32 32)" />
      <Circle cx="22" cy="37" r="17" fill={tint} opacity="0.3" />
      <Circle cx="22" cy="37" r="12" fill={tint} />
      <Circle cx="18.5" cy="33.5" r="4" fill="#ffffff" opacity="0.6" />
      <Circle cx="46" cy="22" r="12" fill={light} opacity="0.3" />
      <Circle cx="46" cy="22" r="8" fill={light} />
      <Circle cx="44" cy="20" r="2.6" fill="#ffffff" />
      <Path d="M31 31c3-1 5-2.5 7-4.5" stroke={light} strokeWidth="2.6" strokeLinecap="round" />
    </G>
  ),
};

/** Desenul unui loc descoperit. */
export function PlacePicture({ art, tint, light, size }: { art: PlaceArt; tint: string; light: string; size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      {DRAW[art](tint, light)}
    </Svg>
  );
}

/** Ceața de peste un loc ascuns: un nor cu margini neregulate, în culoarea zonei. */
export function FogPuff({ tint, size }: { tint: string; size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Circle cx="32" cy="32" r="30" fill={tint} opacity="0.12" />
      <Path d="M9 41c-6-4-5-13 2-15-2-8 7-14 14-10 5-8 18-7 21 1 8-1 13 7 9 14 6 4 4 14-4 14-2 8-13 10-18 4-6 5-16 3-17-4-3 0-5-1-7-4Z" fill="#6d7ba4" opacity="0.6" />
      <Path d="M14 39c-4-4-2-10 4-11-1-7 7-11 13-7 5-6 14-3 15 3 6 0 8 7 5 11 2 6-4 9-9 7-4 5-12 4-14 0-6 3-12 1-14-3Z" fill="#a9b6da" opacity="0.45" />
      <Path d="M18 29c2-6 9-8 14-5 4-4 10-2 12 2-5-2-9-1-12 2-5-2-10-2-14 1Z" fill="#ffffff" opacity="0.35" />
      <Circle cx="32" cy="32" r="13.5" fill="#0c1222" opacity="0.82" />
    </Svg>
  );
}
