import type { Tone } from '../theme/tokens';

/**
 * تعريف التنبيهات. النوع نفسه يُستخدم للتنبيهات التجريبية وللتنبيهات القادمة
 * من جهاز حقيقي (جرس، حساس، Home Assistant)، حتى تمر كلها من مسار عرض واحد.
 */
export type AlertKind = 'doorbell' | 'alarm' | 'phone' | 'emergency' | 'loud';

export type AlertDefinition = {
  id: AlertKind;
  label: string;
  hint: string;
  icon: string;
  tone: Tone;
  /** لون الشاشة الكاملة عند ظهور التنبيه. */
  overlay: 'sky' | 'amber' | 'mint' | 'destructive' | 'violet';
  vibration: number[];
  toneHz: number;
};

export const ALERT_DEFINITIONS: AlertDefinition[] = [
  {
    id: 'doorbell',
    label: 'جرس الباب',
    hint: 'يوجد شخص عند الباب',
    icon: 'bell-ring',
    tone: 'sky',
    overlay: 'sky',
    vibration: [300, 200, 300],
    toneHz: 880,
  },
  {
    id: 'alarm',
    label: 'المنبّه',
    hint: 'حان الوقت',
    icon: 'alarm-clock',
    tone: 'amber',
    overlay: 'amber',
    vibration: [600, 300, 600, 300],
    toneHz: 660,
  },
  {
    id: 'phone',
    label: 'رنين الهاتف',
    hint: 'مكالمة واردة',
    icon: 'phone-call',
    tone: 'mint',
    overlay: 'mint',
    vibration: [150, 100, 150, 100, 150, 600],
    toneHz: 990,
  },
  {
    id: 'emergency',
    label: 'تحذير طوارئ',
    hint: 'انتبه! حالة طارئة',
    icon: 'triangle-alert',
    tone: 'amber',
    overlay: 'destructive',
    vibration: [900, 200, 900, 200, 900],
    toneHz: 520,
  },
  {
    id: 'loud',
    label: 'صوت مرتفع حولك',
    hint: 'التقط الميكروفون صوتًا أعلى من الحد الذي اخترته — مصدر الصوت غير معروف',
    icon: 'activity',
    tone: 'violet',
    overlay: 'violet',
    vibration: [400, 150, 400],
    toneHz: 740,
  },
];

export function alertById(id: AlertKind): AlertDefinition {
  const found = ALERT_DEFINITIONS.find((item) => item.id === id);
  if (!found) throw new Error(`Unknown alert: ${id}`);
  return found;
}

/** الحدث الموحّد الذي يصل إلى شاشة التنبيه، من زر تجريبي أو من جهاز حقيقي. */
export type AlertEvent = {
  kind: AlertKind;
  /** نص إضافي اختياري قادم من الجهاز، مثل «جرس المدخل». */
  message?: string;
  /** مصدر الحدث: تجربة داخل التطبيق أو جهاز مربوط. */
  source: 'demo' | 'device';
  receivedAt: number;
};
