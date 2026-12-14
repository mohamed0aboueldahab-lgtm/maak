import type { Tone } from '../theme/tokens';

export type PhraseCard = {
  id: string;
  text: string;
  icon: string;
};

export type PhraseCategory = {
  id: string;
  label: string;
  tone: Tone;
  cards: PhraseCard[];
};

/** بطاقات التواصل — نفس عبارات النسخة الأصلية حرفيًا (٣٢ عبارة في خمس فئات). */
export const PHRASE_CATEGORIES: PhraseCategory[] = [
  {
    id: 'daily',
    label: 'احتياجات يومية',
    tone: 'teal',
    cards: [
      { id: 'daily-hungry', text: 'أنا جائع', icon: 'utensils' },
      { id: 'daily-thirsty', text: 'أريد أن أشرب ماء', icon: 'glass-water' },
      { id: 'daily-bathroom', text: 'أين الحمّام؟', icon: 'bath' },
      { id: 'daily-tired', text: 'أنا متعب وأريد أن أرتاح', icon: 'bed-double' },
      { id: 'daily-cold', text: 'أشعر بالبرد', icon: 'thermometer' },
      { id: 'daily-wait', text: 'انتظر قليلًا من فضلك', icon: 'clock' },
      { id: 'daily-hello', text: 'مرحبًا، كيف حالك؟', icon: 'hand' },
      { id: 'daily-fine', text: 'أنا بخير، شكرًا', icon: 'smile' },
    ],
  },
  {
    id: 'school',
    label: 'المدرسة',
    tone: 'sky',
    cards: [
      { id: 'school-repeat', text: 'أستاذ، من فضلك أعد الشرح', icon: 'repeat' },
      { id: 'school-board', text: 'من فضلك اكتب على السبورة', icon: 'presentation' },
      { id: 'school-question', text: 'عندي سؤال', icon: 'circle-question-mark' },
      { id: 'school-page', text: 'في أي صفحة نحن؟', icon: 'book-open' },
      { id: 'school-pen', text: 'هل يمكنني استعارة قلم؟', icon: 'pencil-line' },
      { id: 'school-leave', text: 'هل يمكنني الخروج؟', icon: 'door-open' },
    ],
  },
  {
    id: 'health',
    label: 'الرعاية الصحية',
    tone: 'mint',
    cards: [
      { id: 'health-deaf', text: 'أنا ضعيف السمع، من فضلك اكتب لي', icon: 'ear' },
      { id: 'health-doctor', text: 'أحتاج إلى طبيب', icon: 'stethoscope' },
      { id: 'health-pain', text: 'أشعر بألم هنا', icon: 'heart-pulse' },
      { id: 'health-medicine', text: 'متى آخذ الدواء؟', icon: 'pill' },
      { id: 'health-write', text: 'من فضلك اكتب التعليمات على ورقة', icon: 'file-text' },
      { id: 'health-explain', text: 'اشرح لي ببطء من فضلك', icon: 'message-square-text' },
    ],
  },
  {
    id: 'shopping',
    label: 'التسوّق',
    tone: 'violet',
    cards: [
      { id: 'shop-price', text: 'بكم هذا؟', icon: 'tag' },
      { id: 'shop-find', text: 'أبحث عن هذا المنتج', icon: 'package-search' },
      { id: 'shop-card', text: 'هل يمكنني الدفع بالبطاقة؟', icon: 'credit-card' },
      { id: 'shop-receipt', text: 'أريد الفاتورة من فضلك', icon: 'receipt' },
      { id: 'shop-cart', text: 'هذا كل شيء، شكرًا', icon: 'shopping-cart' },
      { id: 'shop-write', text: 'اكتب السعر من فضلك', icon: 'pencil-line' },
    ],
  },
  {
    id: 'emergency',
    label: 'الطوارئ',
    tone: 'amber',
    cards: [
      { id: 'em-help', text: 'أحتاج إلى مساعدة فورًا!', icon: 'siren' },
      { id: 'em-ambulance', text: 'اتصل بالإسعاف من فضلك (١٢٣)', icon: 'ambulance' },
      { id: 'em-police', text: 'اتصل بالشرطة من فضلك (١٢٢)', icon: 'shield-alert' },
      { id: 'em-fire', text: 'يوجد حريق! اتصل بالمطافئ (١٨٠)', icon: 'flame' },
      { id: 'em-family', text: 'من فضلك اتصل بأسرتي', icon: 'phone-call' },
      { id: 'em-lost', text: 'أنا تائه، أين أنا؟', icon: 'map-pin' },
    ],
  },
];

/** الرسائل السريعة في شاشة «اكتب وتحدث». */
export const QUICK_MESSAGES: string[] = [
  'من فضلك تحدث ببطء',
  'أنا ضعيف السمع',
  'لم أفهم، هل يمكنك التكرار؟',
  'شكرًا لك',
  'أحتاج إلى المساعدة',
  'من فضلك اكتب ما تقوله',
];
