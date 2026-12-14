import React from 'react';
import { Image, StyleSheet, View } from 'react-native';

import { AppText } from '../src/components/AppText';
import { Screen, ToolTile } from '../src/components/layout';
import { TOOLS } from '../src/data/tools';
import { useTheme } from '../src/theme/ThemeProvider';

export default function HomeScreen() {
  const theme = useTheme();

  return (
    <Screen style={styles.screen}>
      <View
        style={[
          styles.hero,
          {
            backgroundColor: theme.colors.card,
            borderColor: theme.colors.border,
            borderRadius: theme.radius.xxl,
          },
          theme.shadow.soft,
        ]}
      >
        <View style={styles.heroText}>
          <View style={[styles.badge, { backgroundColor: theme.colors.accent }]}>
            <AppText size={15} weight={600} color={theme.colors.accentForeground}>
              أهلًا بك
            </AppText>
          </View>
          <AppText size={32} weight={700} display>
            معاك… تواصل أسهل كل يوم
          </AppText>
          <AppText size={18} color={theme.colors.mutedForeground} style={styles.heroSubtitle}>
            اختر ما تحتاجه الآن. كل قسم بخطوات بسيطة وأزرار كبيرة.
          </AppText>
        </View>
        <Image
          source={require('../assets/home-illustration.jpg')}
          accessibilityLabel="شخصان يتواصلان بسهولة باستخدام الهاتف"
          style={styles.heroImage}
          resizeMode="cover"
        />
      </View>

      <View accessibilityLabel="الأقسام الرئيسية" style={styles.grid}>
        {TOOLS.map((tool) => (
          <View key={tool.href} style={styles.cell}>
            <ToolTile
              title={tool.title}
              hint={tool.hint}
              icon={tool.icon}
              tone={tool.tone}
              href={tool.href}
            />
          </View>
        ))}

        <View style={styles.cell}>
          <ToolTile
            title="ترجمة الإشارة بالكاميرا"
            hint="أصابع لغة الإشارة الأمريكية عبر الكاميرا، ثم تُقرأ بصوت"
            icon="camera"
            tone="mint"
            soon
          />
        </View>
      </View>

      <View style={[styles.offline, { backgroundColor: theme.colors.primarySoft, borderRadius: theme.radius.lg }]}>
        <AppText size={15} weight={600} color={theme.colors.primary}>
          يعمل بدون إنترنت: الشاشات والبطاقات وفهرس القاموس محفوظة على جهازك.
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    gap: 18,
  },
  hero: {
    borderWidth: 1,
    padding: 20,
    gap: 16,
  },
  heroText: {
    gap: 10,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 999,
  },
  heroSubtitle: {
    lineHeight: 28,
  },
  heroImage: {
    width: '100%',
    height: 190,
    borderRadius: 20,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
  },
  cell: {
    flexGrow: 1,
    flexBasis: 260,
    minWidth: 240,
  },
  offline: {
    padding: 14,
  },
});
