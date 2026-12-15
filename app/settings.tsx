import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '../src/components/AppText';
import { Button } from '../src/components/Button';
import { Icon } from '../src/components/Icon';
import { Screen, Section } from '../src/components/layout';
import { Notice, NoticeText } from '../src/components/Notice';
import { PageHeader } from '../src/components/PageHeader';
import { useSettings } from '../src/settings/SettingsContext';
import { useTheme } from '../src/theme/ThemeProvider';
import { rateValue } from '../src/settings/SettingsContext';
import { say, stopVoice } from '../src/lib/voice';
import { DIALECTS, rateTextFor } from '../src/data/dialects';

const OPTIONS: { value: 'normal' | 'large' | 'xlarge'; label: string }[] = [
  { value: 'normal', label: 'عادي' },
  { value: 'large', label: 'كبير' },
  { value: 'xlarge', label: 'كبير جدًا' },
];

export default function SettingsScreen() {
  const theme = useTheme();
  const { settings, update, reset } = useSettings();

  return (
    <Screen>
      <PageHeader
        title="الإعدادات"
        description="تُحفظ اختياراتك على هذا الجهاز فقط."
        icon="settings"
        tone="sky"
      />

      <Section title="لهجة البطاقات والصوت">
        <AppText size={15} color={theme.colors.mutedForeground}>
          كل لهجة لها نصوصها المكتوبة بلهجتها وصوت من نفس البلد. اختر لهجتك، وتُطبَّق على البطاقات
          والرسائل السريعة.
        </AppText>
        <View style={styles.row}>
          {DIALECTS.map((dialect) => (
            <Choice
              key={dialect.code}
              label={dialect.label}
              selected={settings.dialect === dialect.code}
              onPress={() => update({ dialect: dialect.code })}
            />
          ))}
        </View>
        <Button
          label="اسمع اللهجة المختارة"
          icon="volume-2"
          variant="soft"
          size="md"
          onPress={() => say(rateTextFor(settings.dialect), { rate: rateValue(settings.speechRate), dialect: settings.dialect })}
        />
      </Section>

      <Section title="حجم الخط">
        <View style={styles.row}>
          {OPTIONS.map((option) => (
            <Choice
              key={option.value}
              label={option.label}
              selected={settings.textScale === option.value}
              onPress={() => update({ textScale: option.value })}
            />
          ))}
        </View>
      </Section>

      <Section title="التباين">
        <View style={styles.row}>
          <Choice
            label="ألوان هادئة"
            selected={settings.contrast === 'normal'}
            onPress={() => update({ contrast: 'normal' })}
          />
          <Choice
            label="تباين عالٍ"
            selected={settings.contrast === 'high'}
            onPress={() => update({ contrast: 'high' })}
          />
        </View>
      </Section>

      <Section title="الصوت والاهتزاز">
        <ToggleRow
          label="الاهتزاز مع التنبيهات"
          hint="يعمل على الأجهزة التي تدعم الاهتزاز."
          value={settings.vibration}
          onChange={(value) => update({ vibration: value })}
          onTest={() => {
            const { vibrate } = require('../src/lib/haptics') as typeof import('../src/lib/haptics');
            vibrate([300, 150, 300]);
          }}
        />
        <ToggleRow
          label="نغمة مع التنبيهات المرئية"
          hint="مفيدة لمن حولك أو لمن لديه بقايا سمع."
          value={settings.alertSound}
          onChange={(value) => update({ alertSound: value })}
          onTest={() => {
            const { playTone } = require('../src/lib/tone') as typeof import('../src/lib/tone');
            playTone(880, 300, 2);
          }}
        />

        <View style={styles.block}>
          <AppText size={17} weight={600} style={styles.blockLabel}>
            سرعة القراءة الصوتية
          </AppText>
          <View style={styles.row}>
            <Choice
              label="بطيئة"
              selected={settings.speechRate === 'slow'}
              onPress={() => update({ speechRate: 'slow' })}
            />
            <Choice
              label="عادية"
              selected={settings.speechRate === 'normal'}
              onPress={() => update({ speechRate: 'normal' })}
            />
          </View>
          <Button
            label="تجربة السرعة"
            icon="volume-2"
            variant="soft"
            size="md"
            onPress={() =>
              say(rateTextFor(settings.dialect), {
                rate: rateValue(settings.speechRate),
                dialect: settings.dialect,
              })
            }
          />
        </View>
      </Section>

      <Button label="استعادة الإعدادات الافتراضية" icon="rotate-ccw" variant="outline" size="xl" onPress={reset} />

      <Notice title="عن «معاك»">
        <NoticeText>
          «معاك» نموذج تجريبي للتواصل المساعد، وليس جهازًا طبيًا معتمدًا أو نظام إنذار للطوارئ. تعتمد
          ميزات الكلام والصوت على قدرات المتصفح والجهاز، وقد تختلف من جهاز لآخر.
        </NoticeText>
      </Notice>
    </Screen>
  );
}

function Choice({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      onPress={() => {
        stopVoice();
        onPress();
      }}
      style={({ pressed }) => [
        styles.choice,
        {
          borderColor: selected ? theme.colors.primary : theme.colors.border,
          backgroundColor: selected ? theme.colors.primarySoft : theme.colors.card,
          opacity: pressed ? 0.85 : 1,
          borderRadius: theme.radius.md,
        },
      ]}
    >
      <AppText size={18} weight={600} color={selected ? theme.colors.primary : theme.colors.foreground}>
        {label}
      </AppText>
    </Pressable>
  );
}

function ToggleRow({
  label,
  hint,
  value,
  onChange,
  onTest,
}: {
  label: string;
  hint: string;
  value: boolean;
  onChange: (value: boolean) => void;
  onTest: () => void;
}) {
  const theme = useTheme();
  return (
    <View style={[styles.toggleRow, { borderColor: theme.colors.border, borderRadius: theme.radius.md }]}>
      <View style={styles.toggleText}>
        <AppText size={17} weight={600}>
          {label}
        </AppText>
        <AppText size={14} color={theme.colors.mutedForeground}>
          {hint}
        </AppText>
      </View>
      <View style={styles.toggleActions}>
        <Button label="تجربة" variant="soft" size="md" onPress={onTest} disabled={!value} />
        <Pressable
          accessibilityRole="switch"
          accessibilityState={{ checked: value }}
          accessibilityLabel={label}
          hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
          onPress={() => onChange(!value)}
          style={[
            styles.switch,
            {
              backgroundColor: value ? theme.colors.primary : theme.colors.input,
            },
          ]}
        >
          <View
            style={[
              styles.knob,
              {
                backgroundColor: theme.colors.card,
                transform: [{ translateX: value ? -22 : 0 }],
              },
            ]}
          />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  choice: {
    flexGrow: 1,
    flexBasis: 150,
    minWidth: 120,
    minHeight: 56,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  block: {
    gap: 10,
  },
  blockLabel: {
    marginBottom: 2,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    borderWidth: 2,
    padding: 14,
    flexWrap: 'wrap',
  },
  toggleText: {
    flex: 1,
    minWidth: 180,
    gap: 2,
  },
  toggleActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  switch: {
    width: 56,
    height: 32,
    borderRadius: 999,
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  knob: {
    width: 26,
    height: 26,
    borderRadius: 13,
  },
});
