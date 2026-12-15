import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { AppText } from '../src/components/AppText';
import { Button } from '../src/components/Button';
import { Screen } from '../src/components/layout';
import { Notice, NoticeText } from '../src/components/Notice';
import { PageHeader } from '../src/components/PageHeader';
import { createRecognizer, isOffline, isSecureContext, OFFLINE_RECOGNITION_ERROR, recognitionSupported, Recognizer } from '../src/lib/speechRecognition';
import { say, stopVoice } from '../src/lib/voice';
import { QUICK_TEXTS } from '../src/data/dialects';
import { rateValue, useSettings } from '../src/settings/SettingsContext';
import { useTheme } from '../src/theme/ThemeProvider';

type Turn = { id: string; who: 'them' | 'me'; text: string };

/**
 * شاشة الطرفين: تحويل الكلام إلى نص في الأعلى، والكتابة مع القراءة الصوتية
 * في الأسفل، على شاشة واحدة بلا تنقّل بين صفحات.
 */
export default function ConversationScreen() {
  const theme = useTheme();
  const { settings } = useSettings();

  const [listening, setListening] = useState(false);
  const [live, setLive] = useState('');
  const [draft, setDraft] = useState('');
  const [turns, setTurns] = useState<Turn[]>([]);
  const [supported, setSupported] = useState(true);
  const [unsupported, setUnsupported] = useState<string[]>([]);
  const [offlineBlocked, setOfflineBlocked] = useState(false);
  const recognizerRef = useRef<Recognizer | null>(null);

  useEffect(() => {
    setSupported(isSecureContext() && recognitionSupported());
    return () => {
      recognizerRef.current?.stop();
      stopVoice();
    };
  }, []);

  const addTurn = useCallback((who: 'them' | 'me', text: string) => {
    const clean = text.trim();
    if (!clean) return;
    setTurns((current) => [...current, { id: `${Date.now()}-${Math.random()}`, who, text: clean }]);
  }, []);

  const startListening = () => {
    if (isOffline()) {
      setOfflineBlocked(true);
      return;
    }
    setOfflineBlocked(false);
    const recognizer = createRecognizer(
      {
        onStateChange: (state) => setListening(state !== 'idle'),
        onPartial: setLive,
        onFinal: (text) => {
          setLive('');
          addTurn('them', text);
        },
      },
      'ar-EG',
    );
    if (!recognizer) return;
    recognizerRef.current = recognizer;
    recognizer.start();
  };

  const stopListening = () => {
    recognizerRef.current?.stop();
    recognizerRef.current = null;
    setListening(false);
    setLive('');
  };

  const send = () => {
    if (!draft.trim()) return;
    addTurn('me', draft);
    setUnsupported([]);
    say(draft, {
      rate: rateValue(settings.speechRate),
      dialect: settings.dialect,
      onUnsupported: (missing) => setUnsupported(missing),
    });
    setDraft('');
  };

  return (
    <Screen>
      <PageHeader
        title="محادثة مباشرة"
        description="شاشة واحدة للشخصين: ما يقوله الطرف الآخر يظهر مكتوبًا في الأعلى، وما تكتبه أنت يُقرأ بصوت عالٍ."
        icon="arrow-left-right"
        tone="sky"
      />

      <View
        style={[
          styles.pane,
          { backgroundColor: theme.colors.tileSky, borderColor: theme.colors.tileSkyStrong },
        ]}
      >
        <View style={styles.paneHeader}>
          <AppText size={16} weight={700} color={theme.colors.tileSkyStrong}>
            الشخص الآخر
          </AppText>
          {supported ? (
            listening ? (
              <Button label="إيقاف" icon="mic-off" variant="danger" size="md" onPress={stopListening} />
            ) : (
              <Button label="استمع" icon="mic" size="md" onPress={startListening} />
            )
          ) : null}
        </View>

        <AppText size={30} weight={600} display style={styles.paneText}>
          {live || (listening ? 'نستمع…' : 'اضغط «استمع» ليظهر كلامه هنا.')}
        </AppText>
      </View>

      {offlineBlocked ? (
        <Notice tone="warning" title={OFFLINE_RECOGNITION_ERROR.title}>
          <NoticeText>{OFFLINE_RECOGNITION_ERROR.body}</NoticeText>
        </Notice>
      ) : null}

      {!supported ? (
        <Notice tone="warning" title="تحويل الكلام إلى نص غير متاح على هذا الجهاز">
          <NoticeText>
            يمكنك الاعتماد على الجزء السفلي: اكتب ما تريد قوله، وسيُقرأ بصوت عالٍ. على الجوال يمكنك أيضًا
            استخدام ميكروفون لوحة المفاتيح في مربع الكتابة.
          </NoticeText>
        </Notice>
      ) : null}

      <View
        style={[
          styles.pane,
          { backgroundColor: theme.colors.primarySoft, borderColor: theme.colors.primary },
        ]}
      >
        <View style={styles.paneHeader}>
          <AppText size={16} weight={700} color={theme.colors.primary}>
            أنت
          </AppText>
          <Button label="تحدّث" icon="volume-2" size="md" disabled={!draft.trim()} onPress={send} />
        </View>

        <TextInput
          value={draft}
          onChangeText={setDraft}
          multiline
          placeholder="اكتب ما تريد قوله…"
          placeholderTextColor={theme.colors.mutedForeground}
          style={[
            styles.input,
            {
              borderColor: theme.colors.primary,
              backgroundColor: theme.colors.card,
              color: theme.colors.foreground,
              fontFamily: theme.font(600, true),
              fontSize: theme.fs(22),
            },
          ]}
        />
        {unsupported.length > 0 ? (
          <Notice title="مش هينطق الرسالة كاملة">
            <NoticeText>
              الكلمات دي مش في بنك الأصوات ومفيش صوت عربي على الجهاز: {unsupported.join('، ')}.
              عشان كده التطبيق ما نطقش الرسالة، بدل ما ينطقها ناقصة أو يغيّر كلامك.
            </NoticeText>
          </Notice>
        ) : null}

        <View style={styles.quickRow}>
          {(QUICK_TEXTS[settings.dialect] ?? QUICK_TEXTS['ar-EG']).slice(0, 3).map((phrase) => (
            <Button key={phrase} label={phrase} variant="outline" size="md" onPress={() => setDraft(phrase)} />
          ))}
        </View>
      </View>

      {turns.length > 0 ? (
        <View style={styles.log}>
          <AppText size={16} weight={700}>
            سجل المحادثة
          </AppText>
          <ScrollView style={styles.logScroll}>
            {turns.map((turn) => (
              <View
                key={turn.id}
                style={[
                  styles.logRow,
                  {
                    backgroundColor: turn.who === 'them' ? theme.colors.card : theme.colors.primarySoft,
                    borderColor: theme.colors.border,
                  },
                ]}
              >
                <AppText size={12} weight={600} color={theme.colors.mutedForeground}>
                  {turn.who === 'them' ? 'الآخر' : 'أنا'}
                </AppText>
                <AppText size={18} weight={600}>
                  {turn.text}
                </AppText>
              </View>
            ))}
          </ScrollView>
          <Button
            label="مسح السجل"
            icon="trash-2"
            variant="outline"
            size="md"
            onPress={() => {
              stopVoice();
              setTurns([]);
            }}
          />
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  pane: {
    borderWidth: 2,
    borderRadius: 24,
    padding: 16,
    gap: 12,
  },
  paneHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  paneText: {
    minHeight: 76,
    lineHeight: 46,
  },
  input: {
    minHeight: 96,
    borderWidth: 2,
    borderRadius: 18,
    padding: 12,
    lineHeight: 34,
    textAlignVertical: 'top',
    textAlign: 'right',
  },
  quickRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  log: {
    gap: 8,
  },
  logScroll: {
    maxHeight: 220,
  },
  logRow: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 10,
    gap: 2,
    marginBottom: 6,
  },
});
