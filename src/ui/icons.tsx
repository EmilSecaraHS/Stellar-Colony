// Iconițele jocului, desenate ca SVG pe o grilă de 24, cu același contur. Culoarea vine din `color` (currentColor).
import type { ReactNode } from 'react';
import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';

export interface IconProps {
  size?: number;
  color?: string;
}

function Icon({ size = 20, color = '#e9eefb', strokeWidth = 2, children }: IconProps & { strokeWidth?: number; children: ReactNode }) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      color={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </Svg>
  );
}

/** Energia Stelară: o stea cu patru raze. */
export const EnergyIcon = (props: IconProps) => (
  <Icon {...props}>
    <Path
      d="M12 2.5c.6 4.6 2.4 7.3 9.5 9.5-7.1 2.2-8.9 4.9-9.5 9.5-.6-4.6-2.4-7.3-9.5-9.5 7.1-2.2 8.9-4.9 9.5-9.5Z"
      fill="currentColor"
      strokeWidth={1.2}
    />
  </Icon>
);

/** Starlight: o scânteie cu patru raze ascuțite și două puncte lângă ea. */
export const StarlightIcon = (props: IconProps) => (
  <Icon {...props}>
    <Path d="M11 4c.7 5 2 6.9 7 8-5 1.1-6.3 3-7 8-.7-5-2-6.9-7-8 5-1.1 6.3-3 7-8Z" fill="currentColor" strokeWidth={1} />
    <Path d="M19 3.2v3M17.5 4.7h3M19.5 18.5v2" strokeWidth={1.8} />
  </Icon>
);

/** Genesis Engine: o stea în mijlocul a două inele care se încrucișează. */
export const GenesisIcon = ({ size = 20, color = '#e9eefb' }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.9} strokeLinecap="round">
    <Ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(32 12 12)" />
    <Ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(-32 12 12)" />
    <Circle cx="12" cy="12" r="2.9" fill={color} stroke="none" />
  </Svg>
);

/** Seva: o picătură cu o frunză în ea. */
export const SapIcon = (props: IconProps) => (
  <Icon {...props}>
    <Path d="M12 2.5c4 5 6.8 8.4 6.8 12a6.8 6.8 0 0 1-13.6 0c0-3.6 2.8-7 6.8-12Z" fill="currentColor" strokeWidth={1.2} />
    <Path d="M9.2 15.400c.3 1.7 1.4 2.7 3 2.9" stroke="#1d2c08" strokeWidth={1.7} />
  </Icon>
);

/** Copacul-lume: o coroană rotundă, trunchiul și rădăcinile. */
export const TreeIcon = (props: IconProps) => (
  <Icon {...props}>
    <Path d="M12 2.500c3 0 4.8 1.7 5.1 3.9 2.3.5 3.7 2.2 3.7 4.3 0 2.6-2 4.3-4.6 4.300H7.800c-2.6 0-4.6-1.7-4.6-4.3 0-2.1 1.4-3.8 3.7-4.300C7.2 4.2 9 2.5 12 2.500Z" />
    <Path d="M12 21v-9.500M12 14.500l3.2-3M12 16.500l-3-2.800M7.5 21.500c2-.2 3.5-.8 4.5-2 1 1.2 2.5 1.8 4.5 2" />
  </Icon>
);

/** Norocul: un trifoi cu patru foi. */
export const LuckIcon = (props: IconProps) => (
  <Icon {...props}>
    <Path d="M12 11.500C8 11 6.5 9 7.2 6.800c.7-2 3.4-2.2 4.8 0 1.4-2.2 4.1-2 4.8 0C17.5 9 16 11 12 11.500ZM12 11.500c-.5 4-2.5 5.5-4.7 4.8-2-.7-2.2-3.4 0-4.800M12 11.500c.5 4 2.5 5.5 4.7 4.8 2-.7 2.2-3.4 0-4.8" fill="currentColor" strokeWidth={1.2} />
    <Path d="M12 12c0 4 .8 6.5 3 9" />
  </Icon>
);

/** Floarea de aur: opt petale și un miez alb. */
export const BloomIcon = ({ size = 20 }: Pick<IconProps, 'size'>) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    {Array.from({ length: 8 }, (_, i) => (
      <Path key={i} d="M12 12C9.8 8.5 9.9 4 12 1.500c2.1 2.5 2.2 7 0 10.500Z" fill={i % 2 ? '#ffb52e' : '#ffd866'} transform={`rotate(${i * 45} 12 12)`} />
    ))}
    <Circle cx="12" cy="12" r="3.2" fill="#fff8dc" />
  </Svg>
);

export const ClockIcon = (props: IconProps) => (
  <Icon {...props}>
    <Circle cx="12" cy="12" r="8.5" />
    <Path d="M12 7.5V12l3 2" />
  </Icon>
);

export const LockIcon = (props: IconProps) => (
  <Icon {...props}>
    <Rect x="5" y="10.5" width="14" height="10" rx="2.5" />
    <Path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" />
  </Icon>
);

export const StarIcon = ({ filled, ...props }: IconProps & { filled?: boolean }) => (
  <Icon {...props} strokeWidth={1.6}>
    <Path d="m12 3.2 2.6 5.5 6 .7-4.5 4.1 1.2 6-5.3-3-5.3 3 1.2-6-4.5-4.1 6-.7Z" fill={filled ? 'currentColor' : 'none'} />
  </Icon>
);

export const ArrowUpIcon = (props: IconProps) => (
  <Icon {...props} strokeWidth={2.6}>
    <Path d="M12 19V5M6 11l6-6 6 6" />
  </Icon>
);

export const CloseIcon = (props: IconProps) => (
  <Icon {...props} strokeWidth={2.4}>
    <Path d="M6 6l12 12M18 6 6 18" />
  </Icon>
);

/** Harta sectoarelor: trei puncte legate pe un traseu. */
export const SectorsIcon = (props: IconProps) => (
  <Icon {...props}>
    <Circle cx="5.5" cy="17.5" r="2.5" />
    <Circle cx="12" cy="7" r="2.5" />
    <Circle cx="18.5" cy="15" r="2.5" />
    <Path d="M7 15.5 10.6 9M14.2 8.4l2.9 4.5" strokeDasharray="0.1 3.2" />
  </Icon>
);

/** Perkurile: un cip cu o scânteie. */
export const PerksIcon = (props: IconProps) => (
  <Icon {...props}>
    <Path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1" />
    <Circle cx="12" cy="12" r="3.2" fill="currentColor" />
  </Icon>
);

/** Agenții: un cap de robot cu antenă. */
export const AgentsIcon = (props: IconProps) => (
  <Icon {...props}>
    <Rect x="4.5" y="8" width="15" height="11.5" rx="3.5" />
    <Path d="M12 8V4.5M2 12.5v3M22 12.5v3" />
    <Path d="M9 12.8v1.6M15 12.8v1.6" strokeWidth={2.8} />
    <Circle cx="12" cy="3.5" r="1.2" fill="currentColor" />
  </Icon>
);

/** Viteza: un fulger. */
export const SpeedIcon = (props: IconProps) => (
  <Icon {...props}>
    <Path d="M13 2.5 5 13.5h6l-1 8 8-11h-6Z" fill="currentColor" strokeWidth={1.4} />
  </Icon>
);

/** Spre dreapta sau, cu `back`, spre stânga. */
export const ArrowIcon = ({ back, ...props }: IconProps & { back?: boolean }) => (
  <Icon {...props} strokeWidth={2.6}>
    <Path d={back ? 'M14.500 5.500 8 12l6.500 6.500' : 'M9.500 5.500 16 12l-6.500 6.500'} />
  </Icon>
);

/** Orașul: trei clădiri cu ferestre aprinse. */
export const CityIcon = (props: IconProps) => (
  <Icon {...props}>
    <Path d="M3 20.500v-8h5.500M15.500 9.500H21v11M8.500 20.500v-16l3.500-2 3.500 2v16M2 20.500h20" />
    <Path d="M12 7.500h.01M12 11.500h.01M12 15.500h.01M5.800 16h.01M18.300 13h.01M18.300 17h.01" strokeWidth={2.6} />
  </Icon>
);

/** Finalizat: o bifă. */
export const CheckIcon = (props: IconProps) => (
  <Icon {...props} strokeWidth={2.6}>
    <Path d="M5 12.5 10 17.5 19 7" />
  </Icon>
);

/** Meniul Info: un „i” într-un cerc. */
export const InfoIcon = (props: IconProps) => (
  <Icon {...props}>
    <Circle cx="12" cy="12" r="9" />
    <Path d="M12 11v6" />
    <Path d="M12 7.4h.01" strokeWidth={2.8} />
  </Icon>
);

/** Misiunile: un steag pe catarg. */
export const MissionsIcon = (props: IconProps) => (
  <Icon {...props}>
    <Path d="M6 21V3.5" />
    <Path d="M6 4.5h11.5l-2.6 4.2 2.6 4.3H6" fill="currentColor" fillOpacity={0.22} />
  </Icon>
);

/** Setările: două glisoare. */
export const SettingsIcon = (props: IconProps) => (
  <Icon {...props}>
    <Path d="M4 7h8.5M17.5 7H20M4 17h2.5M11.5 17H20" />
    <Circle cx="15" cy="7" r="2.5" />
    <Circle cx="9" cy="17" r="2.5" />
  </Icon>
);

/** Rotire spre stânga (în sens invers acelor de ceasornic). */
export const RotateLeftIcon = (props: IconProps) => (
  <Icon {...props}>
    <Path d="M4.5 9.5A8 8 0 1 1 5 16" />
    <Path d="M4 4.5v5h5" />
  </Icon>
);

/** Rotire spre dreapta (în sensul acelor de ceasornic). */
export const RotateRightIcon = (props: IconProps) => (
  <Icon {...props}>
    <Path d="M19.5 9.5A8 8 0 1 0 19 16" />
    <Path d="M20 4.5v5h-5" />
  </Icon>
);

/** Camera înapoi la privirea de la pornire: o busolă. */
export const CompassIcon = (props: IconProps) => (
  <Icon {...props}>
    <Circle cx="12" cy="12" r="8.5" />
    <Path d="m12 6.5 2.2 5.5L12 17.5 9.8 12Z" fill="currentColor" strokeWidth={1.2} />
  </Icon>
);

/** Star Map: ecranul unui radar, cu un loc găsit. */
export const RadarIcon = (props: IconProps) => (
  <Icon {...props}>
    <Circle cx="12" cy="12" r="9" />
    <Circle cx="12" cy="12" r="4.6" strokeWidth={1.4} opacity={0.7} />
    <Path d="M12 12 18 5.5" />
    <Circle cx="7.6" cy="8.6" r="1.5" fill="currentColor" stroke="none" />
  </Icon>
);

/** Depozitul nucleului: o ladă cu capac. */
export const StorageIcon = (props: IconProps) => (
  <Icon {...props}>
    <Path d="M4 9.5h16V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19ZM3 5h18v4.5H3ZM9.5 13.5h5" />
  </Icon>
);

/** Meteoriții: un bolovan cu coadă. */
export const RockIcon = (props: IconProps) => (
  <Icon {...props}>
    <Path d="M5 14.5 9.5 11l5 1.5 1 4.5-4 3.5-5-1ZM13 8l5.5-5M17.5 11.5 21 8.5" />
  </Icon>
);
