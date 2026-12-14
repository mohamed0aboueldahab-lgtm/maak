/**
 * ألوان «معاك» — مأخوذة من التصميم الأصلي (oklch) ومحوّلة إلى sRGB
 * لأن React Native لا يدعم oklch.
 */
export type Palette = {
  background: string;
  foreground: string;
  card: string;
  primary: string;
  primaryForeground: string;
  primarySoft: string;
  secondary: string;
  secondaryForeground: string;
  muted: string;
  mutedForeground: string;
  accent: string;
  accentForeground: string;
  destructive: string;
  destructiveForeground: string;
  destructiveSoft: string;
  warning: string;
  warningForeground: string;
  warningSoft: string;
  success: string;
  successForeground: string;
  successSoft: string;
  border: string;
  input: string;
  ring: string;
  tileTeal: string;
  tileTealStrong: string;
  tileSky: string;
  tileSkyStrong: string;
  tileViolet: string;
  tileVioletStrong: string;
  tileMint: string;
  tileMintStrong: string;
  tileAmber: string;
  tileAmberStrong: string;
  tileForeground: string;
};

export const lightPalette: Palette = {
  background: '#f5fbfe',
  foreground: '#0d2131',
  card: '#ffffff',
  primary: '#007374',
  primaryForeground: '#fdfdfd',
  primarySoft: '#d2f3f0',
  secondary: '#d8f0fc',
  secondaryForeground: '#0f304a',
  muted: '#e8f2f7',
  mutedForeground: '#455868',
  accent: '#ebe5ff',
  accentForeground: '#4f3485',
  destructive: '#c51d28',
  destructiveForeground: '#fdfdfd',
  destructiveSoft: '#ffe6e3',
  warning: '#be7100',
  warningForeground: '#231103',
  warningSoft: '#ffefd1',
  success: '#187c49',
  successForeground: '#fdfdfd',
  successSoft: '#daf7e3',
  border: '#d1e1e9',
  input: '#c1d4de',
  ring: '#008384',
  tileTeal: '#d5f7f4',
  tileTealStrong: '#007a77',
  tileSky: '#dcf2ff',
  tileSkyStrong: '#196ea9',
  tileViolet: '#f0eaff',
  tileVioletStrong: '#6a4fa9',
  tileMint: '#ddf8e8',
  tileMintStrong: '#0b764d',
  tileAmber: '#ffefd1',
  tileAmberStrong: '#b46200',
  tileForeground: '#fdfdfd',
};

export const highContrastPalette: Palette = {
  ...lightPalette,
  background: '#ffffff',
  foreground: '#060606',
  card: '#ffffff',
  primary: '#004a50',
  primarySoft: '#cbf1ee',
  muted: '#eeeeee',
  mutedForeground: '#222222',
  accent: '#e6e0fd',
  accentForeground: '#370c6f',
  destructive: '#a9000c',
  warning: '#844100',
  success: '#00582c',
  border: '#222222',
  input: '#222222',
  ring: '#161616',
  tileTealStrong: '#00504f',
  tileSkyStrong: '#00457d',
  tileVioletStrong: '#4b2888',
  tileMintStrong: '#00522f',
  tileAmberStrong: '#7c3600',
};

export type Tone = 'teal' | 'sky' | 'violet' | 'mint' | 'amber';

export function toneColors(palette: Palette, tone: Tone) {
  switch (tone) {
    case 'sky':
      return { soft: palette.tileSky, strong: palette.tileSkyStrong };
    case 'violet':
      return { soft: palette.tileViolet, strong: palette.tileVioletStrong };
    case 'mint':
      return { soft: palette.tileMint, strong: palette.tileMintStrong };
    case 'amber':
      return { soft: palette.tileAmber, strong: palette.tileAmberStrong };
    case 'teal':
    default:
      return { soft: palette.tileTeal, strong: palette.tileTealStrong };
  }
}

export const TEXT_SCALE = { normal: 1, large: 1.125, xlarge: 1.28 } as const;
export type TextScale = keyof typeof TEXT_SCALE;

export const FONTS = {
  body400: 'IBMPlexSansArabic-400',
  body500: 'IBMPlexSansArabic-500',
  body600: 'IBMPlexSansArabic-600',
  body700: 'IBMPlexSansArabic-700',
  display500: 'ReadexPro-500',
  display600: 'ReadexPro-600',
  display700: 'ReadexPro-700',
};

export const RADIUS = { sm: 12, md: 16, lg: 20, xl: 24, xxl: 28, pill: 999 };

export const SHADOW = {
  soft: {
    shadowColor: '#1b3a4b',
    shadowOpacity: 0.08,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  lift: {
    shadowColor: '#1b3a4b',
    shadowOpacity: 0.16,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 12 },
    elevation: 6,
  },
};
