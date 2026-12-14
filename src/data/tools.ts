import type { Tone } from '../theme/tokens';

export type ToolTile = {
  href: string;
  title: string;
  hint: string;
  icon: string;
  tone: Tone;
};

/**
 * أدوات الشاشة الرئيسية. الشبكة تُبنى من هذه القائمة، فأي أداة جديدة
 * (مثل الترجمة بالكاميرا) تُضاف هنا فقط دون تعديل الشاشة.
 */
export const TOOLS: ToolTile[] = [
  {
    href: '/speech',
    title: 'حوّل الكلام إلى نص',
    hint: 'اقرأ ما يقوله الآخرون مكتوبًا',
    icon: 'mic',
    tone: 'teal',
  },
  {
    href: '/speak',
    title: 'اكتب وتحدث',
    hint: 'اكتب رسالتك ليقرأها التطبيق بصوت عالٍ',
    icon: 'keyboard',
    tone: 'sky',
  },
  {
    href: '/alerts',
    title: 'التنبيهات المرئية',
    hint: 'جرس الباب، المنبّه، الهاتف، والطوارئ',
    icon: 'bell-ring',
    tone: 'amber',
  },
  {
    href: '/cards',
    title: 'بطاقات التواصل',
    hint: 'عبارات جاهزة لكل موقف',
    icon: 'layout-grid',
    tone: 'violet',
  },
  {
    href: '/signs',
    title: 'قاموس لغة الإشارة',
    hint: 'فيديوهات لغة الإشارة المصرية',
    icon: 'hand',
    tone: 'mint',
  },
  {
    href: '/conversation',
    title: 'محادثة مباشرة',
    hint: 'شاشة واحدة للشخصين: تكتب أو تتحدث، ويظهر الكلام مكتوبًا',
    icon: 'arrow-left-right',
    tone: 'sky',
  },
];
