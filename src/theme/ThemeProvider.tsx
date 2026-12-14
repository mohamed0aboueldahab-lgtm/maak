import React, { createContext, useContext, useMemo } from 'react';

import { useSettings } from '../settings/SettingsContext';
import {
  FONTS,
  highContrastPalette,
  lightPalette,
  Palette,
  RADIUS,
  SHADOW,
  TEXT_SCALE,
  toneColors,
  Tone,
} from './tokens';

type ThemeValue = {
  colors: Palette;
  /** يحوّل مقاس خط منطقي (1 = 16px) إلى مقاس مُطبَّق بعد إعداد حجم الخط. */
  fs: (size: number) => number;
  font: (weight?: 400 | 500 | 600 | 700, display?: boolean) => string;
  radius: typeof RADIUS;
  shadow: typeof SHADOW;
  tone: (tone: Tone) => { soft: string; strong: string };
  highContrast: boolean;
};

const ThemeContext = createContext<ThemeValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { settings } = useSettings();

  const value = useMemo<ThemeValue>(() => {
    const colors = settings.contrast === 'high' ? highContrastPalette : lightPalette;
    const scale = TEXT_SCALE[settings.textScale] ?? 1;
    const fs = (size: number) => Math.round(size * scale * 10) / 10;
    const font = (weight: 400 | 500 | 600 | 700 = 400, display = false) => {
      if (display) {
        const displayWeight = weight <= 500 ? FONTS.display500 : weight === 600 ? FONTS.display600 : FONTS.display700;
        return displayWeight;
      }
      switch (weight) {
        case 500:
          return FONTS.body500;
        case 600:
          return FONTS.body600;
        case 700:
          return FONTS.body700;
        default:
          return FONTS.body400;
      }
    };
    return {
      colors,
      fs,
      font,
      radius: RADIUS,
      shadow: SHADOW,
      tone: (t: Tone) => toneColors(colors, t),
      highContrast: settings.contrast === 'high',
    };
  }, [settings.contrast, settings.textScale]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
