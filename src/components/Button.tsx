import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View, ViewStyle } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';
import { AppText } from './AppText';
import { Icon } from './Icon';

export type ButtonVariant = 'primary' | 'soft' | 'outline' | 'danger' | 'ghost' | 'accent';
export type ButtonSize = 'md' | 'xl' | 'xxl' | 'icon';

type Props = {
  label?: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: string;
  disabled?: boolean;
  busy?: boolean;
  style?: ViewStyle;
  accessibilityLabel?: string;
  fullWidth?: boolean;
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  disabled = false,
  busy = false,
  style,
  accessibilityLabel,
  fullWidth = false,
}: Props) {
  const theme = useTheme();
  const { colors } = theme;

  const background = {
    primary: colors.primary,
    soft: colors.primarySoft,
    outline: colors.card,
    danger: colors.destructiveSoft,
    ghost: 'transparent',
    accent: colors.accent,
  }[variant];

  const foreground = {
    primary: colors.primaryForeground,
    soft: colors.primary,
    outline: colors.foreground,
    danger: colors.destructive,
    ghost: colors.primary,
    accent: colors.accentForeground,
  }[variant];

  const borderColor = {
    primary: colors.primary,
    soft: colors.primarySoft,
    outline: colors.input,
    danger: colors.destructiveSoft,
    ghost: 'transparent',
    accent: colors.accent,
  }[variant];

  const minHeight = { md: 48, xl: 56, xxl: 76, icon: 48 }[size];
  const paddingHorizontal = { md: 18, xl: 22, xxl: 30, icon: 12 }[size];
  const fontSize = { md: 16, xl: 18, xxl: 22, icon: 16 }[size];
  const iconSize = { md: 20, xl: 24, xxl: 30, icon: 22 }[size];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: disabled || busy }}
      disabled={disabled || busy}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        {
          minHeight,
          paddingHorizontal,
          backgroundColor: background,
          borderColor,
          opacity: disabled ? 0.45 : pressed ? 0.85 : 1,
          borderRadius: size === 'icon' ? theme.radius.sm : theme.radius.md,
        },
        fullWidth ? styles.full : null,
        style,
      ]}
    >
      {busy ? (
        <ActivityIndicator color={foreground} />
      ) : (
        <>
          {icon ? <Icon name={icon} size={iconSize} color={foreground} /> : null}
          {label ? (
            <AppText size={fontSize} weight={600} color={foreground} align="center" numberOfLines={2}>
              {label}
            </AppText>
          ) : null}
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderWidth: 2,
    paddingVertical: 10,
  },
  full: {
    width: '100%',
  },
});
