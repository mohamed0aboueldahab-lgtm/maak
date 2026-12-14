/**
 * الترجمة بالكاميرا — واجهة فقط في هذه النسخة.
 *
 * الخطة: أصابع لغة الإشارة الأمريكية (٢٦ حرفًا + الأرقام) تعمل على الجهاز
 * نفسِه باستخدام MediaPipe أو نموذج TensorFlow Lite صغير، ثم تُقرأ النتيجة
 * بصوت عبر خدمة القراءة الموجودة (lib/speech.ts).
 *
 * أي تنفيذ مستقبلي يلتزم بهذا الشكل فقط، فلا تحتاج بقية الشاشات إلى تعديل.
 */

export type RecognitionFrame = {
  /** صورة الإطار، مُرمَّزة كما يطلبها النموذج. */
  data: unknown;
};

export type SignTranslator = {
  ready: () => Promise<boolean>;
  /** يأخذ إطارًا ويرجع النص المتعرَّف عليه، أو null إن لم يتعرّف على شيء. */
  translateFrame: (frame: RecognitionFrame) => Promise<string | null>;
  dispose: () => Promise<void>;
};

export const VISION_STATUS = {
  implemented: false,
  planned: 'أصابع لغة الإشارة الأمريكية (حروف + أرقام) على الجهاز، ثم قراءة النص بصوت.',
  needs: ['كاميرا', 'نموذج على الجهاز (MediaPipe / TensorFlow Lite)', 'إذن الكاميرا في app.json'],
};

/** بديل مؤقت: لا يتعرّف على شيء، ولا يفتح الكاميرا. */
export function createSignTranslator(): SignTranslator {
  return {
    async ready() {
      return false;
    },
    async translateFrame() {
      return null;
    },
    async dispose() {
      // لا شيء
    },
  };
}
