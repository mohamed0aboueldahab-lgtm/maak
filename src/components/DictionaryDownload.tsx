import React, { useEffect, useRef, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { AppText } from './AppText';
import { Button } from './Button';
import { SIGN_VIDEO_ASSETS } from '../data/signVideos';
import { useTheme } from '../theme/ThemeProvider';

const CACHE_NAME = 'maak-media-v1';
const DONE_KEY = 'maak.dictionary.cachedAt';

function videoUrls(): string[] {
  const urls: string[] = [];
  for (const list of Object.values(SIGN_VIDEO_ASSETS)) {
    for (const asset of list) {
      // على الويب يُرجع require() رابطًا نصيًّا جاهزًا.
      if (typeof asset === 'string' && asset.length > 0) urls.push(asset);
    }
  }
  return urls;
}

/**
 * تنزيل فيديوهات القاموس دفعة واحدة على الواي فاي،
 * حتى تعمل في الطوارئ دون إنترنت قبل أن تُشغَّل أول مرة.
 */
export function DictionaryDownload() {
  const theme = useTheme();
  const [total] = useState(() => videoUrls().length);
  const [done, setDone] = useState(0);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const stoppedRef = useRef(false);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined' || !('caches' in window)) return;
    try {
      setFinished(window.localStorage.getItem(DONE_KEY) !== null);
    } catch {
      // لا تخزين: نكمل بلا تذكّر
    }
  }, []);

  if (Platform.OS !== 'web' || total === 0) return null;

  const download = async () => {
    if (running || !('caches' in window)) return;
    setRunning(true);
    setError(null);
    stoppedRef.current = false;
    const urls = videoUrls();
    try {
      const cache = await caches.open(CACHE_NAME);
      const BATCH = 4;
      for (let i = 0; i < urls.length && !stoppedRef.current; i += BATCH) {
        await Promise.all(
          urls.slice(i, i + BATCH).map(async (url) => {
            try {
              const hit = await cache.match(url);
              if (!hit) await cache.add(url);
            } catch {
              // ملف فشل: نكمل الباقي
            }
          }),
        );
        setDone(Math.min(urls.length, i + BATCH));
      }
      if (!stoppedRef.current) {
        setFinished(true);
        try {
          window.localStorage.setItem(DONE_KEY, new Date().toISOString());
        } catch {
          // تجاهل
        }
      }
    } catch {
      setError('تعذّر التنزيل. تأكد من الاتصال ثم أعد المحاولة.');
    } finally {
      setRunning(false);
    }
  };

  return (
    <View style={[styles.wrap, { borderColor: theme.colors.border, backgroundColor: theme.colors.card }]}>
      <AppText size={16} weight={700}>
        نزّل القاموس كله للعمل بدون إنترنت
      </AppText>
      <AppText size={14} color={theme.colors.mutedForeground} style={styles.hint}>
        {finished
          ? 'القاموس محفوظ على الجهاز. كل الفيديوهات ستفتح بدون إنترنت.'
          : running
            ? `بننزّل… ${done} من ${total}`
            : `${total} فيديو، أنزلها مرة واحدة على الواي فاي وتبقى على الجهاز.`}
      </AppText>
      {error ? (
        <AppText size={14} color={theme.colors.destructive}>
          {error}
        </AppText>
      ) : null}
      <View style={styles.actions}>
        <Button
          label={running ? 'بننزّل…' : finished ? 'إعادة التنزيل' : 'نزّل القاموس'}
          icon="download"
          size="md"
          variant={finished ? 'soft' : 'primary'}
          disabled={running}
          onPress={download}
        />
        {running ? (
          <Button
            label="إيقاف"
            variant="ghost"
            size="md"
            onPress={() => {
              stoppedRef.current = true;
            }}
          />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderWidth: 2,
    borderRadius: 18,
    padding: 14,
    gap: 8,
  },
  hint: {
    lineHeight: 22,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
});
