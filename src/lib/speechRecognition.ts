import { Platform } from 'react-native';

/**
 * طبقة واحدة للتعرف على الكلام.
 *
 * الويب: Web Speech API الموجود في المتصفح (كروم، إيدج، سفاري).
 * الجوال: يحتاج وحدة أصلية (expo-speech-recognition) — غير مضافة في هذه النسخة،
 * لذلك تُعرض رسالة صريحة بدل أن يبدو الزر معطوبًا. التفاصيل في README.
 */

export type DialectCode = 'ar-EG' | 'ar-SA' | 'ar-AE' | 'ar-MA';

export const DIALECTS: { code: DialectCode; label: string }[] = [
  { code: 'ar-EG', label: 'العربية – مصر' },
  { code: 'ar-SA', label: 'العربية – السعودية' },
  { code: 'ar-AE', label: 'العربية – الإمارات' },
  { code: 'ar-MA', label: 'العربية – المغرب' },
];

export type RecognitionErrorCode =
  | 'not-allowed'
  | 'service-not-allowed'
  | 'audio-capture'
  | 'network'
  | 'language-not-supported'
  | 'no-speech'
  | 'aborted'
  | 'unknown';

export type RecognitionErrorInfo = { title: string; body: string; fatal: boolean };

export const RECOGNITION_ERRORS: Record<string, RecognitionErrorInfo> = {
  'not-allowed': {
    title: 'لم يُسمح باستخدام الميكروفون',
    body: 'اضغط على رمز القفل أو الميكروفون بجوار عنوان الموقع في المتصفح، واختر «السماح» للميكروفون، ثم اضغط «ابدأ الاستماع» مرة أخرى.',
    fatal: true,
  },
  'service-not-allowed': {
    title: 'خدمة التعرّف على الكلام غير متاحة',
    body: 'هذا المتصفح أو الجهاز لا يسمح حاليًا بخدمة التعرّف على الكلام. جرّب متصفح Chrome أو Edge أو Safari بأحدث إصدار.',
    fatal: true,
  },
  'audio-capture': {
    title: 'لم يتم العثور على ميكروفون',
    body: 'تأكد أن الميكروفون متصل ويعمل، وأنه غير مستخدم في تطبيق آخر.',
    fatal: true,
  },
  network: {
    title: 'تحويل الكلام إلى نص يحتاج إنترنت',
    body: 'النسخة الحالية من تحويل الكلام إلى نص تعمل عبر الإنترنت فقط، ولا تعمل دون اتصال. وصّل الجهاز بالشبكة ثم اضغط «ابدأ الاستماع» مرة أخرى.',
    fatal: true,
  },
  'language-not-supported': {
    title: 'اللهجة المختارة غير مدعومة',
    body: 'جرّب اختيار لهجة عربية أخرى من القائمة.',
    fatal: true,
  },
  'no-speech': {
    title: 'لم نسمع كلامًا',
    body: 'لم يصل صوت إلى الميكروفون. اقترب من الجهاز وتحدّث بوضوح.',
    fatal: false,
  },
  unknown: {
    title: 'توقف الاستماع بسبب خطأ',
    body: 'حدث خطأ غير متوقع في خدمة التعرّف على الكلام. حاول مرة أخرى.',
    fatal: true,
  },
};

type RecognitionHandlers = {
  onPartial?: (text: string) => void;
  onFinal?: (text: string) => void;
  onStateChange?: (state: 'idle' | 'starting' | 'listening') => void;
  onError?: (code: RecognitionErrorCode, info: RecognitionErrorInfo) => void;
  onSilence?: () => void;
};

export type Recognizer = {
  start: () => void;
  stop: () => void;
  setLanguage: (code: DialectCode) => void;
};

type SpeechRecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
};

type SpeechRecognitionEventLike = {
  resultIndex: number;
  results: ArrayLike<{ isFinal: boolean; 0?: { transcript?: string } }>;
};

declare global {
  interface Window {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  }
}

export const OFFLINE_RECOGNITION_ERROR: RecognitionErrorInfo = {
  title: 'تحويل الكلام إلى نص يحتاج إنترنت',
  body: 'النسخة الحالية من تحويل الكلام إلى نص تعمل عبر الإنترنت فقط، ولا تعمل دون اتصال. وصّل الجهاز بالشبكة ثم حاول مرة أخرى.',
  fatal: true,
};

/** هل الجهاز غير متصل الآن؟ (التحقق للمتصفح فقط) */
export function isOffline(): boolean {
  if (Platform.OS !== 'web') return false;
  if (typeof navigator === 'undefined') return false;
  return navigator.onLine === false;
}

export function getRecognitionCtor(): (new () => SpeechRecognitionLike) | null {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return null;
  return window.SpeechRecognition ?? window.webkitSpeechRecognition ?? null;
}

export function recognitionSupported(): boolean {
  return getRecognitionCtor() !== null;
}

export function isSecureContext(): boolean {
  if (Platform.OS !== 'web') return true;
  return typeof window !== 'undefined' ? window.isSecureContext : false;
}

/**
 * ينشئ مستمعًا مستمرًّا يعيد تشغيل نفسه تلقائيًا بعد كل صمت،
 * كما كان في النسخة الأصلية.
 */
export function createRecognizer(handlers: RecognitionHandlers, initialDialect: DialectCode): Recognizer | null {
  const Ctor = getRecognitionCtor();
  if (!Ctor) return null;

  let recognition: SpeechRecognitionLike | null = null;
  let keepAlive = false;
  let dialect: DialectCode = initialDialect;
  let restartTimer: ReturnType<typeof setTimeout> | null = null;

  const build = () => {
    const instance = new Ctor();
    instance.lang = dialect;
    instance.continuous = true;
    instance.interimResults = true;

    instance.onstart = () => handlers.onStateChange?.('listening');

    instance.onresult = (event) => {
      let interim = '';
      let finalText = '';
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const result = event.results[index];
        if (!result) continue;
        const transcript = result[0]?.transcript ?? '';
        if (result.isFinal) finalText += transcript;
        else interim += transcript;
      }
      if (finalText.trim()) handlers.onFinal?.(finalText.trim());
      handlers.onPartial?.(interim);
    };

    instance.onerror = (event) => {
      if (event.error === 'aborted') return;
      if (event.error === 'no-speech') {
        handlers.onSilence?.();
        return;
      }
      const code = (event.error as RecognitionErrorCode) ?? 'unknown';
      const info = RECOGNITION_ERRORS[code] ?? RECOGNITION_ERRORS.unknown;
      if (info.fatal) keepAlive = false;
      handlers.onError?.(code, info);
    };

    instance.onend = () => {
      handlers.onPartial?.('');
      if (keepAlive) {
        restartTimer = setTimeout(() => {
          if (!keepAlive) return;
          try {
            instance.start();
          } catch {
            keepAlive = false;
            handlers.onStateChange?.('idle');
          }
        }, 250);
      } else {
        handlers.onStateChange?.('idle');
      }
    };

    return instance;
  };

  return {
    start: () => {
      recognition?.abort();
      recognition = build();
      keepAlive = true;
      handlers.onStateChange?.('starting');
      try {
        recognition.start();
      } catch {
        keepAlive = false;
        handlers.onStateChange?.('idle');
        handlers.onError?.('unknown', {
          title: 'تعذّر بدء الاستماع',
          body: 'حاول مرة أخرى بعد لحظة.',
          fatal: true,
        });
      }
    },
    stop: () => {
      keepAlive = false;
      if (restartTimer) clearTimeout(restartTimer);
      recognition?.stop();
      handlers.onStateChange?.('idle');
    },
    setLanguage: (code: DialectCode) => {
      dialect = code;
    },
  };
}
