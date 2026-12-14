import React from 'react';
import { Linking, StyleSheet, View } from 'react-native';

import { AppText } from '../src/components/AppText';
import { Button } from '../src/components/Button';
import { Screen, Section } from '../src/components/layout';
import { Notice, NoticeText } from '../src/components/Notice';
import { PageHeader } from '../src/components/PageHeader';
import { SIGN_LICENCES } from '../src/data/signLicences';
import { totalVideoCount } from '../src/data/signs';
import { useTheme } from '../src/theme/ThemeProvider';

/** شاشة التراخيص: كل فيديو داخل التطبيق له سطر هنا. */
export default function LicensesScreen() {
  const theme = useTheme();

  return (
    <Screen>
      <PageHeader
        title="الترخيص والمصادر"
        description="كل فيديو في القاموس، ومن أين جاء، وبأي ترخيص."
        icon="shield-check"
        tone="mint"
      />

      <Notice tone="success" title="٥ مقاطع مرخّصة داخل التطبيق">
        <NoticeText>
          الفيديوهات تأتي من مجموعات بيانات منشورة بترخيص CC BY 4.0، أي أن الاستخدام التجاري مسموح مع ذكر
          المصدر. نذكر المصدر هنا وداخل شاشة كل إشارة.
        </NoticeText>
      </Notice>

      {SIGN_LICENCES.map((licence) => (
        <Section key={licence.id} title={licence.dataset}>
          <View style={styles.rows}>
            <Row label="المؤلفون" value={licence.authors} />
            <Row label="الجهة" value={`${licence.institution} — ${licence.year}`} />
            <Row label="الترخيص" value={licence.licence} />
            <Row label="DOI" value={licence.doi} />
            <Row label="استُخدم في" value={licence.usedFor} />
            <Row label="ما غيّرناه" value={licence.changes} />
          </View>

          <View style={styles.actions}>
            <Button
              label="صفحة الترخيص"
              icon="file-text"
              variant="outline"
              size="md"
              onPress={() => Linking.openURL(licence.licenceUrl)}
            />
            <Button
              label="صفحة المصدر"
              icon="wifi"
              variant="soft"
              size="md"
              onPress={() => Linking.openURL(licence.sourceUrl)}
            />
          </View>
        </Section>
      ))}

      <Section title="ما لا تجده هنا">
        <AppText size={15} color={theme.colors.mutedForeground} style={styles.paragraph}>
          فيديوهات النسخة القديمة (SignCon) ليست في التطبيق: لا ترخيص منشور لها، وقد تكون بلغة إشارة غير
          مصرية. ولم تُضف أي إشارة مولّدة بالذكاء الاصطناعي، لأن دقة تفاصيل اليد والحركة لا تُضمن.
        </AppText>
        <AppText size={15} color={theme.colors.mutedForeground} style={styles.paragraph}>
          بقية عناصر الفهرس (الحروف والأرقام والكلمات الأخرى) تظهر كعناصر بلا فيديو حتى تُسوّى الحقوق أو
          تُصوّر إشاراتها.
        </AppText>
      </Section>
    </Screen>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  const theme = useTheme();
  const latin = /^[A-Za-z0-9]/.test(value);
  return (
    <View style={styles.row}>
      <AppText size={14} weight={700} color={theme.colors.mutedForeground} style={styles.rowLabel}>
        {label}
      </AppText>
      <AppText
        size={15}
        style={[styles.rowValue, latin ? styles.ltrText : null]}
      >
        {value}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  rows: {
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
    flexWrap: 'wrap',
  },
  rowLabel: {
    minWidth: 90,
  },
  rowValue: {
    flex: 1,
    minWidth: 180,
    lineHeight: 24,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  paragraph: {
    lineHeight: 26,
  },
  ltrText: {
    writingDirection: 'ltr',
    textAlign: 'left',
  },
});
