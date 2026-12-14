import React from 'react';
import { Text, TextProps, TextStyle } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';

type AppTextProps = TextProps & {
  size?: number;
  weight?: 400 | 500 | 600 | 700;
  display?: boolean;
  color?: string;
  align?: 'left' | 'right' | 'center' | 'justify';
  /** يمنع تطبيق إعداد حجم الخط (يُستخدم لأرقام الواجهة الصغيرة فقط). */
  fixed?: boolean;
};

/**
 * كل نص في التطبيق يمر من هنا: يطبّق الخط العربي الصحيح، واتجاه الكتابة،
 * وحجم الخط المختار في الإعدادات.
 */
export function AppText({
  size = 16,
  weight = 400,
  display = false,
  color,
  align,
  fixed = false,
  style,
  children,
  ...rest
}: AppTextProps) {
  const theme = useTheme();
  const base: TextStyle = {
    fontFamily: theme.font(weight, display),
    fontSize: fixed ? size : theme.fs(size),
    color: color ?? theme.colors.foreground,
    writingDirection: 'rtl',
    textAlign: align ?? 'right',
  };
  return (
    <Text {...rest} style={[base, style]}>
      {children}
    </Text>
  );
}
