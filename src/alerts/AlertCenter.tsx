import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Modal, Platform, Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '../components/AppText';
import { Icon } from '../components/Icon';
import { alertById, AlertEvent } from '../data/alerts';
import { vibrate, stopVibration } from '../lib/haptics';
import { playTone } from '../lib/tone';
import { useSettings } from '../settings/SettingsContext';
import { useTheme } from '../theme/ThemeProvider';

type AlertCenterValue = {
  trigger: (event: AlertEvent) => void;
  current: AlertEvent | null;
  dismiss: () => void;
};

const AlertCenterContext = createContext<AlertCenterValue | null>(null);

/**
 * مركز التنبيهات: مسار عرض واحد لكل تنبيه في التطبيق.
 * الأزرار التجريبية وشاشة المحادثة تنادِي trigger، وأي إشعار قادم من جهاز
 * حقيقي (services/push.ts) ينتهي إلى نفس الدالة، فلا توجد نسخة ثانية من الشاشة.
 */
export function AlertProvider({ children }: { children: React.ReactNode }) {
  const [current, setCurrent] = useState<AlertEvent | null>(null);
  const { settings } = useSettings();

  const trigger = useCallback((event: AlertEvent) => {
    setCurrent(event);
  }, []);

  const dismiss = useCallback(() => {
    setCurrent(null);
    stopVibration();
  }, []);

  const value = useMemo(() => ({ trigger, current, dismiss }), [trigger, current, dismiss]);

  return (
    <AlertCenterContext.Provider value={value}>
      {children}
      <AlertOverlay event={current} onDismiss={dismiss} settings={settings} />
    </AlertCenterContext.Provider>
  );
}

export function useAlertCenter(): AlertCenterValue {
  const ctx = useContext(AlertCenterContext);
  if (!ctx) throw new Error('useAlertCenter must be used inside AlertProvider');
  return ctx;
}

function AlertOverlay({
  event,
  onDismiss,
  settings,
}: {
  event: AlertEvent | null;
  onDismiss: () => void;
  settings: ReturnType<typeof useSettings>['settings'];
}) {
  const theme = useTheme();
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!event) return;
    const definition = alertById(event.kind);

    const fire = () => {
      if (settings.vibration) vibrate(definition.vibration);
      if (settings.alertSound) playTone(definition.toneHz, 300, 2);
    };
    fire();
    const interval = setInterval(fire, 3000);

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 700,
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 700,
          useNativeDriver: Platform.OS !== 'web',
        }),
      ]),
    );
    loop.start();

    return () => {
      clearInterval(interval);
      loop.stop();
      stopVibration();
    };
  }, [event, settings.vibration, settings.alertSound, pulse]);

  if (!event) return null;

  const definition = alertById(event.kind);
  const background = {
    sky: theme.colors.tileSkyStrong,
    amber: theme.colors.tileAmberStrong,
    mint: theme.colors.tileMintStrong,
    destructive: theme.colors.destructive,
    violet: theme.colors.tileVioletStrong,
  }[definition.overlay];

  const opacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 0.55] });
  const scale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.04] });

  return (
    <Modal visible transparent={false} animationType="fade" onRequestClose={onDismiss}>
      <View style={[styles.overlay, { backgroundColor: background }]}>
        <Animated.View style={[styles.iconCircle, { opacity, transform: [{ scale }] }]}>
          <Icon name={definition.icon} size={96} color={theme.colors.tileForeground} strokeWidth={1.6} />
        </Animated.View>

        <View style={styles.textBlock}>
          <AppText size={44} weight={700} display color={theme.colors.tileForeground} align="center">
            {definition.label}
          </AppText>
          <AppText size={22} color={theme.colors.tileForeground} align="center">
            {event.message ?? definition.hint}
          </AppText>
          {event.source === 'device' ? (
            <AppText size={15} color={theme.colors.tileForeground} align="center" style={styles.sourceNote}>
              وصل من جهاز مربوط
            </AppText>
          ) : null}
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={onDismiss}
          style={({ pressed }) => [
            styles.stopButton,
            { backgroundColor: theme.colors.card, opacity: pressed ? 0.9 : 1 },
          ]}
        >
          <Icon name="x" size={30} color={theme.colors.foreground} />
          <AppText size={24} weight={700}>
            إيقاف التنبيه
          </AppText>
        </Pressable>

        <AppText size={13} color={theme.colors.tileForeground} align="center" style={styles.disclaimer}>
          تنبيه مرئي تجريبي، وليس نظام إنذار معتمدًا للطوارئ.
        </AppText>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 28,
  },
  iconCircle: {
    width: 176,
    height: 176,
    borderRadius: 88,
    borderWidth: 8,
    borderColor: 'rgba(255,255,255,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  textBlock: {
    alignItems: 'center',
    gap: 10,
  },
  sourceNote: {
    opacity: 0.9,
  },
  stopButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 76,
    paddingHorizontal: 36,
    borderRadius: 26,
  },
  disclaimer: {
    position: 'absolute',
    bottom: 24,
    opacity: 0.9,
  },
});
