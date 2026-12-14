import * as Speech from 'expo-speech';

export type VoiceInfo = { identifier: string; name: string; language: string };

const ARABIC = /[\u0600-\u06FF\u0750-\u077F]/g;
const LATIN = /[A-Za-z]/g;

/**
 * يخمّن لغة النص من حروفه. الهدف عملي لا لغوي: العربية تُقرأ بصوت عربي،
 * واللاتينية بصوت إنجليزي، بدل أن يُقرأ كل شيء بصوت عربي كما كان في النسخة القديمة.
 */
export function detectLanguage(text: string): string {
  const arabic = (text.match(ARABIC) ?? []).length;
  const latin = (text.match(LATIN) ?? []).length;
  if (arabic === 0 && latin === 0) return 'ar';
  return latin > arabic ? 'en' : 'ar';
}

export function languageLabel(language: string): string {
  if (language.startsWith('ar')) return 'العربية';
  if (language.startsWith('en')) return 'الإنجليزية';
  return language;
}

export async function loadVoices(): Promise<VoiceInfo[]> {
  try {
    const voices = await Speech.getAvailableVoicesAsync();
    return voices.map((voice) => ({
      identifier: voice.identifier,
      name: voice.name,
      language: voice.language ?? '',
    }));
  } catch {
    return [];
  }
}

/** يختار أقرب صوت للغة المطلوبة: مطابقة تامة، ثم نفس اللغة بأي لهجة. */
export function pickVoice(voices: VoiceInfo[], language: string): VoiceInfo | null {
  const target = language.toLowerCase();
  const exact = voices.find((voice) => voice.language.toLowerCase() === target);
  if (exact) return exact;
  const sameLanguage = voices.find((voice) => voice.language.toLowerCase().startsWith(`${target}-`));
  if (sameLanguage) return sameLanguage;
  return null;
}

export function voicesForLanguage(voices: VoiceInfo[], language: string): VoiceInfo[] {
  const target = language.toLowerCase();
  return voices.filter((voice) => voice.language.toLowerCase().startsWith(target));
}

export type SpeakOptions = {
  rate?: number;
  language?: string;
  voiceIdentifier?: string | null;
  onDone?: () => void;
  onStart?: () => void;
  onError?: () => void;
};

/** يقرأ النص بصوت مسموع، مع اختيار الصوت حسب لغة النص. */
export async function speak(text: string, options: SpeakOptions = {}): Promise<boolean> {
  const trimmed = text.trim();
  if (!trimmed) return false;

  const language = options.language ?? detectLanguage(trimmed);
  let voiceIdentifier = options.voiceIdentifier ?? null;

  if (!voiceIdentifier) {
    const voices = await loadVoices();
    voiceIdentifier = pickVoice(voices, language)?.identifier ?? null;
  }

  await Speech.stop();
  Speech.speak(trimmed, {
    language,
    voice: voiceIdentifier ?? undefined,
    rate: options.rate ?? 1,
    onStart: options.onStart,
    onDone: options.onDone,
    onStopped: options.onDone,
    onError: options.onError,
  });
  return true;
}

export function stopSpeaking(): void {
  Speech.stop();
}
