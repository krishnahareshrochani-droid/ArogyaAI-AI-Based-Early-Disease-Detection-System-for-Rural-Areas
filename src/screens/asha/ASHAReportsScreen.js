import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useTranslation } from 'react-i18next';
import { COLORS, FONTS } from '../../config/theme';
import Header from '../../components/common/Header';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import { getRecords } from '../../services/database';
import { generateHealthReport } from '../../services/pdf';
import { store } from '../../store';
import { format } from 'date-fns';

export default function ASHAReportsScreen({ navigation }) {
  const { t } = useTranslation();
  const [summary, setSummary] = useState(null);
  const asha = store.getState().auth.asha;

  const compute = async () => {
    const all = await getRecords(5000);
    const mine = all.filter((r) => r.ashaWorkerId === asha.workerId);
    const month = new Date();
    const thisMonth = mine.filter((r) => new Date(r.createdAt).getMonth() === month.getMonth());
    const byD = (d) => thisMonth.filter((r) => r.disease === d).length;
    const high = thisMonth.filter((r) => r.riskLevel === 'high').length;
    setSummary({ total: thisMonth.length, high, tb: byD('tb'), diabetes: byD('diabetes'), anaemia: byD('anaemia'), village: asha.village });
  };

  useEffect(() => { compute(); }, []);

  const generateReport = async () => {
    const profile = { age: '', gender: asha.village, district: asha.village };
    // Produce a government-format summary report (uses the same PDF engine).
    const { uri } = await generateHealthReport({
      result: {
        id: `asha-${Date.now()}`,
        disease: 'anaemia',
        riskPercent: summary ? Math.round((summary.high / Math.max(1, summary.total)) * 100) : 0,
        riskLevel: 'medium',
        confidence: 1,
        contributingFactors: [`Village: ${asha.village}`],
        createdAt: new Date().toISOString(),
      },
      inputs: { village: asha.village, screenings: summary?.total, highRisk: summary?.high },
      profile,
      anonymous: true,
      language: store.getState().language.code,
    });
    navigation.navigate('PdfViewer', { uri });
  };

  if (!summary) return <View style={styles.container}><Header title={t('asha.reports')} onBack={() => navigation.goBack()} /></View>;

  return (
    <View style={styles.container}>
      <Header title={t('asha.reports')} icon="📑" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.body}>
        <Card>
          <Text style={styles.h2}>📅 {new Date().toLocaleDateString()} · {asha.village}</Text>
          <Text style={styles.line}>👥 {t('asha.screenings')}: <b>{summary.total}</b></Text>
          <Text style={styles.line}>🫁 TB: {summary.tb}</Text>
          <Text style={styles.line}>🩸 Diabetes: {summary.diabetes}</Text>
          <Text style={styles.line}>🥱 Anaemia: {summary.anaemia}</Text>
          <Text style={styles.line}>⚠️ High Risk: {summary.high}</Text>
        </Card>
        <Button title={t('asha.generateReport')} onPress={generateReport} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  body: { padding: 16, paddingBottom: 30 },
  h2: { fontSize: FONTS.sizes.bodyLarge, fontWeight: 'bold', color: COLORS.primary, marginBottom: 8 },
  line: { fontSize: FONTS.sizes.body, color: COLORS.text, marginVertical: 3 },
});
