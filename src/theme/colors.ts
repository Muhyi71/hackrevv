// NextStop Brand Colors - Dark Professional Theme
// Color Palette: Near Black, Deep Slate, Dark Gray

export const theme = {
  // Primary Brand Colors
  primary: {
    nearBlack: '#1C1E26',         // Near Black (main background)
    deepSlate: '#272A33',         // Deep Slate (cards/surfaces)
    darkGray: '#3C404B',          // Dark Gray (inputs/disabled)
    accent: '#6C63FF',            // Purple accent for highlights
    accentLight: '#8B85FF',       // Light purple for hover states
  },

  // Semantic Colors
  success: {
    light: '#4ADE80',
    DEFAULT: '#22C55E',
    dark: '#16A34A',
  },

  warning: {
    light: '#FBBF24',
    DEFAULT: '#F59E0B',
    dark: '#D97706',
  },

  danger: {
    light: '#F87171',
    DEFAULT: '#EF4444',
    dark: '#DC2626',
  },

  info: {
    light: '#60A5FA',
    DEFAULT: '#3B82F6',
    dark: '#2563EB',
  },

  // Neutral Colors
  neutral: {
    50: '#F8FAFC',
    100: '#F1F5F9',
    200: '#E2E8F0',
    300: '#CBD5E1',
    400: '#94A3B8',
    500: '#64748B',
    600: '#475569',
    700: '#334155',
    800: '#1E293B',
    900: '#0F172A',
  },

  // Gradients
  gradients: {
    primary: 'linear-gradient(135deg, #6C63FF 0%, #8B85FF 100%)',
    secondary: 'linear-gradient(135deg, #272A33 0%, #1C1E26 100%)',
    accent: 'linear-gradient(135deg, #6C63FF 0%, #3B82F6 100%)',
    dark: 'linear-gradient(135deg, #1C1E26 0%, #272A33 100%)',
  },
};

// Helper function to get gradient string
export const getGradient = (type: keyof typeof theme.gradients) => theme.gradients[type];

// Role-specific colors
export const roleColors = {
  commuter: {
    primary: theme.primary.accent,
    gradient: theme.gradients.primary,
  },
  conductor: {
    primary: theme.primary.accentLight,
    gradient: theme.gradients.accent,
  },
  authority: {
    primary: theme.primary.accent,
    gradient: theme.gradients.primary,
  },
};
