import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Platform } from 'react-native';

import type { TextScale } from '../theme/tokens';
import { DEFAULT_DIALECT, DialectCode, DIALECTS } from '../data/dialects';

export type SpeechRate = 'slow' | 'normal';
export type Contrast = 'normal' | 'high';

export type Settings = {
  dialect: DialectCode;
  textScale: TextScale;
  contrast: Contrast;
  vibration: boolean;
  alertSound: boolean;
  speechRate: SpeechRate;
};

export const DEFAULT_SETTINGS: Settings = {
  dialect: DEFAULT_DIALECT,
  textScale: 'large',
  contrast: 'normal',
  vibration: true,
  alertSound: true,
  speechRate: 'normal',
};

export const SETTINGS_KEY = 'maak.settings.v1';

function sanitize(raw: unknown): Settings {
  const value = (raw ?? {}) as Partial<Settings>;
  const dialect = DIALECTS.some((item) => item.code === value.dialect)
    ? (value.dialect as DialectCode)
    : DEFAULT_DIALECT;
  return {
    dialect,
    textScale:
      value.textScale === 'normal' || value.textScale === 'large' || value.textScale === 'xlarge'
        ? value.textScale
        : DEFAULT_SETTINGS.textScale,
    contrast: value.contrast === 'high' ? 'high' : 'normal',
    vibration: typeof value.vibration === 'boolean' ? value.vibration : DEFAULT_SETTINGS.vibration,
    alertSound: typeof value.alertSound === 'boolean' ? value.alertSound : DEFAULT_SETTINGS.alertSound,
    speechRate: value.speechRate === 'slow' ? 'slow' : 'normal',
  };
}

/**
 * قراءة متزامنة على الويب فقط، حتى تُطبَّق الإعدادات قبل أول رسم للشاشة
 * ولا يرى المستخدم وميضًا ثم تغيّرًا في حجم الخط.
 */
function readSyncWeb(): Settings | null {
  if (Platform.OS !== 'web') return null;
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return null;
    return sanitize(JSON.parse(raw));
  } catch {
    return null;
  }
}

type SettingsContextValue = {
  settings: Settings;
  ready: boolean;
  update: (patch: Partial<Settings>) => void;
  reset: () => void;
};

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const initial = useRef<Settings>(readSyncWeb() ?? DEFAULT_SETTINGS);
  const [settings, setSettings] = useState<Settings>(initial.current);
  const [ready, setReady] = useState<boolean>(Platform.OS === 'web');

  useEffect(() => {
    if (Platform.OS === 'web') {
      setReady(true);
      return;
    }
    let alive = true;
    AsyncStorage.getItem(SETTINGS_KEY)
      .then((raw) => {
        if (!alive) return;
        if (raw) {
          try {
            setSettings(sanitize(JSON.parse(raw)));
          } catch {
            // تجاهل قيمة تالفة والعودة إلى الافتراضي
          }
        }
      })
      .finally(() => {
        if (alive) setReady(true);
      });
    return () => {
      alive = false;
    };
  }, []);

  const persist = useCallback((next: Settings) => {
    AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(next)).catch(() => {
      // الحفظ على الجهاز قد يفشل في التصفح الخاص؛ لا نُسقط التطبيق بسببه
    });
  }, []);

  const update = useCallback(
    (patch: Partial<Settings>) => {
      setSettings((current) => {
        const next = sanitize({ ...current, ...patch });
        persist(next);
        return next;
      });
    },
    [persist],
  );

  const reset = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
    persist(DEFAULT_SETTINGS);
  }, [persist]);

  const value = useMemo(
    () => ({ settings, ready, update, reset }),
    [settings, ready, update, reset],
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used inside SettingsProvider');
  return ctx;
}

/** معدّل سرعة القراءة الصوتية الموافق للإعداد. */
export function rateValue(rate: SpeechRate): number {
  return rate === 'slow' ? 0.75 : 1;
}
