import type { AlertEvent } from '../data/alerts';

/**
 * مستقبل الإشعارات — المكان الذي يُركَّب فيه معالج الدفع.
 *
 * في النسخة الحالية لا يوجد تسجيل إشعارات ولا خادم. عند إضافة الخدمة:
 *
 *   1. أضف expo-notifications وسجّل رمز الجهاز.
 *   2. خزّن الرمز مع رمز الاقتران في خدمة الأجهزة (services/devices.ts).
 *   3. عند وصول إشعار، استدعِ handleIncomingNotification أدناه.
 *
 * وستصل النتيجة إلى نفس مسار العرض الذي تستخدمه الأزرار التجريبية،
 * دون أي نسخة ثانية من شاشة التنبيه.
 */

export type PushPayload = {
  kind: AlertEvent['kind'];
  message?: string;
};

type AlertSink = (event: AlertEvent) => void;

let sink: AlertSink | null = null;

/** يسجّل مركز التنبيه نفسه كجهة العرض الوحيدة. */
export function setAlertSink(next: AlertSink | null): void {
  sink = next;
}

/**
 * نقطة الدخول الموحّدة: أي حدث تنبيه، من زر تجريبي أو من إشعار قادم من جهاز،
 * يمر من هنا.
 */
export function handleIncomingNotification(payload: PushPayload): boolean {
  if (!sink) return false;
  sink({
    kind: payload.kind,
    message: payload.message,
    source: 'device',
    receivedAt: Date.now(),
  });
  return true;
}

export const PUSH_STATUS = {
  implemented: false,
  needs: [
    'خدمة إشعارات (Expo Push أو FCM/APNs) لتسجيل رمز الجهاز',
    'نقطة وصول واحدة تستقبل webhook من الجهاز وتوزّعه على الأجهزة المسجّلة',
    'رمز اقتران يربط الجهاز بصاحب التطبيق',
  ],
};
