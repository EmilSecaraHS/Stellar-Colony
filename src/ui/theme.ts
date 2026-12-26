// Culorile, literele și mărimile interfeței: aceleași ca în theme.css din versiunea web
// (1rem de acolo = 16 puncte aici).
import type { TextStyle } from 'react-native';

export const C = {
  /** Spațiul și coca coloniei. */
  space: '#06070d',
  hull: '#0c1222',
  hull2: '#131b31',
  hull3: '#1c2642',
  steel: '#283453',
  steel2: '#3b4a73',
  text: '#e9eefb',
  textDim: '#a8b3d0',
  /** Stellar Energy și acțiunea principală. */
  amber: '#ffb547',
  amber2: '#ffd27a',
  ion: '#2a5ff5',
  ion2: '#4a7bff',
  ion3: '#1d46c4',
  danger: '#ff6b6b',
  /** Punctul roșu al unei unități noi. */
  notify: '#ff3b4e',
  /** Cardul fabricii: mov închis, cu butonul de upgrade în turcoaz închis, ca să iasă în evidență. */
  card: '#271b47',
  card2: '#1c1336',
  cardText: '#f2edff',
  cardDim: '#b9acdd',
  cardLine: '#3d2e66',
  star: '#f5b400',
  starOff: '#4e4078',
  buy: '#0f5f59',
  buyEdge: '#25a79c',
  buyPressed: '#0a4843',
  buyGlow: '#5ff2e2',
  done: '#7ee2b8',
  doneBar: '#3fcf98',
  antennaGlow: '#dfe9ff',
  portal: '#8f7bff',
  /** Starlight: moneda Genesis Engine. */
  starlight: '#8fe9ff',
  /** Seva: moneda Copacului-lume. */
  sap: '#bef264',
  /** Star Map: raza Antenei și locurile care se pot descoperi. */
  scan: '#6ec7ff',
} as const;

/** Chakra Petch, pentru cifre, titluri și butoane. Fiecare grosime e un font separat în React Native. */
export const FONT = {
  medium: 'ChakraPetch_500Medium',
  semibold: 'ChakraPetch_600SemiBold',
  bold: 'ChakraPetch_700Bold',
} as const;

type Weight = 500 | 600 | 700;
const FAMILY: Record<Weight, string> = { 500: FONT.medium, 600: FONT.semibold, 700: FONT.bold };

/** Textul în Chakra Petch, la o mărime și o grosime; cifrele au aceeași lățime (tabular). */
export const display = (size: number, weight: Weight = 700): TextStyle => ({
  fontFamily: FAMILY[weight],
  fontSize: size,
  fontVariant: ['tabular-nums'],
});

/** Textul în fontul sistemului. */
export const body = (size: number, weight: TextStyle['fontWeight'] = '400'): TextStyle => ({ fontSize: size, fontWeight: weight });

/** O culoare #rrggbb cu transparență (0–1), ca `color-mix(... transparent)` din CSS. */
export const alpha = (hex: string, amount: number) =>
  `${hex}${Math.round(Math.min(Math.max(amount, 0), 1) * 255)
    .toString(16)
    .padStart(2, '0')}`;
