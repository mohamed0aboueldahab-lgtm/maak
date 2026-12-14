import { useLocalSearchParams, useRouter } from 'expo-router';
import { useVideoPlayer, VideoView } from 'expo-video';
import React, { useEffect, useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '../src/components/AppText';
import { Button } from '../src/components/Button';
import { Icon } from '../src/components/Icon';
import { Screen } from '../src/components/layout';
import { Notice, NoticeText } from '../src/components/Notice';
import { PageHeader } from '../src/components/PageHeader';
import {
  SIGN_CATEGORIES,
  SignCategoryId,
  SignItem,
  hasLicensedVideo,
  signById,
  signStats,
  signsByCategory,
  videosFor,
} from '../src/data/signs';
import { licenceFor } from '../src/data/signLicences';
import { useTheme } from '../src/theme/ThemeProvider';

export default function SignsScreen() {
  const theme = useTheme();
  const params = useLocalSearchParams<{ sign?: string }>();
  const [categoryId, setCategoryId] = useState<SignCategoryId>('words');
  const [open, setOpen] = useState<SignItem | null>(null);

  // رابط مباشر لعنصر واحد: /signs?sign=word-father
  useEffect(() => {
    if (typeof params.sign === 'string' && params.sign) {
      const item = signById(params.sign);
      if (item) {
        setCategoryId(item.category);
        setOpen(item);
      }
    }
  }, [params.sign]);

  const items = useMemo(() => signsByCategory(categoryId), [categoryId]);
  const stats = useMemo(() => signStats(categoryId), [categoryId]);

  return (
    <Screen>
      <PageHeader
        title="قاموس لغة الإشارة"
        description="فيديوهات حقيقية للكلمات المتاحة، وفهرس كامل للحروف والأرقام والكلمات يعمل بدون إنترنت."
        icon="hand"
        tone="mint"
      />

      <View style={styles.tabs}>
        {SIGN_CATEGORIES.map((category) => {
          const selected = category.id === categoryId;
          return (
            <Pressable
              key={category.id}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              onPress={() => setCategoryId(category.id)}
              style={[
                styles.tab,
                {
                  backgroundColor: selected ? theme.colors.tileMintStrong : theme.colors.card,
                  borderColor: selected ? 'transparent' : theme.colors.border,
                },
              ]}
            >
              <AppText size={16} weight={700} color={selected ? theme.colors.tileForeground : theme.colors.foreground}>
                {category.label}
              </AppText>
            </Pressable>
          );
        })}
      </View>

      <AppText size={14} color={theme.colors.mutedForeground}>
        {stats.ready > 0
          ? `${stats.ready} من ${stats.total} بفيديو مرخّص يعمل الآن.`
          : `لا توجد فيديوهات في هذا القسم بعد (${stats.total} عنصرًا في الفهرس).`}
        {stats.pending > 0
          ? ` و${stats.pending} عنصرًا كان له فيديو في النسخة القديمة وينتظر تسوية الحقوق.`
          : ''}
      </AppText>

      <View style={styles.grid}>
        {items.map((item) => {
          const ready = hasLicensedVideo(item.id);
          const pending = item.sourceVideo === 'rights-pending';
          return (
            <View key={item.id} style={styles.cell}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${item.label} — ${ready ? 'فيديو متوفر' : pending ? 'بانتظار إذن النشر' : 'قيد الإضافة'}`}
                onPress={() => setOpen(item)}
                style={({ pressed }) => [
                  styles.item,
                  {
                    backgroundColor: ready ? theme.colors.tileMint : theme.colors.card,
                    borderColor: ready ? theme.colors.tileMintStrong : theme.colors.border,
                    borderRadius: theme.radius.lg,
                    opacity: pressed ? 0.9 : 1,
                  },
                ]}
              >
                {ready ? (
                  <View style={[styles.playBadge, { backgroundColor: theme.colors.tileMintStrong }]}>
                    <Icon name="video" size={14} color={theme.colors.tileForeground} />
                  </View>
                ) : null}
                <AppText size={categoryId === 'letters' ? 34 : 22} weight={700} display align="center">
                  {item.label}
                </AppText>
                <View style={styles.status}>
                  <Icon
                    name={ready ? 'check' : pending ? 'lock' : 'clock'}
                    size={13}
                    color={ready ? theme.colors.success : theme.colors.mutedForeground}
                  />
                  <AppText
                    size={12}
                    weight={600}
                    color={ready ? theme.colors.success : theme.colors.mutedForeground}
                  >
                    {ready ? 'فيديو متوفر' : pending ? 'بانتظار إذن النشر' : 'قيد الإضافة'}
                  </AppText>
                </View>
              </Pressable>
            </View>
          );
        })}
      </View>

      <Notice title="عن هذا القاموس">
        <NoticeText>
          لا يعرض «معاك» أي إشارات مولّدة أو مُتخيَّلة، ولا أي فيديو بلا ترخيص. الفيديوهات الظاهرة هنا
          مصادرها مفتوحة ومرخّصة، ومصدر كل واحد منها مذكور داخل شاشته. فيديوهات النسخة القديمة كانت تحمل
          علامة SignCon، وهي محتوى طرف ثالث بلا ترخيص منشور، ولذلك لم تُنسخ.
        </NoticeText>
      </Notice>

      <SignModal item={open} onClose={() => setOpen(null)} />
    </Screen>
  );
}

function SignModal({ item, onClose }: { item: SignItem | null; onClose: () => void }) {
  const theme = useTheme();
  const router = useRouter();
  const videos = item ? videosFor(item.id) : [];
  const licence = item ? licenceFor(item.id) : undefined;
  const [take, setTake] = useState(0);

  useEffect(() => {
    setTake(0);
  }, [item?.id]);

  return (
    <Modal visible={item !== null} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <ScrollView
          style={[styles.modal, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}
          contentContainerStyle={styles.modalContent}
        >
          <View style={styles.modalHeader}>
            <AppText size={30} weight={700} display>
              {item?.label}
            </AppText>
            <Button label="إغلاق" icon="x" variant="outline" size="md" onPress={onClose} />
          </View>

          {videos.length > 0 && item ? (
            <SignVideo key={`${item.id}-${take}`} source={videos[take] ?? videos[0]} />
          ) : (
            <View style={[styles.placeholder, { borderColor: theme.colors.border, backgroundColor: theme.colors.muted }]}>
              <Icon name="video-off" size={40} color={theme.colors.mutedForeground} />
              <AppText size={18} weight={700} color={theme.colors.mutedForeground} align="center">
                {item?.sourceVideo === 'rights-pending' ? 'الفيديو جاهز وبانتظار إذن النشر' : 'فيديو الإشارة قيد الإضافة'}
              </AppText>
              <AppText size={14} color={theme.colors.mutedForeground} align="center">
                {item?.sourceVideo === 'rights-pending'
                  ? 'هذا العنصر كان له فيديو في النسخة القديمة، ولم يُنسخ إلى هذه النسخة.'
                  : 'لم يكن لهذا العنصر فيديو في النسخة القديمة.'}
              </AppText>
            </View>
          )}

          {videos.length > 1 ? (
            <View style={styles.takes}>
              <AppText size={14} weight={600} color={theme.colors.mutedForeground}>
                مقاطع من متحدثين مختلفين:
              </AppText>
              <View style={styles.takeRow}>
                {videos.map((_video, index) => (
                  <Button
                    key={index}
                    label={String(index + 1)}
                    size="md"
                    variant={index === take ? 'primary' : 'outline'}
                    onPress={() => setTake(index)}
                  />
                ))}
              </View>
            </View>
          ) : null}

          {licence ? (
            <View style={[styles.licenceBox, { borderColor: theme.colors.border, backgroundColor: theme.colors.background }]}>
              <AppText size={13} weight={700}>
                المصدر والترخيص
              </AppText>
              <AppText
                size={13}
                color={theme.colors.mutedForeground}
                style={styles.ltrText}
              >
                {`${licence.dataset}. ${licence.authors}. ${licence.institution}, ${licence.year}.`}
              </AppText>
              <AppText
                size={13}
                color={theme.colors.mutedForeground}
                style={styles.ltrText}
              >
                {`${licence.licence}. DOI: ${licence.doi}`}
              </AppText>
              <Button
                label="كل التراخيص والمصادر"
                icon="shield-check"
                variant="soft"
                size="md"
                onPress={() => {
                  onClose();
                  router.push('/licenses');
                }}
              />
            </View>
          ) : null}
        </ScrollView>
      </View>
    </Modal>
  );
}

function SignVideo({ source }: { source: number }) {
  const theme = useTheme();
  const player = useVideoPlayer(source, (instance) => {
    instance.loop = true;
    instance.muted = true;
    instance.play();
  });

  return (
    <View style={[styles.videoWrap, { backgroundColor: theme.colors.foreground }]}>
      <VideoView
        player={player}
        style={styles.video}
        contentFit="contain"
        nativeControls
        allowsFullscreen
      />
    </View>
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
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  cell: {
    flexGrow: 1,
    flexBasis: 108,
    minWidth: 100,
  },
  item: {
    borderWidth: 2,
    padding: 10,
    minHeight: 108,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  playBadge: {
    position: 'absolute',
    top: 6,
    start: 6,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  status: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(13,33,49,0.55)',
    justifyContent: 'center',
    padding: 16,
  },
  modal: {
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
    maxHeight: '86%',
    borderRadius: 24,
    borderWidth: 1,
  },
  modalContent: {
    padding: 18,
    gap: 14,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  videoWrap: {
    borderRadius: 18,
    overflow: 'hidden',
    aspectRatio: 16 / 10,
  },
  video: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderRadius: 18,
    padding: 24,
    alignItems: 'center',
    gap: 10,
    minHeight: 180,
    justifyContent: 'center',
  },
  takes: {
    gap: 8,
  },
  takeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  licenceBox: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    gap: 6,
  },
  ltrText: {
    writingDirection: 'ltr',
    textAlign: 'left',
  },
});
