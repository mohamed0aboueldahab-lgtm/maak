import React from 'react';

import { Screen, Section } from '../src/components/layout';
import { Notice, NoticeText } from '../src/components/Notice';
import { PageHeader } from '../src/components/PageHeader';
import { AppText } from '../src/components/AppText';
import { useTheme } from '../src/theme/ThemeProvider';
import { DEVICE_SERVICE_STATUS } from '../src/services/devices';
import { PUSH_STATUS } from '../src/services/push';

/**
 * لوحة المشرف: إدارة فيديوهات القاموس تحتاج حسابات ورفع ملفات وتخزينًا،
 * وكلها خارج نطاق هذه النسخة. الشاشة موجودة وتشرح ذلك بصراحة بدل أن تختفي.
 */
export default function AdminScreen() {
  const theme = useTheme();
  return (
    <Screen>
      <PageHeader
        title="لوحة المشرف"
        description="إدارة فيديوهات لغة الإشارة"
        icon="shield-check"
        tone="mint"
      />

      <Notice tone="warning" title="غير مفعّلة في هذه النسخة">
        <NoticeText>
          لوحة المشرف تحتاج تسجيل دخول وحسابات ورفع ملفات وتخزينًا — وكلها خارج نطاق هذه المرحلة.
          الفهرس محلي الآن، ورفع الفيديوهات سيعود مع الخادم.
        </NoticeText>
      </Notice>

      <Section title="ما الذي ستعمله عند التفعيل">
        <AppText size={16} style={{ lineHeight: 26 }}>
          • رفع فيديو لكل عنصر من عناصر القاموس (٥٧ عنصرًا).
        </AppText>
        <AppText size={16} style={{ lineHeight: 26 }}>
          • استبدال رابط الفيديو دون إعادة بناء التطبيق.
        </AppText>
        <AppText size={16} style={{ lineHeight: 26 }}>
          • صلاحيات: المشرف فقط من يرفع أو يحذف.
        </AppText>
      </Section>

      <Section title="حالة الخدمات">
        <AppText size={16} color={theme.colors.mutedForeground}>
          ربط الأجهزة: {DEVICE_SERVICE_STATUS.implemented ? 'مفعّل' : 'غير مفعّل'} — {DEVICE_SERVICE_STATUS.note}
        </AppText>
        <AppText size={16} color={theme.colors.mutedForeground}>
          الإشعارات: {PUSH_STATUS.implemented ? 'مفعّلة' : 'غير مفعّلة'} — تحتاج خدمة إشعارات ونقطة وصول
          واحدة.
        </AppText>
      </Section>
    </Screen>
  );
}
