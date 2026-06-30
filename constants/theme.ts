import { Platform } from 'react-native';

export const colors = {
  background: '#071110',
  backgroundLight: '#f5f8f7',
  surface: '#0d1817',
  surfaceAlt: '#121f1e',
  card: '#152321',
  cardLight: '#ffffff',
  border: '#263835',
  borderLight: '#d9e4e1',
  text: '#f4fff9',
  textDark: '#10201d',
  muted: '#9db1ad',
  mutedDark: '#61736f',
  accent: '#31f58e',
  accentSoft: '#143526',
  accentBlue: '#43b9ff',
  danger: '#ff6675',
  warning: '#f9c74f',
  success: '#2fd37a',
  purple: '#b28cff',
  white: '#ffffff',
  black: '#050807',
};

export const spacing = {
  xs: 6,
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  xxl: 32,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 18,
  pill: 999,
};

export const typography = {
  h1: 34,
  h2: 26,
  h3: 20,
  body: 16,
  small: 13,
  tiny: 11,
};

export const shadow = Platform.select({
  ios: {
    shadowColor: '#000',
    shadowOpacity: 0.22,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 10 },
  },
  android: { elevation: 3 },
  default: {},
});
