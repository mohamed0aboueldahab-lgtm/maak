import React from 'react';

import { AppText } from '../src/components/AppText';
import { Button } from '../src/components/Button';
import { Screen, Section } from '../src/components/layout';
import { Notice, NoticeText } from '../src/components/Notice';
import { PageHeader } from '../src/components/PageHeader';
import { useRouter } from 'expo-router';
import { useTheme } from '../src/theme/ThemeProvider';

/** شاشة الدخول: الحسابات خارج نطاق هذه النسخة. */
export default function AuthScreen() {
  const theme = useTheme();
  const router = useRouter();

  return (
    <Screen>
      <PageHeader
        title="دخول المشرف"
        description="الحسابات غير مفعّلة في هذه النسخة."
        icon="lock"
        tone="violet"
        backTo="/signs"
        backLabel="رجوع للقاموس"
      />

      <Notice tone="info" title="لماذا هذه الشاشة فارغة؟">
        <NoticeText>
          في النسخة القديمة كان الدخول يتم عبر خدمة خارجية، وكان يخدم لوحة المشرف لرفع فيديوهات القاموس.
          هذه النسخة تعمل بدون حسابات ولا خادم، والقاموس يعمل من فهرس محلي.
        </NoticeText>
      </Notice>

      <Section title="ما سيأتي مع الحسابات">
        <AppText size={16} style={{ lineHeight: 26 }}>
          • حساب للمشرف فقط، لتحديث فيديوهات القاموس.
        </AppText>
        <AppText size={16} style={{ lineHeight: 26 }}>
          • لا حاجة إلى حساب للمستخدم العادي: كل شيء يعمل على جهازه.
        </AppText>
      </Section>

      <Button label="العودة إلى الرئيسية" icon="arrow-right" variant="outline" size="xl" onPress={() => router.replace('/')} />
      <AppText size={13} color={theme.colors.mutedForeground} align="center">
        لا تُدخل كلمة مرور في هذه الشاشة: لا يوجد خادم يستقبلها.
      </AppText>
    </Screen>
  );
}
