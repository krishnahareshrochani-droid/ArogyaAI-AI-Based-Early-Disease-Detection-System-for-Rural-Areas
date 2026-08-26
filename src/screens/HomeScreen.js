import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { COLORS, FONTS } from '../config/theme';
import { DISEASES } from '../config/constants';
import Header from '../components/common/Header';
import Card from '../components/common/Card';
import EmergencyButton from '../components/common/EmergencyButton';

function MenuTile({ emoji, title, subtitle, color, onPress }) {
  return (
    <TouchableOpacity onPress={onPress} style={[styles.tile, { borderLeftColor: color }]} accessibilityRole="button" accessibilityLabel={title}>
      <Text style={styles.tileEmoji}>{emoji}</Text>
      <View style={styles.tileTxt}>
        <Text style={styles.tileTitle}>{title}</Text>
        {subtitle ? <Text style={styles.tileSub}>{subtitle}</Text> : null}
      </View>
    </TouchableOpacity>
  );
}

export default function HomeScreen({ navigation }) {
  const { t } = useTranslation();
  return (
    <View style={styles.container}>
      <Header title={t('home.title')} icon="🩺" />
      <ScrollView contentContainerStyle={styles.body}>
        <Text style={styles.subtitle}>{t('home.subtitle')}</Text>

        <MenuTile emoji="🫁" title={t('home.tb')} subtitle={t('disease.tbDesc')} color={COLORS.primary} onPress={() => navigation.navigate('Disease', { disease: DISEASES.TB })} />
        <MenuTile emoji="🩸" title={t('home.diabetes')} subtitle={t('disease.diabetesDesc')} color={COLORS.secondary} onPress={() => navigation.navigate('Disease', { disease: DISEASES.DIABETES })} />
        <MenuTile emoji="🥱" title={t('home.anaemia')} subtitle={t('disease.anaemiaDesc')} color={COLORS.asha} onPress={() => navigation.navigate('Disease', { disease: DISEASES.ANAEMIA })} />

        <View style={styles.row}>
          <MenuTile emoji="🏥" title={t('home.nearby')} color={COLORS.chc} onPress={() => navigation.navigate('Nearby')} />
          <MenuTile emoji="📚" title={t('home.education')} color={COLORS.districtHospital} onPress={() => navigation.navigate('Education')} />
        </View>
        <View style={styles.row}>
          <MenuTile emoji="📋" title={t('home.history')} color={COLORS.primaryLight} onPress={() => navigation.navigate('Records')} />
          <MenuTile emoji="👩‍⚕️" title={t('home.ashaMode')} color={COLORS.asha} onPress={() => navigation.navigate('ASHALogin')} />
        </View>

        <MenuTile emoji="⚙️" title={t('home.settings')} color={COLORS.textSecondary} onPress={() => navigation.navigate('Settings')} />

        <EmergencyButton />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  body: { padding: 12, paddingBottom: 30 },
  subtitle: { fontSize: FONTS.sizes.body, color: COLORS.textSecondary, marginHorizontal: 4, marginVertical: 8 },
  tile: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 16,
    marginVertical: 6,
    flexDirection: 'row',
    alignItems: 'center',
    borderLeftWidth: 6,
    flex: 1,
  },
  tileEmoji: { fontSize: 34, marginRight: 14 },
  tileTxt: { flex: 1 },
  tileTitle: { fontSize: FONTS.sizes.bodyLarge, fontWeight: 'bold', color: COLORS.text },
  tileSub: { fontSize: FONTS.sizes.caption, color: COLORS.textSecondary, marginTop: 2 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
});
