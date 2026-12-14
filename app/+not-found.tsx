import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '../src/components/AppText';
import { Button } from '../src/components/Button';
import { Screen } from '../src/components/layout';

export default function NotFoundScreen() {
  const router = useRouter();
  return (
    <Screen>
      <View style={styles.wrap}>
        <AppText size={64} weight={700} display align="center">
          ٤٠٤
        </AppText>
        <AppText size={20} weight={600} align="center">
          هذه الصفحة غير موجودة
        </AppText>
        <AppText size={16} align="center" color="#455868">
          ربما تغيّر الرابط أو حُذفت الصفحة.
        </AppText>
        <Button label="العودة إلى الرئيسية" icon="arrow-right" size="xl" onPress={() => router.replace('/')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingVertical: 40,
    alignItems: 'center',
    gap: 14,
  },
});
