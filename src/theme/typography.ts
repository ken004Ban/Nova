import { TextStyle, Platform } from 'react-native';

const dmSans = 'DMSans_400Regular';
const dmSansMedium = 'DMSans_500Medium';
const dmSansBold = 'DMSans_700Bold';
const dmSerif = 'DMSerifDisplay_400Regular';

export const FONTS: Record<string, TextStyle> = {
  heading1: {
    fontFamily: dmSerif,
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.3,
  },
  heading2: {
    fontFamily: dmSansBold,
    fontSize: 20,
    lineHeight: 26,
    letterSpacing: -0.2,
  },
  body: {
    fontFamily: dmSans,
    fontSize: 15,
    lineHeight: 22,
  },
  bodySmall: {
    fontFamily: dmSans,
    fontSize: 13,
    lineHeight: 18,
  },
  label: {
    fontFamily: dmSansMedium,
    fontSize: 14,
    lineHeight: 18,
    letterSpacing: 0.2,
  },
  labelSmall: {
    fontFamily: dmSansMedium,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.3,
  },
  mono: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 12,
    lineHeight: 16,
  },
};
