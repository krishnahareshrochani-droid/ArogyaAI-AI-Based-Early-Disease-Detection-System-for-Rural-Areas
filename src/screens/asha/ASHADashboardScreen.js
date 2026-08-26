import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { COLORS, FONTS } from '../../config/theme';
import Header from '../../components/common/Header';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import { getRecords } from '../../services/database';
import { logoutAsha } from '../../store/slices/authSlice';
import { store } from '../../store';

export default function ASHADashboardScreen({ navigation }) {
  const { t } = useTranslation();
  const [stats, setStats] = useState({ total: 0, high: 0, tb: 0, diabetes: 0, anaemia: 0, target: 100 });
  const asha = store.getState().auth.asha;

  useEffect(() => {
    (async () => {
      const rows = await getRecords(1000);
      const mine = rows.filter((r) => r.ashaWorkerId === asha.workerId);
      const high = mine.filter((r) => r.riskLevel === 'high').length;
      const byD = (d) => mine.filter((r) => r.disease === d).length;
      setStats({ total: mine.length, high, tb: byD('tb'), diabetes: byD('diabetes'), anaemia: byD('anaemia'), target: 100 });
    })();
  }, []);

  const vStatus = stats.high > stats.total * 0.25 ? 'high' : stats.high > 0 ? 'medium' : 'low';
  const vColor = vStatus === 'high' ? COLORS.highRisk : vStatus === 'medium' ? COLORS.mediumRisk : COLORS.lowRisk;

  return (
    <View style={styles.container}>
      <Header title={`${t('asha.dashboard')} · ${asha.village || ''}`} icon="📊" />
      <ScrollView contentContainerStyle={styles.body}>
        <Card>
          <Text style={styles.h2}>🩺 {t('asha.screenings')}</Text>
          <Text style={[styles.big, { color: COLORS.primary }]}>{stats.total}</Text>
          <Text style={styles.sub}>{t('asha.target')}: {stats.target}</Text>
        </Card>

        <View style={styles.row}>
          <Stat emoji="🫁" label={t('home.tb')} val={stats.tb} />
          <Stat emoji="🩸" label={t('home.diabetes')} val={stats.diabetes} />
          <Stat emoji="🥱" label={t('home.anaemia')} val={stats.anaemia} />
        </View>

        <Card>
          <Text style={styles.h2}>⚠️ {t('asha.villageRisk')}</Text>
          <View style={[styles.vBadge, { backgroundColor: vColor }]}>
            <Text style={styles.vBadgeTxt}>{t(`result.${vStatus}`)}</Text>
          </View>
          <Text style={styles.sub}>{t('asha.screenings')} High: {stats.high}</Text>
        </Card>

        <Button title={`➕ ${t('asha.bulkScreen')}`} onPress={() => navigation.navigate('Home')} />
        <Button title={`👥 ${t('asha.patients')}`} variant="secondary" onPress={() => navigation.navigate('ASHAPatients')} />
        <Button title={`📑 ${t('asha.reports')}`} variant="secondary" onPress={() => navigation.navigate('ASHAReports')} />
        <Button title={t('common.cancel')} variant="secondary" onPress={() => { store.dispatch(logoutAsha()); navigation.replace('Home'); }} />
      </ScrollView>
    </View>
  );
}

function Stat({ emoji, label, val }) {
  return (
    <View style={styles.statBox}>
      <Text style={styles.statEmoji}>{emoji}</Text>
      <Text style={styles.statVal}>{val}</Text>
      <Text style={styles.statLabel} numberOfLines={1}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  body: { padding: 12, paddingBottom: 30 },
  h2: { fontSize: FONTS.sizes.bodyLarge, fontWeight: 'bold', color: COLORS.primary },
  big: { fontSize: 48, fontWeight: 'bold', textAlign: 'center' },
  sub: { fontSize: FONTS.sizes.caption, color: COLORS.textSecondary, textAlign: 'center' },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  statBox: { flex: 1, backgroundColor: COLORS.surface, borderRadius: 12, padding: 12, margin: 4, alignItems: 'center' },
  statEmoji: { fontSize: 26 },
  statVal: { fontSize: 28, fontWeight: 'bold', color: COLORS.text },
  statLabel: { fontSize: FONTS.sizes.caption, color: COLORS.textSecondary },
  vBadge: { alignSelf: 'flex-start', paddingHorizontal: 14, paddingVertical: 6, borderRadius: 16, marginTop: 6 },
  vBadgeTxt: { color: '#fff', fontWeight: 'bold', fontSize: FONTS.sizes.body },
});
