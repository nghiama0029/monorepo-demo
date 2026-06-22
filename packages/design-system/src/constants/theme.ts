export const THEMES = {
  LIGHT: {
    primaryColor: '#0052cc',
    blackPrimary: '#1a1a1a',
    grayPrimary: '#f4f5f7',
    yellowPrimary: '#ffe148',
  },
  DARK: {
    primaryColor: '#2684ff',
    blackPrimary: '#ffffff',
    grayPrimary: '#2d3748',
    yellowPrimary: '#ffd700',
  },
} as const;

export type ThemeType = keyof typeof THEMES;
