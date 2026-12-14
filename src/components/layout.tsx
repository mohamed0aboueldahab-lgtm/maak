import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, View, ViewStyle } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';
import { Tone } from '../theme/tokens';
import { AppText } from './AppText';
import { Icon } from './Icon';

/** حاوية شاشة موحّدة: عرض أقصى معقول على الويب، وحشو مريح على الجوال. */
export function Screen({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[styles.content, style]}
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  );
}

/** بطاقة قسم بيضاء بعنوان اختياري. */
export function Section({
  title,
  children,
  style,
}: {
  title?: string;
  children: React.ReactNode;
  style?: ViewStyle;
}) {
  const theme = useTheme();
  return (
    <View
      style={[
        styles.section,
        {
          backgroundColor: theme.colors.card,
          borderColor: theme.colors.border,
          borderRadius: theme.radius.lg,
        },
        theme.shadow.soft,
        style,
      ]}
    >
      {title ? (
        <AppText size={20} weight={700} style={styles.sectionTitle}>
          {title}
        </AppText>
      ) : null}
      {children}
    </View>
  );
}

/** بلاطة أداة في الشاشة الرئيسية. */
export function ToolTile({
  title,
  hint,
  icon,
  tone,
  href,
  soon = false,
}: {
  title: string;
  hint: string;
  icon: string;
  tone: Tone;
  href?: string;
  soon?: boolean;
}) {
  const theme = useTheme();
  const router = useRouter();
  const toneColors = theme.tone(tone);

  return (
    <Pressable
      accessibilityRole={href ? 'link' : 'button'}
      accessibilityLabel={`${title}. ${hint}`}
      disabled={!href}
      onPress={() => {
        if (href) router.push(href as never);
      }}
      style={({ pressed }) => [
        styles.tile,
        {
          backgroundColor: soon ? theme.colors.muted : toneColors.soft,
          borderColor: 'transparent',
          borderRadius: theme.radius.xl,
          opacity: pressed ? 0.9 : 1,
          transform: [{ translateY: pressed ? 1 : 0 }],
        },
        theme.shadow.soft,
      ]}
    >
      <View
        style={[
          styles.tileIcon,
          { backgroundColor: soon ? theme.colors.border : toneColors.strong },
        ]}
      >
        <Icon name={icon} size={32} color={theme.colors.tileForeground} />
      </View>

      <View style={styles.tileBottom}>
        <View style={styles.tileText}>
          <AppText size={21} weight={700} display>
            {title}
          </AppText>
          <AppText size={15} color={theme.colors.mutedForeground}>
            {hint}
          </AppText>
          {soon ? (
            <AppText size={13} weight={600} color={theme.colors.mutedForeground}>
              قريبًا
            </AppText>
          ) : null}
        </View>
        {href ? (
          <Icon name="arrow-left" size={24} color={toneColors.strong} />
        ) : (
          <Icon name="lock" size={20} color={theme.colors.mutedForeground} />
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  content: {
    width: '100%',
    maxWidth: 900,
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 36,
    gap: 16,
  },
  section: {
    borderWidth: 1,
    padding: 18,
    gap: 14,
  },
  sectionTitle: {
    marginBottom: 2,
  },
  tile: {
    minHeight: 150,
    padding: 18,
    justifyContent: 'space-between',
    gap: 16,
  },
  tileIcon: {
    width: 58,
    height: 58,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileBottom: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
  },
  tileText: {
    flex: 1,
    gap: 4,
  },
});
