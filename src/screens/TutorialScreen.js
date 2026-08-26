import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { COLORS, FONTS } from '../config/theme';
import Header from '../components/common/Header';
import Button from '../components/common/Button';
import VoiceInput from '../components/common/VoiceInput';

const STEPS = [
  { emoji: '🎤', key: 'tutorial.voiceStep' },
  { emoji: '✅', key: 'tutorial.symptomStep' },
  { emoji: '🔊', key: 'tutorial.resultStep' },
];

export default function TutorialScreen({ navigation }) {
  const { t, i18n } = useTranslation();
  return (
    <View style={styles.container}>
      <Header title={t('tutorial.title')} icon="📘" onBack={() => navigation.goBack()} />
      <View style={styles.body}>
        {STEPS.map((s) => (
          <View key={s.key} style={styles.step}>
            <Text style={styles.emoji}>{s.emoji}</Text>
            <Text style={styles.txt}>{t(s.key)}</Text>
          </View>
        ))}
        <View style={styles.demo}>
          <Text style={styles.demoLabel}>🎤 {t('common.tapToSpeak')}</Text>
          <VoiceInput locale={i18n.language} onResult={() => {}} />
        </View>
        <Button title={t('common.done')} onPress={() => navigation.goBack()} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  body: { padding: 16 },
  step: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.surface, borderRadius: 12, padding: 16, marginVertical: 6 },
  emoji: { fontSize: 30, marginRight: 14 },
  txt: { flex: 1, fontSize: FONTS.sizes.bodyLarge, color: COLORS.text },
  demo: { backgroundColor: '#E8F5E9', borderRadius: 12, padding: 14, marginVertical: 12, alignItems: 'center' },
  demoLabel: { fontSize: FONTS.sizes.body, color: COLORS.primary, marginBottom: 6 },
});
