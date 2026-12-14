import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';
import { AppText } from './AppText';
import { Icon } from './Icon';

export type NoticeTone = 'info' | 'warning' | 'error' | 'success';

type Props = {
  tone?: NoticeTone;
  title?: string;
  children?: React.ReactNode;
  style?: ViewStyle;
};

const ICONS: Record<NoticeTone, string> = {
  info: 'info',
  warning: 'triangle-alert',
  error: 'circle-x',
  success: 'circle-check',
};

export function Notice({ tone = 'info', title, children, style }: Props) {
  const theme = useTheme();
  const { colors } = theme;

  const background = {
    info: colors.secondary,
    warning: colors.warningSoft,
    error: colors.destructiveSoft,
    success: colors.successSoft,
  }[tone];

  const accent = {
    info: colors.tileSkyStrong,
    warning: colors.warning,
    error: colors.destructive,
    success: colors.success,
  }[tone];

  return (
    <View
      accessibilityRole={tone === 'error' || tone === 'warning' ? 'alert' : 'summary'}
      style={[
        styles.wrap,
        { backgroundColor: background, borderColor: accent, borderRadius: theme.radius.md },
        style,
      ]}
    >
      <Icon name={ICONS[tone]} size={24} color={accent} />
      <View style={styles.body}>
        {title ? (
          <AppText size={18} weight={700}>
            {title}
          </AppText>
        ) : null}
        {children ? <View style={styles.content}>{children}</View> : null}
      </View>
    </View>
  );
}

/** فقرة نصية داخل تنبيه. */
export function NoticeText({ children }: { children: React.ReactNode }) {
  const theme = useTheme();
  return (
    <AppText size={15} color={theme.colors.foreground} style={{ lineHeight: 24 }}>
      {children}
    </AppText>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    gap: 12,
    borderWidth: 2,
    padding: 16,
  },
  body: {
    flex: 1,
    gap: 4,
  },
  content: {
    gap: 6,
  },
});
