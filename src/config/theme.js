/**
 * ArogyaAI Design System
 * ----------------------
 * Colour palette and typography tuned for low-literacy, rural users on
 * low-end Android devices:
 *  - Primary health green  : #2E7D32
 *  - Trust blue            : #1565C0
 *  - High contrast surfaces for outdoor / sunlight readability.
 *  - Minimum body font 18sp, large touch targets (>=48dp) handled in components.
 */

export const COLORS = {
  primary: '#2E7D32', // health green
  primaryDark: '#1B5E20',
  primaryLight: '#A5D6A7',
  secondary: '#1565C0', // trust blue
  secondaryDark: '#0D47A1',
  secondaryLight: '#90CAF9',
  background: '#FFFFFF',
  surface: '#F5F7F5',
  error: '#C62828',
  warning: '#EF6C00',
  success: '#2E7D32',
  text: '#1A1A1A',
  textSecondary: '#5A5A5A',
  disabled: '#BDBDBD',
  white: '#FFFFFF',
  black: '#000000',

  // Risk classification colours
  lowRisk: '#2E7D32',
  mediumRisk: '#EF6C00',
  highRisk: '#C62828',

  // Health centre marker colours
  phc: '#2E7D32',
  chc: '#1565C0',
  districtHospital: '#6A1B9A',
  asha: '#00897B',
};

export const FONTS = {
  // Minimum readable body text 18sp (Android sp units map to RN fontSize).
  regular: 'Roboto',
  bold: 'Roboto-Bold',
  sizes: {
    body: 18,
    bodyLarge: 20,
    title: 24,
    heading: 28,
    display: 34,
    caption: 16,
    button: 20,
  },
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

// Minimum touch target per Material accessibility guidance.
export const TOUCH_TARGET = 48;

export const THEME = {
  ...require('react-native-paper').DefaultTheme,
  colors: {
    ...require('react-native-paper').DefaultTheme.colors,
    primary: COLORS.primary,
    accent: COLORS.secondary,
    background: COLORS.background,
    surface: COLORS.surface,
    text: COLORS.text,
    error: COLORS.error,
    placeholder: COLORS.textSecondary,
  },
  fonts: {
    ...require('react-native-paper').DefaultTheme.fonts,
    regular: { ...require('react-native-paper').DefaultTheme.fonts.regular, fontSize: FONTS.sizes.body },
  },
};

export default THEME;
