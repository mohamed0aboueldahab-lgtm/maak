import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '../src/components/AppText';
import { Button } from '../src/components/Button';
import { Icon } from '../src/components/Icon';
import { Screen, Section } from '../src/components/layout';
import { Notice, NoticeText } from '../src/components/Notice';
import { PageHeader } from '../src/components/PageHeader';
import { useAlertCenter } from '../src/alerts/AlertCenter';
import { ALERT_DEFINITIONS, alertById } from '../src/data/alerts';
import { supportsVibration } from '../src/lib/haptics';
import { useSettings } from '../src/settings/SettingsContext';
import { useTheme } from '../src/theme/ThemeProvider';

export default function AlertsScreen() {
  const theme = useTheme();
  const { settings } = useSettings();
  const { trigger } = useAlertCenter();
  const [vibrationSupported, setVibrationSupported] = useState(false);

  useEffect(() => {
    setVibrationSupported(supportsVibration());
  }, []);

  return (
    <Screen>
      <PageHeader
        title="التنبيهات المرئية"
        description="تنبيهات تظهر بألوان ورموز كبيرة، مع اهتزاز الجهاز إن كان يدعمه. اضغط على أي تنبيه لتجربته."
        icon="bell-ring"
        tone="amber"
      />

      <View style={styles.statusRow}>
        <StatusChip
          icon="vibrate"
          on={vibrationSupported && settings.vibration}
          label={
            !vibrationSupported
              ? 'هذا الجهاز لا يدعم الاهتزاز'
              : settings.vibration
                ? 'الاهتزاز مفعّل'
                : 'الاهتزاز متوقف من الإعدادات'
          }
        />
        <StatusChip
          icon="volume-2"
          on={settings.alertSound}
          label={settings.alertSound ? 'نغمة التنبيه مفعّلة' : 'نغمة التنبيه متوقفة'}
        />
      </View>

      <View style={styles.grid}>
        {ALERT_DEFINITIONS.filter((item) => item.id !== 'loud').map((definition) => {
          const tone = theme.tone(definition.tone);
          return (
            <Pressable
              key={definition.id}
              accessibilityRole="button"
              onPress={() =>
                trigger({ kind: definition.id, source: 'demo', receivedAt: Date.now() })
              }
              style={({ pressed }) => [
                styles.alertTile,
                {
                  backgroundColor: tone.soft,
                  borderColor: tone.strong,
                  borderRadius: theme.radius.xl,
                  opacity: pressed ? 0.9 : 1,
                },
                theme.shadow.soft,
              ]}
            >
              <View style={[styles.alertIcon, { backgroundColor: tone.strong }]}>
                <Icon name={definition.icon} size={38} color={theme.colors.tileForeground} />
              </View>
              <View style={styles.alertText}>
                <AppText size={21} weight={700} display>
                  {definition.label}
                </AppText>
                <AppText size={15} color={theme.colors.mutedForeground}>
                  {definition.hint}
                </AppText>
                <AppText size={13} weight={600}>
                  اضغط للتجربة
                </AppText>
              </View>
            </Pressable>
          );
        })}
      </View>

      <Notice>
        <NoticeText>
          هذه التنبيهات يدوية للتجربة والعرض. التطبيق لا يتصل بجرس الباب أو الهاتف أو أجهزة الإنذار في
          منزلك بعد — الربط الحقيقي هو الخطوة التالية، وقد تُرك له مكان جاهز في التطبيق.
        </NoticeText>
      </Notice>

      <VolumeMonitor
        onLoud={() => trigger({ kind: 'loud', source: 'demo', receivedAt: Date.now() })}
      />

      <DeviceSection />
    </Screen>
  );
}

function StatusChip({ icon, on, label }: { icon: string; on: boolean; label: string }) {
  const theme = useTheme();
  return (
    <View
      style={[
        styles.chip,
        {
          borderColor: on ? theme.colors.success : theme.colors.border,
          backgroundColor: on ? theme.colors.successSoft : theme.colors.muted,
        },
      ]}
    >
      <Icon name={icon} size={18} color={on ? theme.colors.success : theme.colors.mutedForeground} />
      <AppText size={13} weight={600} color={on ? theme.colors.foreground : theme.colors.mutedForeground}>
        {label}
      </AppText>
    </View>
  );
}

function levelFromRms(rms: number): number {
  if (!Number.isFinite(rms) || rms <= 0) return 0;
  const db = 20 * Math.log10(rms) + 60;
  return Math.max(0, Math.min(100, Math.round((db / 60) * 100)));
}

function rms(values: Float32Array): number {
  if (values.length === 0) return 0;
  let sum = 0;
  for (let index = 0; index < values.length; index += 1) sum += values[index] * values[index];
  return Math.sqrt(sum / values.length);
}

/** مراقبة مستوى الصوت — تعمل على الويب حيث يتوفر Web Audio API. */
function VolumeMonitor({ onLoud }: { onLoud: () => void }) {
  const theme = useTheme();
  const [status, setStatus] = useState<'idle' | 'requesting' | 'running' | 'denied' | 'unsupported' | 'error'>('idle');
  const [level, setLevel] = useState(0);
  const [threshold, setThreshold] = useState(70);
  const [isLoud, setIsLoud] = useState(false);

  const streamRef = useRef<MediaStream | null>(null);
  const contextRef = useRef<AudioContext | null>(null);
  const frameRef = useRef<number | null>(null);
  const aboveSinceRef = useRef<number | null>(null);
  const lastAlertRef = useRef(0);
  const thresholdRef = useRef(threshold);
  const loudRef = useRef(false);

  thresholdRef.current = threshold;
  loudRef.current = isLoud;

  const stop = useCallback(() => {
    if (frameRef.current !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(frameRef.current);
    }
    frameRef.current = null;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    contextRef.current?.close();
    contextRef.current = null;
    aboveSinceRef.current = null;
    setLevel(0);
    setStatus((current) => (current === 'running' || current === 'requesting' ? 'idle' : current));
  }, []);

  useEffect(() => stop, [stop]);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const handler = () => {
      if (document.hidden) stop();
    };
    document.addEventListener('visibilitychange', handler);
    return () => document.removeEventListener('visibilitychange', handler);
  }, [stop]);

  const start = async () => {
    if (Platform.OS !== 'web') {
      setStatus('unsupported');
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia || !window.isSecureContext) {
      setStatus('unsupported');
      return;
    }
    setStatus('requesting');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      });
      const AudioContextCtor = window.AudioContext;
      const context = new AudioContextCtor();
      const source = context.createMediaStreamSource(stream);
      const analyser = context.createAnalyser();
      analyser.fftSize = 2048;
      source.connect(analyser);
      const buffer = new Float32Array(analyser.fftSize);

      streamRef.current = stream;
      contextRef.current = context;
      setStatus('running');

      let lastUpdate = 0;
      const tick = (timestamp: number) => {
        analyser.getFloatTimeDomainData(buffer);
        const current = levelFromRms(rms(buffer));
        if (timestamp - lastUpdate > 80) {
          lastUpdate = timestamp;
          setLevel(current);
        }
        if (current >= thresholdRef.current) {
          aboveSinceRef.current = aboveSinceRef.current ?? timestamp;
          if (
            timestamp - (aboveSinceRef.current ?? timestamp) > 250 &&
            timestamp - lastAlertRef.current > 6000 &&
            !loudRef.current
          ) {
            lastAlertRef.current = timestamp;
            onLoud();
          }
        } else {
          aboveSinceRef.current = null;
        }
        frameRef.current = requestAnimationFrame(tick);
      };
      frameRef.current = requestAnimationFrame(tick);
    } catch (error) {
      const name = (error as { name?: string })?.name;
      setStatus(name === 'NotAllowedError' || name === 'SecurityError' ? 'denied' : 'error');
    }
  };

  const running = status === 'running';
  const overThreshold = level >= threshold;

  return (
    <Section title="مراقبة مستوى الصوت (تجريبي)">
      <AppText size={15} color={theme.colors.mutedForeground}>
        يستمع الميكروفون إلى مستوى الضجيج فقط، ويُظهر تنبيهًا مرئيًا عندما يتجاوز الصوت الخط الذي تحدده.
      </AppText>

      {Platform.OS === 'web' ? (
        running ? (
          <Button label="إيقاف المراقبة" icon="mic-off" variant="danger" size="xl" onPress={stop} />
        ) : (
          <Button
            label={status === 'requesting' ? 'بانتظار الإذن…' : 'ابدأ المراقبة'}
            icon="mic"
            size="xl"
            disabled={status === 'requesting'}
            onPress={start}
          />
        )
      ) : (
        <Notice tone="warning" title="غير متاحة في تطبيق الجوال بعد">
          <NoticeText>
            المراقبة تحتاج تسجيلًا صوتيًا مستمرًا في الخلفية، وهي من أول ما يُبنى في نسخة الجوال. على الويب
            تعمل الآن.
          </NoticeText>
        </Notice>
      )}

      <View style={styles.meterRow}>
        <AppText size={14} weight={600}>
          المستوى الحالي: {running ? level : '—'}
        </AppText>
        <AppText size={14} color={overThreshold && running ? theme.colors.destructive : theme.colors.mutedForeground}>
          {running ? (overThreshold ? 'أعلى من الحد' : 'أقل من الحد') : 'متوقف'}
        </AppText>
      </View>

      <View style={[styles.meter, { backgroundColor: theme.colors.muted, borderColor: theme.colors.border }]}>
        <View
          style={[
            styles.meterFill,
            {
              width: `${running ? level : 0}%`,
              backgroundColor: overThreshold ? theme.colors.destructive : theme.colors.primary,
            },
          ]}
        />
        <View style={[styles.meterMark, { start: `${threshold}%`, backgroundColor: theme.colors.foreground }]} />
      </View>

      <AppText size={14} weight={600}>
        حد التنبيه: {threshold} — رقم أصغر = حساسية أعلى
      </AppText>
      <View style={styles.thresholdRow}>
        {[40, 55, 70, 85].map((value) => (
          <Button
            key={value}
            label={String(value)}
            size="md"
            variant={threshold === value ? 'primary' : 'outline'}
            onPress={() => setThreshold(value)}
          />
        ))}
      </View>

      {status === 'denied' ? (
        <Notice tone="error" title="لم يُسمح باستخدام الميكروفون">
          <NoticeText>فعّل إذن الميكروفون من رمز القفل بجوار عنوان الموقع ثم حاول مرة أخرى.</NoticeText>
        </Notice>
      ) : null}
      {status === 'unsupported' ? (
        <Notice tone="warning" title="الجهاز لا يدعم الوصول إلى الميكروفون هنا">
          <NoticeText>جرّب متصفحًا حديثًا عبر رابط آمن (https).</NoticeText>
        </Notice>
      ) : null}
      {status === 'error' ? (
        <Notice tone="error" title="تعذّر تشغيل الميكروفون">
          <NoticeText>تأكد أن الميكروفون متصل وغير مستخدم في تطبيق آخر.</NoticeText>
        </Notice>
      ) : null}

      <Notice tone="warning" title="حدود هذه الميزة">
        <NoticeText>• تقيس علوّ الصوت فقط، ولا تعرف مصدره (جرس، بكاء، إنذار…).</NoticeText>
        <NoticeText>• تعمل فقط والصفحة مفتوحة وظاهرة على الشاشة.</NoticeText>
        <NoticeText>• ليست نظام إنذار موثوقًا للطوارئ.</NoticeText>
        <NoticeText>• لا يُسجَّل الصوت ولا يُرسَل إلى أي مكان.</NoticeText>
      </Notice>
    </Section>
  );
}

/** مكان ربط الأجهزة الحقيقية — غير مبني في هذه النسخة. */
function DeviceSection() {
  const theme = useTheme();
  return (
    <Section title="ربط جهاز حقيقي (قريبًا)">
      <AppText size={15} color={theme.colors.mutedForeground}>
        الهدف: جرس باب أو حساس أو Home Assistant يرسل حدثًا إلى التطبيق، فيظهر نفس التنبيه الذي جرّبته
        أعلاه. الربط يحتاج خدمة إشعارات ونقطة وصول واحدة تستقبل الحدث.
      </AppText>
      <View style={[styles.pairingBox, { borderColor: theme.colors.border }]}>
        <Icon name="wifi" size={22} color={theme.colors.mutedForeground} />
        <AppText size={15} color={theme.colors.mutedForeground}>
          رمز الاقتران يظهر هنا بعد تفعيل الربط.
        </AppText>
      </View>
    </Section>
  );
}

const styles = StyleSheet.create({
  statusRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 2,
    borderRadius: 999,
    paddingHorizontal: 12,
    minHeight: 40,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  alertTile: {
    flexGrow: 1,
    flexBasis: 260,
    minWidth: 240,
    borderWidth: 2,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  alertIcon: {
    width: 64,
    height: 64,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertText: {
    flex: 1,
    gap: 3,
  },
  meterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  meter: {
    height: 34,
    borderRadius: 999,
    borderWidth: 2,
    overflow: 'hidden',
    justifyContent: 'center',
  },
  meterFill: {
    position: 'absolute',
    start: 0,
    top: 0,
    bottom: 0,
  },
  meterMark: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 3,
  },
  thresholdRow: {
    flexDirection: 'row',
    gap: 8,
  },
  pairingBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderRadius: 16,
    padding: 14,
  },
});
