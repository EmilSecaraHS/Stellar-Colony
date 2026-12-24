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
