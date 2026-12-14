import React, { useEffect, useState } from 'react';
import { Modal, StyleSheet, View } from 'react-native';

import { useSettings, rateValue } from '../settings/SettingsContext';
import { useTheme } from '../theme/ThemeProvider';
import { AppText } from './AppText';
import { Button } from './Button';
import { Icon } from './Icon';
import { say, stopVoice } from '../lib/voice';

/**
 * عرض رسالة بخط كبير جدًا على الشاشة كلها — أقوى فكرة في التطبيق:
 * يرفع المستخدم الهاتف أمام الشخص الآخر بلا كلام.
 *
 * الصوت هنا من ملفات عربية مضمّنة داخل التطبيق، فيعمل على أي جهاز.
 */
export function FullscreenMessage({
  visible,
  text,
  icon,
  onClose,
}: {
  visible: boolean;
  text: string;
  icon?: string;
  onClose: () => void;
}) {
  const theme = useTheme();
  const { settings } = useSettings();
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    if (!visible) {
      stopVoice();
      setSpeaking(false);
    }
  }, [visible]);

  const handleSpeak = () => {
    if (speaking) {
      stopVoice();
      setSpeaking(false);
      return;
    }
    setSpeaking(true);
    say(text, {
      rate: rateValue(settings.speechRate),
      dialect: settings.dialect,
      onDone: () => setSpeaking(false),
    })
      .then((started) => {
        if (!started) setSpeaking(false);
      })
      .catch(() => setSpeaking(false));
  };

  return (
    <Modal visible={visible} animationType="fade" onRequestClose={onClose} transparent={false}>
      <View style={[styles.wrap, { backgroundColor: theme.colors.background }]}>
        <View style={styles.top}>
          <Button label="إغلاق" icon="x" variant="outline" size="xl" onPress={onClose} />
        </View>

        <View style={styles.center}>
          {icon ? (
            <View style={[styles.iconCircle, { backgroundColor: theme.colors.primarySoft }]}>
              <Icon name={icon} size={64} color={theme.colors.primary} />
            </View>
          ) : null}
          <AppText size={44} weight={700} display align="center" style={styles.text}>
            {text}
          </AppText>
        </View>

        <View style={styles.bottom}>
          <Button
            label={speaking ? 'إيقاف القراءة' : 'اقرأ بصوت عالٍ'}
            icon={speaking ? 'square' : 'volume-2'}
            variant={speaking ? 'danger' : 'primary'}
            size="xxl"
            fullWidth
            onPress={handleSpeak}
          />

        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1 },
  top: { padding: 16, alignItems: 'flex-start' },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 26,
    paddingHorizontal: 24,
  },
  iconCircle: {
    width: 112,
    height: 112,
    borderRadius: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    lineHeight: 68,
  },
  bottom: { padding: 20, gap: 8 },
  note: {
    opacity: 0.8,
  },
});
