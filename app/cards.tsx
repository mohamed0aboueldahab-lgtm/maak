import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { AppText } from '../src/components/AppText';
import { Button } from '../src/components/Button';
import { FullscreenMessage } from '../src/components/FullscreenMessage';
import { Icon } from '../src/components/Icon';
import { Screen } from '../src/components/layout';
import { Notice, NoticeText } from '../src/components/Notice';
import { PageHeader } from '../src/components/PageHeader';
import { PHRASE_CATEGORIES, PhraseCard } from '../src/data/phrases';
import { CARD_TEXTS } from '../src/data/dialects';
import { useSettings } from '../src/settings/SettingsContext';
import { cardsForCategory, CardState, EMPTY_CARD_STATE, loadCardState, saveCardState } from '../src/lib/cards';
import { useTheme } from '../src/theme/ThemeProvider';

export default function CardsScreen() {
  const theme = useTheme();
  const { settings } = useSettings();
  const dialectTexts = CARD_TEXTS[settings.dialect] ?? CARD_TEXTS['ar-EG'];
  const [state, setState] = useState<CardState>(EMPTY_CARD_STATE);
  const [categoryId, setCategoryId] = useState('daily');
  const [open, setOpen] = useState<PhraseCard | null>(null);
  const [editing, setEditing] = useState(false);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    loadCardState().then(setState);
  }, []);

  const commit = useCallback((next: CardState) => {
    setState(next);
    saveCardState(next);
  }, []);

  // ترتيب البطاقات الأصلية يطابق ترتيب نصوص اللهجة
  const baseOrder = useMemo(() => PHRASE_CATEGORIES.flatMap((category) => category.cards), []);
  const textFor = useCallback(
    (card: PhraseCard) => {
      const index = baseOrder.findIndex((item) => item.id === card.id);
      if (index < 0) return card.text;
      return dialectTexts[index] ?? card.text;
    },
    [baseOrder, dialectTexts],
  );

  const favorites = useMemo(
    () => baseOrder.filter((card) => state.favorites.includes(card.id)).map((card) => ({ ...card, text: textFor(card) })),
    [state.favorites, baseOrder, textFor],
  );

  const showingFavorites = categoryId === 'favorites';
  const activeCategory = PHRASE_CATEGORIES.find((category) => category.id === categoryId);
  const tone = theme.tone(activeCategory?.tone ?? 'violet');
  const cards = useMemo(
    () =>
      (showingFavorites ? favorites : cardsForCategory(state, categoryId)).map((card) => ({
        ...card,
        text: textFor(card),
      })),
    [showingFavorites, favorites, state, categoryId, textFor],
  );

  const toggleFavorite = (id: string) => {
    const isFavorite = state.favorites.includes(id);
    commit({
      ...state,
      favorites: isFavorite ? state.favorites.filter((item) => item !== id) : [...state.favorites, id],
    });
  };

  const move = (id: string, direction: -1 | 1) => {
    const ids = cards.map((card) => card.id);
    const index = ids.indexOf(id);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= ids.length) return;
    const next = [...ids];
    [next[index], next[target]] = [next[target], next[index]];
    commit({ ...state, order: { ...state.order, [categoryId]: next } });
  };

  return (
    <Screen>
      <PageHeader
        title="بطاقات التواصل"
        description="اختر الفئة، ثم اضغط على البطاقة لعرضها بخط كبير على الشاشة."
        icon="layout-grid"
        tone="violet"
      />

      <View style={styles.tabs}>
        {favorites.length > 0 ? (
          <CategoryTab
            label={`المفضلة (${favorites.length})`}
            selected={showingFavorites}
            tone="violet"
            onPress={() => setCategoryId('favorites')}
          />
        ) : null}
        {PHRASE_CATEGORIES.map((category) => (
          <CategoryTab
            key={category.id}
            label={category.label}
            selected={category.id === categoryId}
            tone={category.tone}
            onPress={() => setCategoryId(category.id)}
          />
        ))}
      </View>

      <View style={styles.toolbar}>
        <Button
          label={editing ? 'إنهاء الترتيب' : 'ترتيب وإضافة'}
          icon={editing ? 'check' : 'pencil'}
          variant={editing ? 'primary' : 'outline'}
          size="md"
          onPress={() => setEditing((value) => !value)}
        />
        <Button label="أضف بطاقة" icon="plus-circle" variant="soft" size="md" onPress={() => setAdding(true)} />
      </View>

      {editing ? (
        <Notice>
          <NoticeText>
            استخدم السهمين لتغيير ترتيب البطاقة. بطاقاتك الخاصة يمكن حذفها من هنا. الترتيب والمفضلة محفوظان
            على هذا الجهاز.
          </NoticeText>
        </Notice>
      ) : null}

      {cards.length === 0 ? (
        <Notice title="لا توجد بطاقات هنا بعد">
          <NoticeText>أضف بطاقة من زر «أضف بطاقة» أو اختر فئة أخرى.</NoticeText>
        </Notice>
      ) : null}

      <View style={styles.grid}>
        {cards.map((card) => {
          const isFavorite = state.favorites.includes(card.id);
          const isCustom = state.custom.some((item) => item.id === card.id);
          return (
            <View key={card.id} style={styles.cell}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={card.text}
                onPress={() => setOpen(card)}
                style={({ pressed }) => [
                  styles.card,
                  {
                    backgroundColor: tone.soft,
                    borderRadius: theme.radius.xl,
                    opacity: pressed ? 0.9 : 1,
                  },
                  theme.shadow.soft,
                ]}
              >
                <View style={[styles.cardIcon, { backgroundColor: tone.strong }]}>
                  <Icon name={card.icon} size={34} color={theme.colors.tileForeground} />
                </View>
                <AppText size={19} weight={700} display align="center" style={styles.cardText}>
                  {card.text}
                </AppText>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel={isFavorite ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}
                hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                onPress={() => toggleFavorite(card.id)}
                style={[styles.starButton, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}
              >
                <Icon
                  name="star"
                  size={18}
                  color={isFavorite ? theme.colors.warning : theme.colors.mutedForeground}
                />
              </Pressable>

              {editing ? (
                <View style={styles.editRow}>
                  <Button icon="arrow-up" size="icon" variant="outline" accessibilityLabel="تحريك لأعلى" onPress={() => move(card.id, -1)} />
                  <Button icon="arrow-down" size="icon" variant="outline" accessibilityLabel="تحريك لأسفل" onPress={() => move(card.id, 1)} />
                  {isCustom ? (
                    <Button
                      icon="trash-2"
                      size="icon"
                      variant="danger"
                      accessibilityLabel="حذف البطاقة"
                      onPress={() =>
                        commit({
                          ...state,
                          custom: state.custom.filter((item) => item.id !== card.id),
                          favorites: state.favorites.filter((id) => id !== card.id),
                        })
                      }
                    />
                  ) : null}
                </View>
              ) : null}
            </View>
          );
        })}
      </View>

      <FullscreenMessage
        visible={open !== null}
        text={open?.text ?? ''}
        icon={open?.icon}
        onClose={() => setOpen(null)}
      />

      <AddCardModal
        visible={adding}
        onClose={() => setAdding(false)}
        onAdd={(text, category) => {
          const card: PhraseCard & { category: string } = {
            id: `custom-${Date.now()}`,
            text,
            icon: 'message-square-text',
            category,
          };
          commit({ ...state, custom: [...state.custom, card] });
          setCategoryId(category);
          setAdding(false);
        }}
      />
    </Screen>
  );
}

function CategoryTab({
  label,
  selected,
  tone,
  onPress,
}: {
  label: string;
  selected: boolean;
  tone: 'teal' | 'sky' | 'violet' | 'mint' | 'amber';
  onPress: () => void;
}) {
  const theme = useTheme();
  const colors = theme.tone(tone);
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[
        styles.tab,
        {
          backgroundColor: selected ? colors.strong : theme.colors.card,
          borderColor: selected ? 'transparent' : theme.colors.border,
        },
      ]}
    >
      <AppText size={16} weight={700} color={selected ? theme.colors.tileForeground : theme.colors.foreground}>
        {label}
      </AppText>
    </Pressable>
  );
}

function AddCardModal({
  visible,
  onClose,
  onAdd,
}: {
  visible: boolean;
  onClose: () => void;
  onAdd: (text: string, category: string) => void;
}) {
  const theme = useTheme();
  const [text, setText] = useState('');
  const [category, setCategory] = useState('daily');

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.modalBackdrop}>
        <ScrollView
          style={[styles.modalCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}
          contentContainerStyle={styles.modalContent}
        >
          <AppText size={22} weight={700}>
            بطاقة جديدة
          </AppText>
          <AppText size={15} color={theme.colors.mutedForeground}>
            اكتب العبارة التي تحتاجها، وستُحفظ على جهازك.
          </AppText>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="مثال: أنا أصم، من فضلك اكتب لي"
            placeholderTextColor={theme.colors.mutedForeground}
            multiline
            style={[
              styles.modalInput,
              {
                borderColor: theme.colors.input,
                color: theme.colors.foreground,
                fontFamily: theme.font(600),
                fontSize: theme.fs(18),
              },
            ]}
          />
          <AppText size={15} weight={600}>
            الفئة
          </AppText>
          <View style={styles.tabs}>
            {PHRASE_CATEGORIES.map((item) => (
              <CategoryTab
                key={item.id}
                label={item.label}
                selected={item.id === category}
                tone={item.tone}
                onPress={() => setCategory(item.id)}
              />
            ))}
          </View>
          <View style={styles.modalActions}>
            <Button label="إلغاء" variant="outline" size="md" onPress={onClose} />
            <Button
              label="حفظ"
              icon="check"
              size="md"
              disabled={!text.trim()}
              onPress={() => {
                onAdd(text.trim(), category);
                setText('');
              }}
            />
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  tabs: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tab: {
    minHeight: 48,
    borderRadius: 999,
    borderWidth: 2,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  toolbar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  cell: {
    flexGrow: 1,
    flexBasis: 160,
    minWidth: 150,
  },
  card: {
    minHeight: 168,
    padding: 14,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  cardIcon: {
    width: 66,
    height: 66,
    borderRadius: 33,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardText: {
    lineHeight: 30,
  },
  starButton: {
    position: 'absolute',
    top: 8,
    start: 8,
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 6,
    justifyContent: 'center',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(13,33,49,0.55)',
    justifyContent: 'center',
    padding: 16,
  },
  modalCard: {
    maxHeight: '88%',
    borderRadius: 24,
    borderWidth: 1,
    alignSelf: 'center',
    width: '100%',
    maxWidth: 520,
  },
  modalContent: {
    padding: 20,
    gap: 12,
  },
  modalInput: {
    minHeight: 90,
    borderWidth: 2,
    borderRadius: 14,
    padding: 12,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    gap: 10,
  },
});
