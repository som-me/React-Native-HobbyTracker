/**
 * Red • Black • White theme
 * Bold, modern, high-contrast
 */

const tintColorLight = '#C1121F';   // Deep crimson red
const tintColorDark = '#EF4444';    // Softer red for dark mode

export const Colors = {
  light: {
    text: '#0A0A0A',                // Near-black text
    background: '#FFFFFF',          // Pure white
    tint: tintColorLight,
    icon: '#4B5563',                // Neutral gray
    tabIconDefault: '#9CA3AF',
    tabIconSelected: tintColorLight,
  },
  dark: {
    text: '#FFFFFF',                // Pure white text
    background: '#0B0B0B',           // True black (slightly lifted)
    tint: tintColorDark,
    icon: '#9CA3AF',
    tabIconDefault: '#6B7280',
    tabIconSelected: tintColorDark,
  },
};
