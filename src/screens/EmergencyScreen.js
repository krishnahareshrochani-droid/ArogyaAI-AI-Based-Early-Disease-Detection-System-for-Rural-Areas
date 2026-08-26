import React from 'react';
import { View, Text, StyleSheet, Linking } from 'react-native';
import { useTranslation } from 'react-i18next';
import { COLORS, FONTS } from '../config/theme';
import { EMERGENCY } from '../config/constants';
import Header from '../components/common/Header';
import Card from '../components/common/Card';
import Button from '../components/common/Button';

export default function EmergencyScreen({ navigation }) {
  const { t } = useTranslation();
  const call = (n) => Linking.openURL(`tel:${n}`).catch(() => {});

  return (
    <View style={styles.container}>
      <Header title={t('emergency.title')} icon="🚨" onBack={() => navigation.goBack()} />
      <View style={styles.body}>
        {/* SOS works even without a SIM (emergency number via tel: scheme). */}
        <TouchableOpacity style={styles.sos} onPress={() => call(EMERGENCY.AMBULANCE)} accessibilityRole="button">
          <Text style={styles.sosEmoji}>🆘</Text>
          <Text style={styles.sosTxt}>{t('emergency.sos')}</Text>
          <Text style={styles.sosNum}>{EMERGENCY.AMBULANCE}</Text>
        </TouchableOpacity>

        <Card>
          <Text style={styles.infoBody}>ℹ️ {t('emergency.infoBody')}</Text>
        </Card>

        <Button title={t('emergency.helpline')} onPress={() => call(EMERGENCY.HEALTH_HELPLINE)} />
        <Button title={t('emergency.police')} variant="secondary" onPress={() => call('100')} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  body: { padding: 16 },
  sos: {
    backgroundColor: COLORS.error,
    borderRadius: 18,
    padding: 28,
    alignItems: 'center',
    marginBottom: 16,
  },
  sosEmoji: { fontSize: 56 },
  sosTxt: { color: '#fff', fontSize: FONTS.sizes.heading, fontWeight: 'bold', marginTop: 8 },
  sosNum: { color: '#fff', fontSize: FONTS.sizes.bodyLarge, marginTop: 4 },
  infoBody: { fontSize: FONTS.sizes.body, color: COLORS.text, lineHeight: 26 },
});
