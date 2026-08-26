import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Image } from 'react-native';
import { useTranslation } from 'react-i18next';
import { COLORS, FONTS } from '../config/theme';
import Button from '../components/common/Button';
import { setOnboardingSeen } from '../store/slices/authSlice';
import { store } from '../store';

const SLIDES = [
  { key: 'slide1', emoji: '🏠', titleKey: 'onboarding.slide1Title', bodyKey: 'onboarding.slide1Body' },
  { key: 'slide2', emoji: '📡', titleKey: 'onboarding.slide2Title', bodyKey: 'onboarding.slide2Body' },
  { key: 'slide3', emoji: '🗣️', titleKey: 'onboarding.slide3Title', bodyKey: 'onboarding.slide3Body' },
];

export default function OnboardingScreen({ navigation }) {
  const { t } = useTranslation();
  const [idx, setIdx] = useState(0);
  const slide = SLIDES[idx];
  const isLast = idx === SLIDES.length - 1;

  const finish = () => {
    store.dispatch(setOnboardingSeen(true));
    navigation.replace('LanguageSelect');
  };

  return (
    <View style={styles.container}>
      <View style={styles.emojiWrap}>
        <Text style={styles.emoji}>{slide.emoji}</Text>
      </View>
      <ScrollView contentContainerStyle={styles.body}>
        <Text style={styles.title}>{t(slide.titleKey)}</Text>
        <Text style={styles.text}>{t(slide.bodyKey)}</Text>
      </ScrollView>
      <View style={styles.dots}>
        {SLIDES.map((s, i) => (
          <View key={s.key} style={[styles.dot, i === idx && styles.dotActive]} />
        ))}
      </View>
      <View style={styles.actions}>
        {!isLast ? (
          <>
            <Button title={t('common.skip')} variant="secondary" onPress={finish} />
            <Button title={t('common.next')} onPress={() => setIdx(idx + 1)} />
          </>
        ) : (
          <Button title={t('onboarding.getStarted')} onPress={finish} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: 20, paddingTop: 60 },
  emojiWrap: { alignItems: 'center', marginTop: 20, marginBottom: 10 },
  emoji: { fontSize: 90 },
  body: { paddingHorizontal: 8, paddingBottom: 20 },
  title: { fontSize: FONTS.sizes.display, fontWeight: 'bold', color: COLORS.primary, textAlign: 'center', marginBottom: 16 },
  text: { fontSize: FONTS.sizes.bodyLarge, color: COLORS.text, textAlign: 'center', lineHeight: 28 },
  dots: { flexDirection: 'row', justifyContent: 'center', marginVertical: 10 },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#ccc', marginHorizontal: 5 },
  dotActive: { backgroundColor: COLORS.primary, width: 22 },
  actions: { flexDirection: 'row', justifyContent: 'space-between' },
});
