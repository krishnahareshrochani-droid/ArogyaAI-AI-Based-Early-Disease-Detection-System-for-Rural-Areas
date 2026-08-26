import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Linking } from 'react-native';
import { COLORS, FONTS } from '../config/theme';
import { GOVT_SCHEMES, EMERGENCY } from '../config/constants';
import { getResourceObject } from '../i18n';
import Header from '../components/common/Header';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Gauge from '../components/common/Gauge';
import RiskBadge from '../components/common/RiskBadge';
import * as speech from '../services/speech';
import { generateHealthReport } from '../services/pdf';
import { store } from '../store';

export default function ResultScreen({ route, navigation }) {
  const { t, i18n } = useTranslation();
  const { record, readOnly } = route.params || {};
  const [speaking, setSpeaking] = useState(false);
  const [pdfUri, setPdfUri] = useState(null);

  useEffect(() => {
    return () => speech.stopSpeaking();
  }, []);

  if (!record) {
    return (
      <View style={styles.container}>
        <Header title={t('result.title')} onBack={() => navigation.goBack()} />
        <Text style={styles.err}>{t('common.error')}</Text>
      </View>
    );
  }

  const diseaseKey = record.disease;
  const scheme = GOVT_SCHEMES[diseaseKey] || GOVT_SCHEMES.general;
  const recObj = getResourceObject(i18n.language, `recommendations.${diseaseKey}`) || { actionSteps: [], diet: '', lifestyle: '' };

  const speakAll = () => {
    const parts = [
      `${t(`disease.${diseaseKey}Title`)}. ${t('result.riskLevel')}: ${t(`result.${record.riskLevel}`)}, ${record.riskPercent}%.`,
      `${t('result.contributingFactors')}: ${(record.contributingFactors || []).join(', ')}.`,
      `${t('result.actionSteps')}: ${(recObj.actionSteps || []).join('. ')}.`,
    ];
    setSpeaking(true);
    speech.speak(parts.join(' '), i18n.language, { onDone: () => setSpeaking(false) });
  };

  const downloadPdf = async () => {
    const profile = store.getState().auth.profile;
    const anonymous = store.getState().auth.isAnonymous;
    const { uri } = await generateHealthReport({
      result: record,
      inputs: record.inputs,
      profile,
      anonymous,
      language: i18n.language,
    });
    setPdfUri(uri);
    navigation.navigate('PdfViewer', { uri });
  };

  const shareWhatsapp = async () => {
    const profile = store.getState().auth.profile;
    const anonymous = store.getState().auth.isAnonymous;
    const { uri } = await generateHealthReport({
      result: record,
      inputs: record.inputs,
      profile,
      anonymous,
      language: i18n.language,
    });
    const msg = `${t('disease.${diseaseKey}Title')} - ${t('result.riskLevel')}: ${t(`result.${record.riskLevel}`)} (${record.riskPercent}%). ${t('result.disclaimer')}`;
    Linking.openURL(`https://wa.me/?text=${encodeURIComponent(msg)}`).catch(() => {});
  };

  return (
    <View style={styles.container}>
      <Header title={t('result.title')} icon="📊" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.body}>
        <Card>
          <View style={styles.gaugeWrap}>
            <Gauge value={record.riskPercent} />
          </View>
          <View style={styles.badgeWrap}>
            <RiskBadge level={record.riskLevel} />
            <Text style={styles.conf}>
              {t('result.confidence')}: {Math.round(record.confidence * 100)}%
            </Text>
          </View>
          {record.hb ? <Text style={styles.hbLine}>🩸 Hb: {record.hb} g/dL</Text> : null}
        </Card>

        <Card>
          <Text style={styles.h2}>🔍 {t('result.contributingFactors')}</Text>
          {(record.contributingFactors || []).length === 0 ? (
            <Text style={styles.muted}>{t('common.noInternet')}</Text>
          ) : (
            record.contributingFactors.map((f, i) => (
              <View key={i} style={styles.factor}>
                <Text style={styles.factorDot}>•</Text>
                <Text style={styles.factorTxt}>{f}</Text>
              </View>
            ))
          )}
        </Card>

        <Card>
          <Text style={styles.h2}>✅ {t('result.actionSteps')}</Text>
          {(recObj.actionSteps || []).map((s, i) => (
            <View key={i} style={styles.step}>
              <Text style={styles.stepNum}>{i + 1}</Text>
              <Text style={styles.stepTxt}>{s}</Text>
            </View>
          ))}
        </Card>

        <Card>
          <Text style={styles.h2}>🥗 {t('result.diet')}</Text>
          <Text style={styles.para}>{recObj.diet}</Text>
          <Text style={styles.h2}>🌿 {t('result.lifestyle')}</Text>
          <Text style={styles.para}>{recObj.lifestyle}</Text>
        </Card>

        <Card>
          <Text style={styles.govTitle}>🏛️ {scheme.name}</Text>
          <Text style={styles.para}>{scheme.description}</Text>
        </Card>

        <View style={styles.disclaimer}>
          <Text style={styles.disclaimerTxt}>⚠️ {t('result.disclaimer')}</Text>
        </View>

        <Button title={speaking ? t('common.stop') : t('result.speakResult')} variant="secondary" onPress={speakAll} />
        <Button title={t('result.findHospital')} onPress={() => navigation.navigate('Nearby')} />
        <Button title={t('result.downloadPdf')} onPress={downloadPdf} />
        <Button title={t('result.shareWhatsapp')} variant="secondary" onPress={shareWhatsapp} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  body: { paddingBottom: 30 },
  gaugeWrap: { alignItems: 'center', paddingVertical: 8 },
  badgeWrap: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginVertical: 6 },
  conf: { marginLeft: 12, fontSize: FONTS.sizes.caption, color: COLORS.textSecondary },
  hbLine: { textAlign: 'center', fontSize: FONTS.sizes.body, color: COLORS.secondary, marginTop: 4 },
  h2: { fontSize: FONTS.sizes.bodyLarge, fontWeight: 'bold', color: COLORS.primary, marginBottom: 8, marginTop: 4 },
  factor: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 4 },
  factorDot: { color: COLORS.secondary, fontSize: FONTS.sizes.body, marginRight: 8 },
  factorTxt: { flex: 1, fontSize: FONTS.sizes.body, color: COLORS.text },
  step: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 8 },
  stepNum: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    color: '#fff',
    textAlign: 'center',
    textAlignVertical: 'center',
    fontWeight: 'bold',
    marginRight: 10,
    overflow: 'hidden',
    lineHeight: 28,
  },
  stepTxt: { flex: 1, fontSize: FONTS.sizes.body, color: COLORS.text },
  para: { fontSize: FONTS.sizes.body, color: COLORS.text, lineHeight: 26 },
  govTitle: { fontSize: FONTS.sizes.bodyLarge, fontWeight: 'bold', color: COLORS.secondary, marginBottom: 6 },
  disclaimer: { backgroundColor: '#FFF3E0', borderLeftWidth: 4, borderLeftColor: COLORS.warning, borderRadius: 8, padding: 12, margin: 12 },
  disclaimerTxt: { fontSize: FONTS.sizes.caption, color: COLORS.text },
  muted: { fontSize: FONTS.sizes.caption, color: COLORS.textSecondary },
  err: { textAlign: 'center', marginTop: 40, color: COLORS.error },
});
