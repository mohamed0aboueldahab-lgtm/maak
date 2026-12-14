import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

/** هل يستطيع هذا الجهاز الاهتزاز؟ */
export function supportsVibration(): boolean {
  if (Platform.OS === 'web') {
    return typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
  }
  return true;
}

/**
 * يشغّل نمط اهتزاز (بالمللي ثانية: تشغيل، توقف، تشغيل…).
 * على الويب يُستخدم navigator.vibrate مباشرة، وعلى الجوال يُترجم النمط إلى
 * نبضات Haptics متتابعة لأن واجهة الجوال لا تقبل نمطًا خامًّا.
 */
export function vibrate(pattern: number[]): boolean {
  if (!supportsVibration()) return false;

  if (Platform.OS === 'web') {
    try {
      (navigator as Navigator & { vibrate: (p: number[]) => boolean }).vibrate(pattern);
      return true;
    } catch {
      return false;
    }
  }

  let elapsed = 0;
  pattern.forEach((duration, index) => {
    const isOn = index % 2 === 0;
    if (isOn) {
      setTimeout(() => {
        Haptics.impactAsync(
          duration > 500 ? Haptics.ImpactFeedbackStyle.Heavy : Haptics.ImpactFeedbackStyle.Medium,
        ).catch(() => undefined);
      }, elapsed);
    }
    elapsed += duration;
  });
  return true;
}

export function stopVibration(): void {
  if (Platform.OS === 'web' && supportsVibration()) {
    try {
      (navigator as Navigator & { vibrate: (p: number) => boolean }).vibrate(0);
    } catch {
      // تجاهل
    }
  }
}
