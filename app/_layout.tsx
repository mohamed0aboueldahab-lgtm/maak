import { useFonts } from 'expo-font';
import { Stack, useRouter } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { I18nManager, Platform, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';

import { AlertProvider } from '../src/alerts/AlertCenter';
import { AppText } from '../src/components/AppText';
import { Icon } from '../src/components/Icon';
import { InstallPrompt } from '../src/components/InstallPrompt';
import { OfflineNotice } from '../src/components/OfflineNotice';
import { SettingsProvider } from '../src/settings/SettingsContext';
import { ThemeProvider, useTheme } from '../src/theme/ThemeProvider';

// اتجاه الواجهة من اليمين إلى اليسار على الجوال (يعمل بعد إعادة التشغيل الأولى).
if (Platform.OS !== 'web') {
  I18nManager.allowRTL(true);
  I18nManager.forceRTL(true);
}

SplashScreen.preventAutoHideAsync().catch(() => undefined);

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    'IBMPlexSansArabic-400': require('../assets/fonts/IBMPlexSansArabic-400.ttf'),
    'IBMPlexSansArabic-500': require('../assets/fonts/IBMPlexSansArabic-500.ttf'),
    'IBMPlexSansArabic-600': require('../assets/fonts/IBMPlexSansArabic-600.ttf'),
    'IBMPlexSansArabic-700': require('../assets/fonts/IBMPlexSansArabic-700.ttf'),
    'ReadexPro-500': require('../assets/fonts/ReadexPro-500.ttf'),
    'ReadexPro-600': require('../assets/fonts/ReadexPro-600.ttf'),
    'ReadexPro-700': require('../assets/fonts/ReadexPro-700.ttf'),
  });

  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.documentElement.lang = 'ar';
      document.documentElement.dir = 'rtl';
    }
  }, []);

  useEffect(() => {
    if (fontsLoaded) SplashScreen.hideAsync().catch(() => undefined);
  }, [fontsLoaded]);

  // لا نرسم شيئًا قبل تحميل الخطوط، حتى لا يظهر النص بخط بديل ثم يتبدّل.
  if (!fontsLoaded) return null;

  return (
    <SafeAreaProvider>
      <SettingsProvider>
        <ThemeProvider>
          <AlertProvider>
            <Shell />
          </AlertProvider>
        </ThemeProvider>
      </SettingsProvider>
    </SafeAreaProvider>
  );
}

function Shell() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  return (
    <View style={[styles.root, { backgroundColor: theme.colors.background, paddingTop: insets.top }]}>
      <StatusBar style="dark" />

      <View style={[styles.header, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
        <Pressable
          accessibilityRole="link"
          accessibilityLabel="معاك – الصفحة الرئيسية"
          onPress={() => router.push('/')}
          style={styles.brand}
        >
          <View style={[styles.logoTile, { backgroundColor: theme.colors.primary }]}>
            <Icon name="hand-heart" size={26} color={theme.colors.primaryForeground} />
          </View>
          <View>
            <AppText size={24} weight={700} display>
              معاك
            </AppText>
            <AppText size={11} weight={600} color={theme.colors.mutedForeground}>
              MA&apos;AK
            </AppText>
          </View>
        </Pressable>

        <Pressable
          accessibilityRole="link"
          accessibilityLabel="الإعدادات"
          onPress={() => router.push('/settings')}
          style={({ pressed }) => [
            styles.settingsPill,
            { borderColor: theme.colors.border, backgroundColor: theme.colors.card, opacity: pressed ? 0.8 : 1 },
          ]}
        >
          <Icon name="settings" size={20} color={theme.colors.foreground} />
          <AppText size={15} weight={600}>
            الإعدادات
          </AppText>
        </Pressable>
      </View>

      <View style={styles.body}>
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: theme.colors.background },
          }}
        />
      </View>

      <OfflineNotice />

      <InstallPrompt />

      <View style={[styles.footer, { borderColor: theme.colors.border, backgroundColor: theme.colors.card }]}>
        <AppText size={13} color={theme.colors.mutedForeground} align="center">
          «معاك» نموذج تجريبي للتواصل المساعد، وليس جهازًا طبيًا معتمدًا ولا نظام إنذار للطوارئ.
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    // اتجاه صريح حتى يكون التخطيط من اليمين لليسار على المنصات الثلاث.
    direction: 'rtl',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logoTile: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingsPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 2,
  },
  body: {
    flex: 1,
  },
  footer: {
    borderTopWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
});
