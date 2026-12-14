import { createAudioPlayer } from 'expo-audio';
import { Image, Platform } from 'react-native';

import { audioForText, audioForTextAnyDialect } from '../data/phraseAudio';
import { wordsForText } from '../data/wordAudio';
import { detectLanguage, loadVoices, pickVoice, speak as speakWithDevice, stopSpeaking } from './speech';

/**
 * النطق في التطبيق — كله مجاني ويعمل دون إنترنت.
 *
 * ١) عبارات التطبيق: ملف صوتي عربي كامل مضمّن (edge-tts وقت البناء).
 * ٢) النص الحر: بنك كلمات عربي مضمّن داخل التطبيق، تُنطق كلمة كلمة.
 * ٣) إن وُجد صوت نظام للغة النص، يُستخدم لأنه أنعم — لكنه إضافة لا اعتماد:
 *    غيابه لا يوقف النطق ولا يُظهر أي رسالة.
 */

let current: { stop: () => void } | null = null;

export function stopVoice(): void {
  current?.stop();
  current = null;
  stopSpeaking();
}

export function isBundledPhrase(text: string, dialect: string): boolean {
  return audioForText(text, dialect) !== null || audioForTextAnyDialect(text) !== null;
}

export function hasLocalWords(text: string): boolean {
  const words = wordsForText(text);
  return words.length > 0 && words.every((word) => word !== null);
}

export async function say(
  text: string,
  options: { rate?: number; dialect?: string; onDone?: () => void } = {},
): Promise<boolean> {
  const value = text.trim();
  if (!value) return false;
  stopVoice();
  const rate = options.rate ?? 1;

  const asset = audioForText(value, options.dialect ?? 'ar-EG') ?? audioForTextAnyDialect(value);
  if (asset !== null) return playAssets([asset], rate, options.onDone);

  const language = detectLanguage(value);

  // صوت النظام، إن وُجد، أنعم من تركيب الكلمات — لكنه ليس شرطًا.
  try {
    const voices = await loadVoices();
    if (pickVoice(voices, language)) {
      await speakWithDevice(value, {
        rate,
        language,
        onDone: options.onDone,
        onError: () => {
          // لم يعمل صوت النظام: نكمل بالبنك المحلي بدل إظهار أي رسالة
          const words = wordsForText(value).filter((word): word is number => word !== null);
          if (words.length) playAssets(words, rate, options.onDone);
          else options.onDone?.();
        },
      });
      return true;
    }
  } catch {
    // تجاهل: ننتقل إلى البنك المحلي
  }

  const words = wordsForText(value).filter((word): word is number => word !== null);
  if (words.length) return playAssets(words, rate, options.onDone);

  options.onDone?.();
  return false;
}

/** يشغّل قائمة ملفات متتابعة (كلمة كلمة أو عبارة واحدة). */
function playAssets(assets: number[], rate: number, onDone?: () => void): boolean {
  if (Platform.OS === 'web') {
    // على الويب يُرجع require للملف الصوتي رابطًا نصيًا جاهزًا، بخلاف الجوال حيث
    // يُرجع معرّف أصل يحتاج resolveAssetSource. بدون هذا السطر يفشل النطق على الويب:
    // react-native-web لا يوفّر Image.resolveAssetSource.
    const uris = assets.map((asset) => {
      const value: unknown = asset;
      if (typeof value === 'string') return value;
      return Image.resolveAssetSource(asset).uri;
    });
    let index = 0;
    let stopped = false;
    let audio: HTMLAudioElement | null = null;

    const stop = () => {
      stopped = true;
      if (audio) {
        audio.pause();
        audio.currentTime = 0;
      }
    };
    current = { stop };

    const next = () => {
      if (stopped) return;
      if (index >= uris.length) {
        if (current?.stop === stop) current = null;
        onDone?.();
        return;
      }
      audio = new Audio(uris[index]);
      index += 1;
      audio.playbackRate = rate;
      audio.onended = next;
      audio.onerror = next;
      audio.play().catch(next);
    };
    next();
    return true;
  }

  // الجوال: مشغّل واحد لكل ملف، بالتتابع
  let index = 0;
  let stopped = false;
  let activePlayer: ReturnType<typeof createAudioPlayer> | null = null;
  let timer: ReturnType<typeof setInterval> | null = null;

  const stop = () => {
    stopped = true;
    if (timer) clearInterval(timer);
    try {
      activePlayer?.pause();
      activePlayer?.remove();
    } catch {
      // تجاهل
    }
  };
  current = { stop };

  const next = () => {
    if (stopped) return;
    if (index >= assets.length) {
      if (current?.stop === stop) current = null;
      onDone?.();
      return;
    }
    try {
      activePlayer = createAudioPlayer(assets[index]);
      index += 1;
      try {
        activePlayer.setPlaybackRate(rate);
      } catch {
        // بعض المنصات لا تدعم تغيير السرعة
      }
      activePlayer.play();
      if (timer) clearInterval(timer);
      timer = setInterval(() => {
        const player = activePlayer;
        if (!player) return;
        if (player.duration > 0 && player.currentTime >= player.duration - 0.05) {
          if (timer) clearInterval(timer);
          try {
            player.remove();
          } catch {
            // تجاهل
          }
          activePlayer = null;
          next();
        }
      }, 150);
    } catch {
      next();
    }
  };
  next();
  return true;
}
