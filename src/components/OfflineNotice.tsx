import React, { useEffect, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { AppText } from './AppText';
import { useTheme } from '../theme/ThemeProvider';

/** شريط يظهر حين ينقطع الاتصال، حتى يعرف المستخدم أن ما يراه نسخة محفوظة. */
export function OfflineNotice() {
  const theme = useTheme();
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    const update = () => setOffline(!window.navigator.onLine);
    update();
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }, []);

  if (Platform.OS !== 'web' || !offline) return null;

  return (
    <View style={[styles.wrap, { backgroundColor: theme.colors.tileAmber, borderColor: theme.colors.border }]}>
      <AppText size={14} weight={600} align="center">
        مفيش إنترنت — التطبيق شغال من النسخة المحفوظة على الجهاز.
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderTopWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
});
