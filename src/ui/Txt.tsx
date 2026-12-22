import { Text, type TextProps } from 'react-native';
import { C } from './theme';

/**
 * Textul jocului: culoarea de bază și o limită pentru mărirea din setările de accesibilitate, ca cifrele
 * mari din HUD și din carduri să încapă în continuare.
 */
export function Txt({ style, ...props }: TextProps) {
  return <Text maxFontSizeMultiplier={1.3} {...props} style={[{ color: C.text }, style]} />;
}
