import { createAudioPlayer } from 'expo-audio';
import { Image, Platform } from 'react-native';

import { audioForText, audioForTextAnyDialect } from '../data/phraseAudio';
import { wordsForText, wordsMissingFromBank } from '../data/wordAudio';
import { detectLanguage, loadVoices, pickVoice, speak as speakWithDevice, stopSpeaking } from './speech';

/**
 * النطق في التطبيق — كله مجاني ويعمل دون إنترنت.
 *
 * ١) عبارات التطبيق: ملف صوتي كامل باللهجة المختارة، مضمّن داخل التطبيق.
 * ٢) النص الحر: بنك كلمات عربي مضمّن، تُنطق كلمة كلمة.
 * ٣) صوت النظام يُستخدم إن وُجد فقط لأنه أنعم — وهو إضافة لا اعتماد.
 */

/** على الويب يُرجع require() للصوت رابطًا نصيًّا جاهزًا، وعلى الجوال معرّف أصل. */
type AudioAsset = number | string;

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

export type SayOptions = {
  rate?: number;
  dialect?: string;
  onDone?: () => void;
  /**
   * كلمات لا يوجد لها تسجيل ولا صوت جهاز ينطقها.
   * تُعرض للمستخدم بدل نطق جملة ناقصة أو جملة مختلفة عمّا كُتب.
   */
  onUnsupported?: (missing: string[]) => void;
};

export async function say(text: string, options: SayOptions = {}): Promise<boolean> {
  const value = text.trim();
  if (!value) {
    options.onDone?.();
    return false;
  }
  stopVoice();
  const rate = options.rate ?? 1;

  try {
    const asset = audioForText(value, options.dialect ?? 'ar-EG') ?? audioForTextAnyDialect(value);
    if (asset !== null) return playAssets([asset as AudioAsset], rate, options.onDone);

    const language = detectLanguage(value);

    try {
      const voices = await loadVoices();
      if (pickVoice(voices, language)) {
        await speakWithDevice(value, {
          rate,
          language,
          onDone: options.onDone,
          onError: () => {
            const missing = wordsMissingFromBank(value);
            if (missing.length) {
              options.onUnsupported?.(missing);
              options.onDone?.();
              return;
            }
            const words = wordsForText(value).filter((word): word is number => word !== null);
            if (words.length) playAssets(words, rate, options.onDone);
            else options.onDone?.();
          },
        });
        return true;
      }
    } catch {
      // لا صوت نظام: نكمل بالبنك المحلي
    }

    // لا صوت جهاز: البنك المحلي كلمة كلمة. لكن لا ننطق جملة ناقصة أبدًا —
    // أي كلمة بلا تسجيل تعني أن ما سيُسمع ليس ما كُتب.
    const missing = wordsMissingFromBank(value);
    if (missing.length) {
      options.onUnsupported?.(missing);
      options.onDone?.();
      return false;
    }

    const words = wordsForText(value).filter((word): word is number => word !== null);
    if (words.length) return playAssets(words, rate, options.onDone);

    options.onDone?.();
    return false;
  } catch {
    // أي فشل غير متوقع لا يترك الزر معلّقًا
    options.onDone?.();
    return false;
  }
}

/** يحوّل الأصل إلى رابط قابل للتشغيل على المنصة الحالية. */
function assetUri(asset: AudioAsset): string | null {
  if (typeof asset === 'string') return asset;
  try {
    const resolved = Image.resolveAssetSource(asset);
    return resolved?.uri ?? null;
  } catch {
    return null;
  }
}

/** يشغّل قائمة ملفات متتابعة (عبارة واحدة أو كلمة كلمة). */
function playAssets(assets: AudioAsset[], rate: number, onDone?: () => void): boolean {
  const finish = () => {
    if (current?.stop === stop) current = null;
    onDone?.();
  };
  const stop = () => {
    stopped = true;
  };

  let stopped = false;

  if (Platform.OS === 'web') {
    const uris = assets.map(assetUri).filter((uri): uri is string => Boolean(uri));
    if (uris.length === 0) {
      onDone?.();
      return false;
    }

    let index = 0;
    let audio: HTMLAudioElement | null = null;

    current = {
      stop: () => {
        stopped = true;
        if (audio) {
          audio.pause();
          audio.currentTime = 0;
        }
      },
    };

    const next = () => {
      if (stopped) return;
      if (index >= uris.length) {
        finish();
        return;
      }
      try {
        audio = new Audio(uris[index]);
        index += 1;
        audio.playbackRate = rate;
        audio.onended = next;
        audio.onerror = next;
        const played = audio.play();
        if (played && typeof played.catch === 'function') played.catch(next);
      } catch {
        next();
      }
    };
    next();
    return true;
  }

  let index = 0;
  let activePlayer: ReturnType<typeof createAudioPlayer> | null = null;
  let timer: ReturnType<typeof setInterval> | null = null;

  const hardStop = () => {
    stopped = true;
    if (timer) clearInterval(timer);
    try {
      activePlayer?.pause();
      activePlayer?.remove();
    } catch {
      // تجاهل
    }
  };
  current = { stop: hardStop };

  const next = () => {
    if (stopped) return;
    if (index >= assets.length) {
      finish();
      return;
    }
    try {
      const source = assets[index];
      index += 1;
      activePlayer = createAudioPlayer(source as number);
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
