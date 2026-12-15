import React, { useEffect, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { AppText } from './AppText';
import { Button } from './Button';
import { useTheme } from '../theme/ThemeProvider';

type InstallEvent = Event & {
  prompt: () => Promise<void>;
  userChoice?: Promise<{ outcome: 'accepted' | 'dismissed' }>;
};

const DISMISS_KEY = 'maak.install.dismissed';

/**
 * شريط تثبيت التطبيق على الشاشة الرئيسية — يعمل على الويب فقط،
 * ويظهر حين يعرض كروم إمكانية التثبيت (beforeinstallprompt).
 */
export function InstallPrompt() {
  const theme = useTheme();
  const [event, setEvent] = useState<InstallEvent | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;

    const media = window.matchMedia ? window.matchMedia('(display-mode: standalone)') : null;
    if (media && media.matches) return;
    try {
      if (window.localStorage.getItem(DISMISS_KEY) === '1') return;
    } catch {
      // لا تخزين متاح: نكمل بلا تذكّر الإخفاء.
    }

    const onPrompt = (raw: Event) => {
      raw.preventDefault();
      setEvent(raw as InstallEvent);
      setVisible(true);
    };
    const onInstalled = () => setVisible(false);

    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  if (Platform.OS !== 'web' || !visible || !event) return null;

  const dismiss = () => {
    setVisible(false);
    try {
      window.localStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // تجاهل
    }
  };

  const install = async () => {
    try {
      await event.prompt();
      const choice = await event.userChoice;
      if (choice?.outcome === 'accepted') setVisible(false);
    } catch {
      dismiss();
    }
  };

  return (
    <View
      style={[
        styles.wrap,
        { borderColor: theme.colors.border, backgroundColor: theme.colors.primarySoft },
      ]}
    >
      <AppText size={14} weight={600} style={styles.text}>
        أضف «معاك» إلى الشاشة الرئيسية ليفتح ويعمل بدون إنترنت.
      </AppText>
      <View style={styles.actions}>
        <Button label="إضافة" size="md" onPress={install} />
        <Button label="لاحقًا" size="md" variant="ghost" onPress={dismiss} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderTopWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
  },
  text: {
    lineHeight: 22,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
});
