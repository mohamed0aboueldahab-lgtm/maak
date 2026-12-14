import AsyncStorage from '@react-native-async-storage/async-storage';

import { PHRASE_CATEGORIES, PhraseCard } from '../data/phrases';

export const CARDS_KEY = 'maak.cards.v1';

export type CardState = {
  /** معرّفات البطاقات المفضّلة. */
  favorites: string[];
  /** ترتيب مخصّص لكل فئة (معرّفات فقط). */
  order: Record<string, string[]>;
  /** بطاقات أضافها المستخدم بنفسه. */
  custom: (PhraseCard & { category: string })[];
};

export const EMPTY_CARD_STATE: CardState = { favorites: [], order: {}, custom: [] };

export async function loadCardState(): Promise<CardState> {
  try {
    const raw = await AsyncStorage.getItem(CARDS_KEY);
    if (!raw) return EMPTY_CARD_STATE;
    const parsed = JSON.parse(raw) as Partial<CardState>;
    return {
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
      order: parsed.order && typeof parsed.order === 'object' ? parsed.order : {},
      custom: Array.isArray(parsed.custom) ? parsed.custom : [],
    };
  } catch {
    return EMPTY_CARD_STATE;
  }
}

export async function saveCardState(state: CardState): Promise<void> {
  try {
    await AsyncStorage.setItem(CARDS_KEY, JSON.stringify(state));
  } catch {
    // الحفظ قد يفشل في التصفح الخاص — لا نُسقط الشاشة بسببه
  }
}

/** يدمج البطاقات المخصّصة مع الأصلية ويطبّق الترتيب المحفوظ. */
export function cardsForCategory(state: CardState, categoryId: string): PhraseCard[] {
  const base = PHRASE_CATEGORIES.find((category) => category.id === categoryId)?.cards ?? [];
  const custom = state.custom.filter((card) => card.category === categoryId);
  const all = [...base, ...custom];
  const order = state.order[categoryId];
  if (!order || order.length === 0) return all;
  const position = new Map(order.map((id, index) => [id, index]));
  return [...all].sort((a, b) => {
    const pa = position.has(a.id) ? (position.get(a.id) as number) : Number.MAX_SAFE_INTEGER;
    const pb = position.has(b.id) ? (position.get(b.id) as number) : Number.MAX_SAFE_INTEGER;
    return pa - pb;
  });
}

export function allCards(state: CardState): PhraseCard[] {
  return [
    ...PHRASE_CATEGORIES.flatMap((category) => category.cards),
    ...state.custom,
  ];
}
