import { Platform } from 'react-native';

let context: AudioContext | null = null;

/**
 * نغمة تنبيه مُولَّدة (بدون ملفات صوتية) تعمل على الويب.
 * على الجوال لا توجد حاليًا مكتبة صوت في هذه النسخة، فترجع الدالة false
 * وتُترك النغمة للاهتزاز والتنبيه المرئي.
 */
export function playTone(frequency = 660, durationMs = 350, repeats = 2): boolean {
  if (Platform.OS !== 'web') return false;
  if (typeof window === 'undefined') return false;

  const AudioContextCtor =
    window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextCtor) return false;

  try {
    context = context ?? new AudioContextCtor();
    const ctx = context;
    if (ctx.state === 'suspended') ctx.resume();

    for (let index = 0; index < repeats; index += 1) {
      const startAt = ctx.currentTime + index * (durationMs / 1000 + 0.15);
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, startAt);
      gain.gain.exponentialRampToValueAtTime(0.25, startAt + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, startAt + durationMs / 1000);
      oscillator.connect(gain).connect(ctx.destination);
      oscillator.start(startAt);
      oscillator.stop(startAt + durationMs / 1000 + 0.05);
    }
    return true;
  } catch {
    return false;
  }
}

export function toneSupported(): boolean {
  return Platform.OS === 'web';
}
