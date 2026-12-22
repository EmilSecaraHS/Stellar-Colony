// Ilustrațiile SVG se importă ca și componente (react-native-svg-transformer, vezi metro.config.js).
declare module '*.svg' {
  import type { FC } from 'react';
  import type { SvgProps } from 'react-native-svg';
  const content: FC<SvgProps>;
  export default content;
}
