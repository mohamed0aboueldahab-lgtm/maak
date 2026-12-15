/**
 * قاموس لغة الإشارة — فهرس محلي يعمل بدون إنترنت.
 *
 * الفيديوهات التي تظهر هنا مرخّصة استخدامًا صريحًا، ومصدرها مذكور في
 * `src/data/signLicences.ts` وفي شاشة «الترخيص والمصادر».
 *
 * أما فيديوهات النسخة القديمة فلم تُنسخ: كانت تحمل علامة SignCon، وهي محتوى
 * طرف ثالث بلا ترخيص منشور، وحقوقها لم تُسوَ بعد.
 */

import { SIGN_VIDEO_ASSETS } from './signVideos';

export type SignCategoryId = 'letters' | 'numbers' | 'words';

export type SignCategory = {
  id: SignCategoryId;
  label: string;
  description: string;
};

export const SIGN_CATEGORIES: SignCategory[] = [
  { id: 'letters', label: 'الحروف العربية', description: 'حروف الأبجدية بلغة الإشارة المصرية' },
  { id: 'numbers', label: 'الأرقام', description: 'الأرقام من صفر إلى عشرة' },
  { id: 'words', label: 'كلمات يومية', description: 'كلمات نستخدمها كل يوم' },
];

/** حالة العنصر من ناحية الفيديو. */
export type SignSourceVideo =
  /** الفيديو مضمّن ومرخّص. لا يوجد عنصر بلا فيديو في القاموس. */
  | 'licensed';

export type SignItem = {
  id: string;
  label: string;
  category: SignCategoryId;
  /** حالة النسخة القديمة — لا تعني توفر فيديو الآن. */
  sourceVideo: SignSourceVideo;
};

export function videosFor(itemId: string): number[] {
  return SIGN_VIDEO_ASSETS[itemId] ?? [];
}

export function hasLicensedVideo(itemId: string): boolean {
  return videosFor(itemId).length > 0;
}

const LETTERS: [string, string][] = [
  ['alef', 'أ'],
  ['baa', 'ب'],
  ['taa', 'ت'],
  ['thaa', 'ث'],
  ['jeem', 'ج'],
  ['haa', 'ح'],
  ['khaa', 'خ'],
  ['dal', 'د'],
  ['thal', 'ذ'],
  ['raa', 'ر'],
  ['zay', 'ز'],
  ['seen', 'س'],
  ['sheen', 'ش'],
  ['sad', 'ص'],
  ['dad', 'ض'],
  ['taa2', 'ط'],
  ['zaa', 'ظ'],
  ['ain', 'ع'],
  ['ghain', 'غ'],
  ['faa', 'ف'],
  ['qaf', 'ق'],
  ['kaf', 'ك'],
  ['lam', 'ل'],
  ['meem', 'م'],
  ['noon', 'ن'],
  ['ha', 'هـ'],
  ['waw', 'و'],
  ['yaa', 'ي'],
];

const NUMBERS: [string, string][] = [
  ['0', '٠ صفر'],
  ['1', '١ واحد'],
  ['2', '٢ اثنان'],
  ['3', '٣ ثلاثة'],
  ['4', '٤ أربعة'],
  ['5', '٥ خمسة'],
  ['6', '٦ ستة'],
  ['7', '٧ سبعة'],
  ['8', '٨ ثمانية'],
  ['9', '٩ تسعة'],
  ['10', '١٠ عشرة'],
];

const WORDS: [string, string][] = [
  ['father', 'أب'],
  ['akhoia', 'أخويا'],
  ['alam', 'ألم'],
  ['oda', 'أوضة'],
  ['ehtrem-nfsk', 'احترم نفسك'],
  ['ermy-wra-dhrk', 'ارمي ورا ضهرك'],
  ['efrdha', 'افردها'],
  ['elnhrda', 'النهاردة'],
  ['bhab', 'بحب'],
  ['bsor3a', 'بسرعة'],
  ['bkrh', 'بكره'],
  ['t3ban', 'تعبان'],
  ['tmam', 'تمام'],
  ['gomma', 'جمعة'],
  ['hba-hba', 'حبة حبة'],
  ['hta-hta', 'حتة حتة'],
  ['harmy', 'حرامي'],
  ['helw-awy', 'حلو أوي'],
  ['khaif', 'خايف'],
  ['khatbty', 'خطيبتي'],
  ['khaly-balk', 'خلي بالك'],
  ['docktor', 'دكتور'],
  ['delwaty', 'دلوقتي'],
  ['sbak', 'سباك'],
  ['shar3', 'شارع'],
  ['shbak', 'شباك'],
  ['sahby', 'صاحبي'],
  ['sabhl-elkheer', 'صباح الخير'],
  ['sabhlala', 'صباح الفل'],
  ['sadak', 'صدق'],
  ['3amel-eh', 'عامل إيه'],
  ['3waz', 'عايز'],
  ['3rabia', 'عربية'],
  ['3ieb', 'عيب'],
  ['fatan', 'فتان'],
  ['fokk-many', 'فكماني'],
  ['flos', 'فلوس'],
  ['fe-sark', 'في سرك'],
  ['ktab', 'كتاب'],
  ['kdab', 'كداب'],
  ['kolya', 'كلية'],
  ['mashy', 'ماشي'],
  ['meraty', 'مراتي'],
  ['msh-3waz', 'مش عايز'],
  ['mash-mashy', 'مش ماشي'],
  ['moshwash', 'مشوش'],
  ['mafish', 'مفيش'],
  ['makar', 'مكر'],
  ['manzel', 'منزل'],
  ['mohands', 'مهندس'],
  ['whda-whda', 'وحدة وحدة'],
  ['whashny', 'وحشتني'],
  ['yallhwy', 'يا لهوي'],
  ['yabky', 'يبكي'],
  ['y7takr', 'يحتكر'],
  ['yshtm', 'يشتم'],
  ['yadhk', 'يضحك'],
];
/** العناصر التي كان لها فيديو في النسخة القديمة (٤١ عنصرًا). */
const HAD_VIDEO = new Set([
  ...LETTERS.map(([id]) => `letter-${id}`),
  'number-1',
  'number-2',
  'word-doctor',
  'word-family',
  'word-father',
  'word-good-morning',
  'word-hello',
  'word-help',
  'word-mother',
  'word-no',
  'word-school',
  'word-sorry',
  'word-thanks',
]);

export const SIGN_ITEMS: SignItem[] = WORDS.map(([id, label]) => ({
  id: `word-${id}`,
  label,
  category: 'words' as const,
  sourceVideo: 'licensed' as const,
})).filter((item) => hasLicensedVideo(item.id));
export function signsByCategory(category: SignCategoryId): SignItem[] {
  return SIGN_ITEMS.filter((item) => item.category === category);
}

export function signById(id: string): SignItem | undefined {
  return SIGN_ITEMS.find((item) => item.id === id);
}

export function signStats(category: SignCategoryId) {
  const items = signsByCategory(category);
  const ready = items.filter((item) => hasLicensedVideo(item.id)).length;
  const pending = items.filter((item) => item.sourceVideo === 'rights-pending').length;
  return { total: items.length, ready, pending, missing: items.length - pending };
}

export function totalVideoCount(): number {
  return SIGN_ITEMS.filter((item) => hasLicensedVideo(item.id)).reduce(
    (sum, item) => sum + videosFor(item.id).length,
    0,
  );
}
