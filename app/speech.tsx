import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '../src/components/AppText';
import { Button } from '../src/components/Button';
import { FullscreenMessage } from '../src/components/FullscreenMessage';
import { Icon } from '../src/components/Icon';
import { Screen, Section } from '../src/components/layout';
import { Notice, NoticeText } from '../src/components/Notice';
import { PageHeader } from '../src/components/PageHeader';
import {
  createRecognizer,
  DIALECTS,
  DialectCode,
  isOffline,
  isSecureContext,
  OFFLINE_RECOGNITION_ERROR,
  recognitionSupported,
  Recognizer,
  RecognitionErrorInfo,
} from '../src/lib/speechRecognition';
import { useTheme } from '../src/theme/ThemeProvider';

type Support = 'checking' | 'supported' | 'unsupported' | 'insecure';
type Status = 'idle' | 'starting' | 'listening';

const FONT_STEPS = [26, 32, 40, 48];

export default function SpeechScreen() {
  const theme = useTheme();
  const [support, setSupport] = useState<Support>('checking');
  const [status, setStatus] = useState<Status>('idle');
  const [finalText, setFinalText] = useState('');
  const [interim, setInterim] = useState('');
  const [error, setError] = useState<RecognitionErrorInfo | null>(null);
  const [silence, setSilence] = useState(false);
  const [fontStep, setFontStep] = useState(1);
  const [dialect, setDialect] = useState<DialectCode>('ar-EG');
  const [fullscreen, setFullscreen] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  const recognizerRef = useRef<Recognizer | null>(null);

  useEffect(() => {
    if (!isSecureContext()) {
      setSupport('insecure');
      return;
    }
    setSupport(recognitionSupported() ? 'supported' : 'unsupported');
    return () => recognizerRef.current?.stop();
  }, []);

  const start = useCallback(() => {
    setError(null);
    setSilence(false);
    if (isOffline()) {
      setError(OFFLINE_RECOGNITION_ERROR);
      return;
    }
    const recognizer = createRecognizer(
      {
        onStateChange: setStatus,
        onFinal: (text) => {
          setSilence(false);
          setFinalText((current) => (current ? `${current} ${text}` : text));
        },
        onPartial: setInterim,
        onError: (_code, info) => setError(info),
        onSilence: () => setSilence(true),
      },
      dialect,
    );
    if (!recognizer) return;
    recognizerRef.current = recognizer;
    recognizer.start();
  }, [dialect]);

  const stop = useCallback(() => {
    recognizerRef.current?.stop();
    recognizerRef.current = null;
    setStatus('idle');
    setInterim('');
  }, []);

  const listening = status === 'listening' || status === 'starting';
  const hasText = finalText.length > 0 || interim.length > 0;

  const copy = useCallback(async () => {
    if (Platform.OS !== 'web' || typeof navigator === 'undefined' || !navigator.clipboard) {
      setCopied('النسخ متاح على الويب فقط في هذه النسخة.');
      return;
    }
    try {
      await navigator.clipboard.writeText(finalText);
      setCopied('تم نسخ النص');
    } catch {
      setCopied('تعذّر النسخ. حدّد النص وانسخه يدويًا.');
    }
  }, [finalText]);

  return (
    <Screen>
      <PageHeader
        title="حوّل الكلام إلى نص"
        description="اطلب من الشخص الذي أمامك أن يتحدث بوضوح بالقرب من الجهاز، وسيظهر كلامه هنا مكتوبًا."
        icon="mic"
        tone="teal"
      />

      {support === 'checking' ? <Notice title="جارٍ فحص دعم الجهاز…" /> : null}

      {support === 'insecure' ? (
        <Notice tone="error" title="الميكروفون يحتاج اتصالًا آمنًا">
          <NoticeText>افتح التطبيق عبر رابط يبدأ بـ https حتى يسمح المتصفح باستخدام الميكروفون.</NoticeText>
        </Notice>
      ) : null}

      {support === 'unsupported' ? (
        <Notice tone="warning" title="هذا الجهاز لا يدعم تحويل الكلام إلى نص هنا">
          <NoticeText>
            {Platform.OS === 'web'
              ? 'جرّب فتح «معاك» في Chrome أو Edge أو Safari بأحدث إصدار. يمكنك في هذه الأثناء استخدام «اكتب وتحدث» أو «بطاقات التواصل».'
              : 'في تطبيق الجوال يحتاج التعرف على الكلام إلى وحدة أصلية لم تُضف بعد. استخدم مفتاح الميكروفون في لوحة مفاتيح الجهاز للكتابة بالصوت، أو استخدم «اكتب وتحدث».'}
          </NoticeText>
        </Notice>
      ) : null}

      {support === 'supported' ? (
        <>
          <Section>
            <View style={styles.controlsRow}>
              {listening ? (
                <Button label="إيقاف الاستماع" icon="mic-off" variant="danger" size="xxl" onPress={stop} />
              ) : (
                <Button label="ابدأ الاستماع" icon="mic" size="xxl" onPress={start} />
              )}
              <StatusPill status={status} silence={silence} />
            </View>

            <View style={styles.dialectRow}>
              <AppText size={15} weight={600}>
                اللهجة
              </AppText>
              <View style={styles.chips}>
                {DIALECTS.map((item) => {
                  const selected = item.code === dialect;
                  return (
                    <Pressable
                      key={item.code}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: selected, disabled: listening }}
                      disabled={listening}
                      onPress={() => setDialect(item.code)}
                      style={[
                        styles.chip,
                        {
                          borderColor: selected ? theme.colors.primary : theme.colors.border,
                          backgroundColor: selected ? theme.colors.primarySoft : theme.colors.card,
                          opacity: listening ? 0.6 : 1,
                        },
                      ]}
                    >
                      <AppText size={14} weight={600} color={selected ? theme.colors.primary : theme.colors.foreground}>
                        {item.label}
                      </AppText>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </Section>

          {error ? (
            <Notice tone="error" title={error.title}>
              <NoticeText>{error.body}</NoticeText>
            </Notice>
          ) : null}

          <Section>
            <View style={styles.transcriptHeader}>
              <AppText size={19} weight={700}>
                النص
              </AppText>
              <View style={styles.transcriptActions}>
                <Button
                  icon="minus"
                  size="icon"
                  variant="outline"
                  accessibilityLabel="تصغير الخط"
                  disabled={fontStep === 0}
                  onPress={() => setFontStep((step) => Math.max(0, step - 1))}
                />
                <Button
                  icon="plus"
                  size="icon"
                  variant="outline"
                  accessibilityLabel="تكبير الخط"
                  disabled={fontStep === FONT_STEPS.length - 1}
                  onPress={() => setFontStep((step) => Math.min(FONT_STEPS.length - 1, step + 1))}
                />
                <Button
                  label="ملء الشاشة"
                  icon="maximize-2"
                  variant="soft"
                  size="xl"
                  disabled={!finalText}
                  onPress={() => setFullscreen(true)}
                />
                <Button label="نسخ" icon="copy" variant="soft" size="xl" disabled={!finalText} onPress={copy} />
                <Button
                  label="مسح"
                  icon="trash-2"
                  variant="danger"
                  size="xl"
                  disabled={!hasText}
                  onPress={() => {
                    setFinalText('');
                    setInterim('');
                  }}
                />
              </View>
            </View>

            <ScrollView style={styles.transcriptBox} contentContainerStyle={styles.transcriptContent}>
              {hasText ? (
                <AppText size={FONT_STEPS[fontStep]} weight={600} display style={styles.transcriptText}>
                  {finalText}
                  {interim ? (
                    <AppText size={FONT_STEPS[fontStep]} weight={600} display color={theme.colors.mutedForeground}>
                      {` ${interim}`}
                    </AppText>
                  ) : null}
                </AppText>
              ) : (
                <AppText size={18} color={theme.colors.mutedForeground}>
                  {listening
                    ? 'نستمع الآن… سيظهر الكلام هنا عند التحدث.'
                    : 'لا يوجد نص بعد. اضغط «ابدأ الاستماع» للبدء.'}
                </AppText>
              )}
            </ScrollView>
            {copied ? (
              <AppText size={14} color={theme.colors.mutedForeground}>
                {copied}
              </AppText>
            ) : null}
          </Section>
        </>
      ) : null}

      <Section title="كيف أسمح باستخدام الميكروفون؟">
        <AppText size={16} style={styles.listItem}>
          ١. اضغط «ابدأ الاستماع».
        </AppText>
        <AppText size={16} style={styles.listItem}>
          ٢. سيسألك المتصفح عن الميكروفون، اختر «السماح».
        </AppText>
        <AppText size={16} style={styles.listItem}>
          ٣. إذا رفضت بالخطأ، اضغط على رمز القفل بجوار عنوان الموقع وفعّل الميكروفون.
        </AppText>
      </Section>

      <Notice tone="warning" title="معلومات مهمة">
        <NoticeText>
          دقة التعرّف على الكلام العربي غير مضمونة وتتأثر بالضوضاء واللهجة وسرعة الكلام. «معاك» لا يحفظ
          ولا يرفع أي تسجيل صوتي؛ تتم المعالجة عبر خاصية المتصفح نفسه، وبعض المتصفحات قد تستخدم خدمتها
          الخاصة عبر الإنترنت.
        </NoticeText>
      </Notice>

      <FullscreenMessage visible={fullscreen} text={finalText} onClose={() => setFullscreen(false)} />
    </Screen>
  );
}

function StatusPill({ status, silence }: { status: Status; silence: boolean }) {
  const theme = useTheme();
  const label = useMemo(() => {
    if (status === 'idle') return 'متوقف';
    if (status === 'starting') return 'جارٍ التشغيل…';
    return silence ? 'نستمع… لم نسمع كلامًا بعد' : 'نستمع الآن';
  }, [status, silence]);

  const active = status !== 'idle';

  return (
    <View style={styles.statusPill}>
      {active ? (
        <View style={[styles.dot, { backgroundColor: theme.colors.primary }]} />
      ) : (
        <Icon name="mic-off" size={18} color={theme.colors.mutedForeground} />
      )}
      <AppText size={16} weight={600} color={active ? theme.colors.primary : theme.colors.mutedForeground}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 14,
    flexWrap: 'wrap',
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  dialectRow: {
    gap: 8,
    marginTop: 4,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    borderWidth: 2,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    minHeight: 40,
    justifyContent: 'center',
  },
  transcriptHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    flexWrap: 'wrap',
  },
  transcriptActions: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
    width: '100%',
  },
  transcriptBox: {
    maxHeight: 360,
    minHeight: 180,
  },
  transcriptContent: {
    paddingVertical: 8,
  },
  transcriptText: {
    lineHeight: 62,
  },
  listItem: {
    lineHeight: 26,
  },
});
