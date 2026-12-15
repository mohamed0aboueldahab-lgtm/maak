import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { AppText } from '../src/components/AppText';
import { Button } from '../src/components/Button';
import { FullscreenMessage } from '../src/components/FullscreenMessage';
import { Screen, Section } from '../src/components/layout';
import { Notice, NoticeText } from '../src/components/Notice';
import { PageHeader } from '../src/components/PageHeader';
import { QUICK_TEXTS } from '../src/data/dialects';
import { PHRASE_AUDIO_COUNT } from '../src/data/phraseAudio';
import { WORD_AUDIO_COUNT } from '../src/data/wordAudio';
import { detectLanguage, languageLabel } from '../src/lib/speech';
import { isBundledPhrase, say, stopVoice } from '../src/lib/voice';
import { rateValue, useSettings } from '../src/settings/SettingsContext';
import { useTheme } from '../src/theme/ThemeProvider';

export default function SpeakScreen() {
  const theme = useTheme();
  const { settings, update } = useSettings();
  const [text, setText] = useState('');
  const [speaking, setSpeaking] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [unsupported, setUnsupported] = useState<string[]>([]);

  const language = useMemo(() => detectLanguage(text), [text]);
  const quickMessages = QUICK_TEXTS[settings.dialect] ?? QUICK_TEXTS['ar-EG'];
  const bundled = isBundledPhrase(text, settings.dialect);

  const handleSpeak = () => {
    if (speaking) {
      stopVoice();
      setSpeaking(false);
      return;
    }
    setSpeaking(true);
    setUnsupported([]);
    say(text, {
      rate: rateValue(settings.speechRate),
      dialect: settings.dialect,
      onDone: () => setSpeaking(false),
      onUnsupported: (missing) => setUnsupported(missing),
    })
      .then((started) => {
        if (!started) setSpeaking(false);
      })
      .catch(() => setSpeaking(false));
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
          {quickMessages.map((message) => (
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
              stopVoice();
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
              stopVoice();
              setSpeaking(false);
              setUnsupported([]);
              setText('');
            }}
          />
        </View>

        {unsupported.length > 0 ? (
          <Notice title="مش هينطق الجملة كاملة">
            <NoticeText>
              الكلمات دي مش موجودة في بنك الأصوات، ومفيش صوت عربي متاح على الجهاز ينطقها:{' '}
              {unsupported.join('، ')}. عشان كده التطبيق ما نطقش الجملة، بدل ما ينطقها ناقصة أو يغيّر كلامك.
            </NoticeText>
          </Notice>
        ) : null}

        <View style={styles.metaRow}>
          <AppText size={14} color={theme.colors.mutedForeground}>
            لغة النص: {languageLabel(language)}
          </AppText>
          <AppText size={14} color={theme.colors.mutedForeground}>
            {bundled
              ? 'هذه العبارة لها تسجيل عربي كامل مضمّن داخل التطبيق.'
              : 'النص الحر يُنطق من بنك كلمات عربي مضمّن داخل التطبيق، بلا إنترنت.'}
          </AppText>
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

      <Section title="الصوت المضمّن">
        <AppText size={15} color={theme.colors.mutedForeground} style={styles.paragraph}>
          عبارات التطبيق ({PHRASE_AUDIO_COUNT} عبارة) لها تسجيل عربي كامل داخل التطبيق، والنص الحر يُنطق
          من بنك كلمات عربي ({WORD_AUDIO_COUNT} كلمة) مضمّن معه. كل ذلك يعمل دون إنترنت، وعلى أي جهاز،
          ودون أي اعتماد على صوت مثبّت في النظام.
        </AppText>
      </Section>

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
    gap: 6,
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
  paragraph: {
    lineHeight: 26,
  },
});
