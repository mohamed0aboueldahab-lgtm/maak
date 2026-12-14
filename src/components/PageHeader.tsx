import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';
import { Tone } from '../theme/tokens';
import { AppText } from './AppText';
import { Icon } from './Icon';

type Props = {
  title: string;
  description?: string;
  icon: string;
  tone?: Tone;
  backTo?: string;
  backLabel?: string;
};

/** ترويسة موحّدة لكل شاشة: زر رجوع، أيقونة ملونة، عنوان ووصف. */
export function PageHeader({
  title,
  description,
  icon,
  tone = 'teal',
  backTo = '/',
  backLabel = 'رجوع للرئيسية',
}: Props) {
  const theme = useTheme();
  const router = useRouter();
  const toneColors = theme.tone(tone);

  return (
    <View style={styles.wrap}>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={backLabel}
        onPress={() => {
          if (router.canGoBack()) router.back();
          else router.replace(backTo as never);
        }}
        style={({ pressed }) => [
          styles.back,
          {
            backgroundColor: theme.colors.card,
            borderColor: theme.colors.border,
            opacity: pressed ? 0.8 : 1,
          },
        ]}
      >
        <Icon name="arrow-right" size={20} color={theme.colors.foreground} />
        <AppText size={16} weight={600}>
          {backLabel}
        </AppText>
      </Pressable>

      <View style={styles.titleRow}>
        <View style={[styles.iconTile, { backgroundColor: toneColors.strong }]}>
          <Icon name={icon} size={34} color={theme.colors.tileForeground} />
        </View>
        <View style={styles.titleText}>
          <AppText size={28} weight={700} display>
            {title}
          </AppText>
          {description ? (
            <AppText size={17} color={theme.colors.mutedForeground} style={styles.description}>
              {description}
            </AppText>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginBottom: 24,
    gap: 18,
  },
  back: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: 999,
    borderWidth: 2,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
  },
  iconTile: {
    width: 60,
    height: 60,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleText: {
    flex: 1,
    gap: 4,
  },
  description: {
    lineHeight: 26,
  },
});
