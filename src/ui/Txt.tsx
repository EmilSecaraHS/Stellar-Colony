import { Text, type TextProps } from 'react-native';
import { C } from './theme';

/**
 * Textul jocului: culoarea de bază și o limită pentru mărirea din setările de accesibilitate, ca cifrele
 * mari din HUD și din carduri să încapă în continuare. Textul nu se selectează: în browserul telefonului,
 * selecția ar întrerupe apăsarea lungă pe un buton.
 */
export function Txt({ style, ...props }: TextProps) {
  return <Text maxFontSizeMultiplier={1.3} selectable={false} {...props} style={[{ color: C.text }, style]} />;
}
