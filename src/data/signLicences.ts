/**
 * سجل تراخيص فيديوهات القاموس.
 *
 * كل فيديو داخل التطبيق يجب أن يكون له سطر هنا. لا يُضاف فيديو بلا ترخيص.
 */

export type SignLicence = {
  id: string;
  /** اسم مجموعة البيانات كما نشره أصحابها. */
  dataset: string;
  authors: string;
  institution: string;
  year: number;
  doi: string;
  sourceUrl: string;
  licence: string;
  licenceUrl: string;
  /** ما استُخدم منها بالضبط. */
  usedFor: string;
  /** ما غيّرناه في الملفات. */
  changes: string;
};

export const SIGN_LICENCES: SignLicence[] = [
  {
    id: 'zenodo-8035320',
    dataset: 'Arabic words sign language video dataset',
    authors: 'Alaa Yahia, Farah Allam, Nathalie Naguib, Alaa Othman, Haidy Attia',
    institution: 'Egyptian Chinese University',
    year: 2023,
    doi: '10.5281/zenodo.8035320',
    sourceUrl: 'https://zenodo.org/records/8035320',
    licence: 'Creative Commons Attribution 4.0 International (CC BY 4.0)',
    licenceUrl: 'https://creativecommons.org/licenses/by/4.0/',
    usedFor: 'كلمة «أب» — خمس مقاطع من متحدثين مختلفين',
    changes: 'قصّ وتصغير الدقة إلى 720 بكسل وإعادة ترميز للويب، بلا أي تعديل في مضمون الإشارة.',
  },
];

export function licenceFor(itemId: string): SignLicence | undefined {
  if (itemId === 'word-father') return SIGN_LICENCES[0];
  return undefined;
}
