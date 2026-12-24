// Ilustrația fiecărei unități, pentru meniuri. Sectorul 1, nucleul și Antena sunt desenate în SVG; fabricile
// celorlalte sectoare sunt poze ale modelelor 3D, făcute cu `node scripts/portraits.mjs` (vezi README).
import type { FC } from 'react';
import { Image, type ImageSourcePropType } from 'react-native';
import type { SvgProps } from 'react-native-svg';
import AntennaArt from '../assets/factories/antenna.svg';
import CoreArt from '../assets/factories/core.svg';
import F1Art from '../assets/factories/f1.svg';
import F2Art from '../assets/factories/f2.svg';
import F3Art from '../assets/factories/f3.svg';
import F4Art from '../assets/factories/f4.svg';
import F5Art from '../assets/factories/f5.svg';
import F6Art from '../assets/factories/f6.svg';
import F7Art from '../assets/factories/f7.svg';
import F8Art from '../assets/factories/f8.svg';
import MeteoriteArt from '../assets/factories/meteorite.svg';
import PortalArt from '../assets/factories/portal.svg';
import type { FactoryId } from '../data/balance';
import type { UnitId } from '../game/engine';

export type Art = FC<Pick<SvgProps, 'width' | 'height'>>;

const DRAWN: Record<UnitId, Art> = {
  f1: F1Art,
  f2: F2Art,
  f3: F3Art,
  f4: F4Art,
  f5: F5Art,
  f6: F6Art,
  f7: F7Art,
  f8: F8Art,
  core: CoreArt,
  antenna: AntennaArt,
};

/** O poză, folosită la fel ca un desen SVG. */
const photo = (source: ImageSourcePropType): Art =>
  function Photo({ width, height }) {
    return <Image source={source} style={{ width: Number(width), height: Number(height) }} resizeMode="contain" />;
  };

/** Sectoarele de la 2 încolo. Metro cere ca fiecare fișier să fie scris întreg aici. */
const PHOTOS: readonly Record<FactoryId, Art>[] = [
  {
    f1: photo(require('../assets/factories/sector-2/f1.png')),
    f2: photo(require('../assets/factories/sector-2/f2.png')),
    f3: photo(require('../assets/factories/sector-2/f3.png')),
    f4: photo(require('../assets/factories/sector-2/f4.png')),
    f5: photo(require('../assets/factories/sector-2/f5.png')),
    f6: photo(require('../assets/factories/sector-2/f6.png')),
    f7: photo(require('../assets/factories/sector-2/f7.png')),
    f8: photo(require('../assets/factories/sector-2/f8.png')),
  },
  {
    f1: photo(require('../assets/factories/sector-3/f1.png')),
    f2: photo(require('../assets/factories/sector-3/f2.png')),
    f3: photo(require('../assets/factories/sector-3/f3.png')),
    f4: photo(require('../assets/factories/sector-3/f4.png')),
    f5: photo(require('../assets/factories/sector-3/f5.png')),
    f6: photo(require('../assets/factories/sector-3/f6.png')),
    f7: photo(require('../assets/factories/sector-3/f7.png')),
    f8: photo(require('../assets/factories/sector-3/f8.png')),
  },
  {
    f1: photo(require('../assets/factories/sector-4/f1.png')),
    f2: photo(require('../assets/factories/sector-4/f2.png')),
    f3: photo(require('../assets/factories/sector-4/f3.png')),
    f4: photo(require('../assets/factories/sector-4/f4.png')),
    f5: photo(require('../assets/factories/sector-4/f5.png')),
    f6: photo(require('../assets/factories/sector-4/f6.png')),
    f7: photo(require('../assets/factories/sector-4/f7.png')),
    f8: photo(require('../assets/factories/sector-4/f8.png')),
  },
  {
    f1: photo(require('../assets/factories/sector-5/f1.png')),
    f2: photo(require('../assets/factories/sector-5/f2.png')),
    f3: photo(require('../assets/factories/sector-5/f3.png')),
    f4: photo(require('../assets/factories/sector-5/f4.png')),
    f5: photo(require('../assets/factories/sector-5/f5.png')),
    f6: photo(require('../assets/factories/sector-5/f6.png')),
    f7: photo(require('../assets/factories/sector-5/f7.png')),
    f8: photo(require('../assets/factories/sector-5/f8.png')),
  },
  {
    f1: photo(require('../assets/factories/sector-6/f1.png')),
    f2: photo(require('../assets/factories/sector-6/f2.png')),
    f3: photo(require('../assets/factories/sector-6/f3.png')),
    f4: photo(require('../assets/factories/sector-6/f4.png')),
    f5: photo(require('../assets/factories/sector-6/f5.png')),
    f6: photo(require('../assets/factories/sector-6/f6.png')),
    f7: photo(require('../assets/factories/sector-6/f7.png')),
    f8: photo(require('../assets/factories/sector-6/f8.png')),
  },
  {
    f1: photo(require('../assets/factories/sector-7/f1.png')),
    f2: photo(require('../assets/factories/sector-7/f2.png')),
    f3: photo(require('../assets/factories/sector-7/f3.png')),
    f4: photo(require('../assets/factories/sector-7/f4.png')),
    f5: photo(require('../assets/factories/sector-7/f5.png')),
    f6: photo(require('../assets/factories/sector-7/f6.png')),
    f7: photo(require('../assets/factories/sector-7/f7.png')),
    f8: photo(require('../assets/factories/sector-7/f8.png')),
  },
  {
    f1: photo(require('../assets/factories/sector-8/f1.png')),
    f2: photo(require('../assets/factories/sector-8/f2.png')),
    f3: photo(require('../assets/factories/sector-8/f3.png')),
    f4: photo(require('../assets/factories/sector-8/f4.png')),
    f5: photo(require('../assets/factories/sector-8/f5.png')),
    f6: photo(require('../assets/factories/sector-8/f6.png')),
    f7: photo(require('../assets/factories/sector-8/f7.png')),
    f8: photo(require('../assets/factories/sector-8/f8.png')),
  },
  {
    f1: photo(require('../assets/factories/sector-9/f1.png')),
    f2: photo(require('../assets/factories/sector-9/f2.png')),
    f3: photo(require('../assets/factories/sector-9/f3.png')),
    f4: photo(require('../assets/factories/sector-9/f4.png')),
    f5: photo(require('../assets/factories/sector-9/f5.png')),
    f6: photo(require('../assets/factories/sector-9/f6.png')),
    f7: photo(require('../assets/factories/sector-9/f7.png')),
    f8: photo(require('../assets/factories/sector-9/f8.png')),
  },
  {
    f1: photo(require('../assets/factories/sector-10/f1.png')),
    f2: photo(require('../assets/factories/sector-10/f2.png')),
    f3: photo(require('../assets/factories/sector-10/f3.png')),
    f4: photo(require('../assets/factories/sector-10/f4.png')),
    f5: photo(require('../assets/factories/sector-10/f5.png')),
    f6: photo(require('../assets/factories/sector-10/f6.png')),
    f7: photo(require('../assets/factories/sector-10/f7.png')),
    f8: photo(require('../assets/factories/sector-10/f8.png')),
  },
  {
    f1: photo(require('../assets/factories/sector-11/f1.png')),
    f2: photo(require('../assets/factories/sector-11/f2.png')),
    f3: photo(require('../assets/factories/sector-11/f3.png')),
    f4: photo(require('../assets/factories/sector-11/f4.png')),
    f5: photo(require('../assets/factories/sector-11/f5.png')),
    f6: photo(require('../assets/factories/sector-11/f6.png')),
    f7: photo(require('../assets/factories/sector-11/f7.png')),
    f8: photo(require('../assets/factories/sector-11/f8.png')),
  },
  {
    f1: photo(require('../assets/factories/sector-12/f1.png')),
    f2: photo(require('../assets/factories/sector-12/f2.png')),
    f3: photo(require('../assets/factories/sector-12/f3.png')),
    f4: photo(require('../assets/factories/sector-12/f4.png')),
    f5: photo(require('../assets/factories/sector-12/f5.png')),
    f6: photo(require('../assets/factories/sector-12/f6.png')),
    f7: photo(require('../assets/factories/sector-12/f7.png')),
    f8: photo(require('../assets/factories/sector-12/f8.png')),
  },
  {
    f1: photo(require('../assets/factories/sector-13/f1.png')),
    f2: photo(require('../assets/factories/sector-13/f2.png')),
    f3: photo(require('../assets/factories/sector-13/f3.png')),
    f4: photo(require('../assets/factories/sector-13/f4.png')),
    f5: photo(require('../assets/factories/sector-13/f5.png')),
    f6: photo(require('../assets/factories/sector-13/f6.png')),
    f7: photo(require('../assets/factories/sector-13/f7.png')),
    f8: photo(require('../assets/factories/sector-13/f8.png')),
  },
  {
    f1: photo(require('../assets/factories/sector-14/f1.png')),
    f2: photo(require('../assets/factories/sector-14/f2.png')),
    f3: photo(require('../assets/factories/sector-14/f3.png')),
    f4: photo(require('../assets/factories/sector-14/f4.png')),
    f5: photo(require('../assets/factories/sector-14/f5.png')),
    f6: photo(require('../assets/factories/sector-14/f6.png')),
    f7: photo(require('../assets/factories/sector-14/f7.png')),
    f8: photo(require('../assets/factories/sector-14/f8.png')),
  },
  {
    f1: photo(require('../assets/factories/sector-15/f1.png')),
    f2: photo(require('../assets/factories/sector-15/f2.png')),
    f3: photo(require('../assets/factories/sector-15/f3.png')),
    f4: photo(require('../assets/factories/sector-15/f4.png')),
    f5: photo(require('../assets/factories/sector-15/f5.png')),
    f6: photo(require('../assets/factories/sector-15/f6.png')),
    f7: photo(require('../assets/factories/sector-15/f7.png')),
    f8: photo(require('../assets/factories/sector-15/f8.png')),
  },
  {
    f1: photo(require('../assets/factories/sector-16/f1.png')),
    f2: photo(require('../assets/factories/sector-16/f2.png')),
    f3: photo(require('../assets/factories/sector-16/f3.png')),
    f4: photo(require('../assets/factories/sector-16/f4.png')),
    f5: photo(require('../assets/factories/sector-16/f5.png')),
    f6: photo(require('../assets/factories/sector-16/f6.png')),
    f7: photo(require('../assets/factories/sector-16/f7.png')),
    f8: photo(require('../assets/factories/sector-16/f8.png')),
  },
  {
    f1: photo(require('../assets/factories/sector-17/f1.png')),
    f2: photo(require('../assets/factories/sector-17/f2.png')),
    f3: photo(require('../assets/factories/sector-17/f3.png')),
    f4: photo(require('../assets/factories/sector-17/f4.png')),
    f5: photo(require('../assets/factories/sector-17/f5.png')),
    f6: photo(require('../assets/factories/sector-17/f6.png')),
    f7: photo(require('../assets/factories/sector-17/f7.png')),
    f8: photo(require('../assets/factories/sector-17/f8.png')),
  },
  {
    f1: photo(require('../assets/factories/sector-18/f1.png')),
    f2: photo(require('../assets/factories/sector-18/f2.png')),
    f3: photo(require('../assets/factories/sector-18/f3.png')),
    f4: photo(require('../assets/factories/sector-18/f4.png')),
    f5: photo(require('../assets/factories/sector-18/f5.png')),
    f6: photo(require('../assets/factories/sector-18/f6.png')),
    f7: photo(require('../assets/factories/sector-18/f7.png')),
    f8: photo(require('../assets/factories/sector-18/f8.png')),
  },
];

/** Ilustrația unei unități în sectorul dat (de la 0). */
export function artOf(unit: UnitId, sector: number): Art {
  const photos = unit === 'core' || unit === 'antenna' ? undefined : PHOTOS[sector - 1]?.[unit];
  return photos ?? DRAWN[unit];
}

export const METEORITE_ART: Art = MeteoriteArt;
export const PORTAL_ART: Art = PortalArt;
