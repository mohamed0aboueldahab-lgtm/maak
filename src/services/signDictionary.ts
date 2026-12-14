import { SIGN_ITEMS, SignItem } from '../data/signs';

/**
 * مصدر بيانات القاموس.
 *
 * في النسخة القديمة كان المصدر جدول sign_videos في Supabase مع روابط موقّعة.
 * هنا المصدر هو فهرس محلي يعمل بدون إنترنت، والواجهة نفسها تسمح باستبداله
 * بمصدر شبكي لاحقًا دون تعديل الشاشة.
 */
export type SignVideoEntry = {
  itemId: string;
  /** رابط فيديو جاهز، أو null ما دام غير متاح. */
  videoUrl: string | null;
};

export type SignDictionary = {
  list: () => SignItem[];
  /** يرجع رابط الفيديو لعنصر، أو null إن لم يكن متاحًا بعد. */
  getVideoUrl: (itemId: string) => Promise<string | null>;
};

export const localDictionary: SignDictionary = {
  list: () => SIGN_ITEMS,
  async getVideoUrl() {
    return null;
  },
};

/**
 * نقطة الاستبدال: مرّر عنوان الخادم ومفتاحه هنا لاحقًا لجلب الروابط من الشبكة.
 * لا يوجد اتصال بأي خادم في هذه النسخة.
 */
export function createRemoteDictionary(_config: { url: string; key: string }): SignDictionary {
  return localDictionary;
}
