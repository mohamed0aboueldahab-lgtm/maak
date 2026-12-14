import React, { useEffect, useMemo, useState } from 'react';
import { Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { AppText } from '../src/components/AppText';
import { Button } from '../src/components/Button';
import { FullscreenMessage } from '../src/components/FullscreenMessage';
import { Screen, Section } from '../src/components/layout';
import { Notice, NoticeText } from '../src/components/Notice';
import { PageHeader } from '../src/components/PageHeader';
import { QUICK_MESSAGES } from '../src/data/phrases';
import { detectLanguage, languageLabel, loadVoices, speak, stopSpeaking, VoiceInfo, voicesForLanguage } from '../src/lib/speech';
import { rateValue, useSettings } from '../src/settings/SettingsContext';
import { useTheme } from '../src/theme/ThemeProvider';

export default function SpeakScreen() {
  const theme = useTheme();
  const { settings, update } = useSettings();
  const [text, setText] = useState('');
  const [speaking, setSpeaking] = useState(false);
  const [voices, setVoices] = useState<VoiceInfo[]>([]);
  const [voicesLoaded, setVoicesLoaded] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    let alive = true;
    loadVoices().then((list) => {
      if (!alive) return;
      setVoices(list);
      setVoicesLoaded(true);
    });
    return () => {
      alive = false;
      stopSpeaking();
    };
  }, []);

  const language = useMemo(() => detectLanguage(text), [text]);
  const matchingVoices = useMemo(() => voicesForLanguage(voices, language), [voices, language]);
  const hasVoiceForLanguage = matchingVoices.length > 0;

  const handleSpeak = () => {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    setSpeaking(true);
    speak(text, {
      rate: rateValue(settings.speechRate),
      language,
      onDone: () => setSpeaking(false),
      onError: () => setSpeaking(false),
    }).then((started) => {
      if (!started) setSpeaking(false);
    });
  };

  return (
    <Screen>
      <PageHeader
        title="اكتب وتحدث"
        description="اكتب ما تريد قوله، ثم اضغط «اقرأ بصوت عالٍ» ليسمعه الشخص الذي أمامك."
        icon="keyboard"
        tone="sky"
      />

      <Section title="رسائل سريعة">
        <View style={styles.quickGrid}>
          {QUICK_MESSAGES.map((message) => (
            <Pressable
              key={message}
              onPress={() => setText(message)}
              style={({ pressed }) => [
                styles.quickChip,
                {
                  backgroundColor: theme.colors.tileSky,
                  borderColor: theme.colors.tileSkyStrong,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
            >
              <AppText size={17} weight={600}>
                {message}
              </AppText>
            </Pressable>
          ))}
        </View>
        <AppText size={14} color={theme.colors.mutedForeground}>
          اضغط على أي رسالة لتظهر في المربع، ويمكنك تعديلها.
        </AppText>
      </Section>

      <Section title="رسالتك">
        <TextInput
          value={text}
          onChangeText={setText}
          multiline
          numberOfLines={4}
          placeholder="اكتب رسالتك هنا…"
          placeholderTextColor={theme.colors.mutedForeground}
          style={[
            styles.input,
            {
              borderColor: theme.colors.input,
              backgroundColor: theme.colors.background,
              color: theme.colors.foreground,
              fontFamily: theme.font(600, true),
              fontSize: theme.fs(24),
              borderRadius: theme.radius.md,
              textAlign: 'right',
              writingDirection: 'rtl',
            },
          ]}
        />

        <View style={styles.actions}>
          <Button
            label={speaking ? 'إيقاف القراءة' : 'اقرأ بصوت عالٍ'}
            icon={speaking ? 'square' : 'volume-2'}
            variant={speaking ? 'danger' : 'primary'}
            size="xxl"
            disabled={!text.trim()}
            onPress={handleSpeak}
          />
          <Button
            label="اعرض بخط كبير"
            icon="maximize-2"
            variant="soft"
            size="xl"
            disabled={!text.trim()}
            onPress={() => {
              stopSpeaking();
              setSpeaking(false);
              setFullscreen(true);
            }}
          />
          <Button
            label="مسح"
            icon="trash-2"
            variant="danger"
            size="xl"
            disabled={!text}
            onPress={() => {
              stopSpeaking();
              setSpeaking(false);
              setText('');
            }}
          />
        </View>

        <View style={styles.metaRow}>
          <AppText size={14} color={theme.colors.mutedForeground}>
            لغة النص: {languageLabel(language)}
          </AppText>
          {matchingVoices.length > 1 ? (
            <AppText size={14} color={theme.colors.mutedForeground}>
              الأصوات المتاحة لهذه اللغة: {matchingVoices.length}
            </AppText>
          ) : null}
        </View>

        <View style={styles.rateRow}>
          <AppText size={15} weight={600}>
            سرعة القراءة
          </AppText>
          <Button
            label="بطيئة"
            variant={settings.speechRate === 'slow' ? 'primary' : 'outline'}
            size="md"
            onPress={() => update({ speechRate: 'slow' })}
          />
          <Button
            label="عادية"
            variant={settings.speechRate === 'normal' ? 'primary' : 'outline'}
            size="md"
            onPress={() => update({ speechRate: 'normal' })}
          />
        </View>
      </Section>

      {voicesLoaded && !hasVoiceForLanguage && text.trim() ? (
        <Notice tone="warning" title={`لا يوجد صوت ${languageLabel(language)} على هذا الجهاز`}>
          <NoticeText>
            {Platform.OS === 'web'
              ? 'أضف اللغة من إعدادات الجهاز (اللغة / تحويل النص إلى كلام) ثم أعد فتح الصفحة. يمكنك الآن استخدام «اعرض بخط كبير».'
              : 'أضف حزمة الصوت من إعدادات الجهاز ثم أعد فتح التطبيق. يمكنك الآن استخدام «اعرض بخط كبير».'}
          </NoticeText>
        </Notice>
      ) : null}

      {voicesLoaded && !voices.length ? (
        <Notice title="جارٍ تحميل الأصوات… إن لم يظهر صوت فجهازك لا يحتوي أصواتًا مثبتة." />
      ) : null}

      <FullscreenMessage visible={fullscreen} text={text} onClose={() => setFullscreen(false)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  quickChip: {
    borderWidth: 2,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    minHeight: 56,
    justifyContent: 'center',
  },
  input: {
    minHeight: 120,
    borderWidth: 2,
    padding: 14,
    lineHeight: 40,
    textAlignVertical: 'top',
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
  },
  rateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: '#e6eef3',
    paddingTop: 12,
  },
});
