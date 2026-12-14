/**
 * ملفات صوتية عربية مُولّدة وقت البناء (edge-tts، صوت ar-EG) — تعمل دون إنترنت
 * ولا تعتمد على أي صوت مثبّت على الجهاز. لا تعدّل هذه الملفات يدويًا.
 */

export const PHRASE_AUDIO: Record<string, number> = {
  'أنا جائع': require('../../assets/audio/phrase-00.mp3'),
  'أريد أن أشرب ماء': require('../../assets/audio/phrase-01.mp3'),
  'أين الحمّام؟': require('../../assets/audio/phrase-02.mp3'),
  'أنا متعب وأريد أن أرتاح': require('../../assets/audio/phrase-03.mp3'),
  'أشعر بالبرد': require('../../assets/audio/phrase-04.mp3'),
  'انتظر قليلًا من فضلك': require('../../assets/audio/phrase-05.mp3'),
  'مرحبًا، كيف حالك؟': require('../../assets/audio/phrase-06.mp3'),
  'أنا بخير، شكرًا': require('../../assets/audio/phrase-07.mp3'),
  'أستاذ، من فضلك أعد الشرح': require('../../assets/audio/phrase-08.mp3'),
  'من فضلك اكتب على السبورة': require('../../assets/audio/phrase-09.mp3'),
  'عندي سؤال': require('../../assets/audio/phrase-10.mp3'),
  'في أي صفحة نحن؟': require('../../assets/audio/phrase-11.mp3'),
  'هل يمكنني استعارة قلم؟': require('../../assets/audio/phrase-12.mp3'),
  'هل يمكنني الخروج؟': require('../../assets/audio/phrase-13.mp3'),
  'أنا ضعيف السمع، من فضلك اكتب لي': require('../../assets/audio/phrase-14.mp3'),
  'أحتاج إلى طبيب': require('../../assets/audio/phrase-15.mp3'),
  'أشعر بألم هنا': require('../../assets/audio/phrase-16.mp3'),
  'متى آخذ الدواء؟': require('../../assets/audio/phrase-17.mp3'),
  'من فضلك اكتب التعليمات على ورقة': require('../../assets/audio/phrase-18.mp3'),
  'اشرح لي ببطء من فضلك': require('../../assets/audio/phrase-19.mp3'),
  'بكم هذا؟': require('../../assets/audio/phrase-20.mp3'),
  'أبحث عن هذا المنتج': require('../../assets/audio/phrase-21.mp3'),
  'هل يمكنني الدفع بالبطاقة؟': require('../../assets/audio/phrase-22.mp3'),
  'أريد الفاتورة من فضلك': require('../../assets/audio/phrase-23.mp3'),
  'هذا كل شيء، شكرًا': require('../../assets/audio/phrase-24.mp3'),
  'اكتب السعر من فضلك': require('../../assets/audio/phrase-25.mp3'),
  'أحتاج إلى مساعدة فورًا!': require('../../assets/audio/phrase-26.mp3'),
  'اتصل بالإسعاف من فضلك (١٢٣)': require('../../assets/audio/phrase-27.mp3'),
  'اتصل بالشرطة من فضلك (١٢٢)': require('../../assets/audio/phrase-28.mp3'),
  'يوجد حريق! اتصل بالمطافئ (١٨٠)': require('../../assets/audio/phrase-29.mp3'),
  'من فضلك اتصل بأسرتي': require('../../assets/audio/phrase-30.mp3'),
  'أنا تائه، أين أنا؟': require('../../assets/audio/phrase-31.mp3'),
  'من فضلك تحدث ببطء': require('../../assets/audio/phrase-32.mp3'),
  'أنا ضعيف السمع': require('../../assets/audio/phrase-33.mp3'),
  'لم أفهم، هل يمكنك التكرار؟': require('../../assets/audio/phrase-34.mp3'),
  'شكرًا لك': require('../../assets/audio/phrase-35.mp3'),
  'أحتاج إلى المساعدة': require('../../assets/audio/phrase-36.mp3'),
  'من فضلك اكتب ما تقوله': require('../../assets/audio/phrase-37.mp3'),
  'هذه سرعة القراءة المختارة في الإعدادات': require('../../assets/audio/phrase-38.mp3'),
};

function normalize(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}

/** ملف صوتي مضمّن للنص، أو null إن كان نصًا حرًّا يكتبه المستخدم. */
export function audioForText(text: string): number | null {
  return PHRASE_AUDIO[normalize(text)] ?? null;
}

export const PHRASE_AUDIO_COUNT = Object.keys(PHRASE_AUDIO).length;
