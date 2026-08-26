import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { useTranslation } from 'react-i18next';
import { COLORS, FONTS } from '../config/theme';
import Header from '../components/common/Header';
import Button from '../components/common/Button';
import QuestionCard from '../components/common/QuestionCard';
import { QUESTION_MAP } from '../config/questions';
import { runInference } from '../services/ml';
import { insertRecord } from '../services/database';
import { startScreening, updateScreeningInputs, finishScreening, addRecord } from '../store/slices/healthSlice';
import { store } from '../store';
import { v4 as uuidv4 } from 'react-native-uuid';
import { haemoglobinToRisk } from '../services/ml/conjunctiva';

export default function SymptomCheckerScreen({ route, navigation }) {
  const { t, i18n } = useTranslation();
  const { disease, method = 'symptom', cameraHb } = route.params || {};
  const questions = QUESTION_MAP[disease] || [];
  const [inputs, setInputs] = useState({});
  const [loading, setLoading] = useState(false);

  // Sync Redux screening state for resumability / ASHA bulk mode.
  useEffect(() => {
    store.dispatch(startScreening({ disease, method }));
  }, []);

  const setValue = (key, val) => {
    setInputs((prev) => ({ ...prev, [key]: val }));
    store.dispatch(updateScreeningInputs({ [key]: val }));
  };

  const submit = async () => {
    setLoading(true);
    try {
      const result = await runInference(disease, inputs, { timeoutMs: 2000 });
      let hb = null;
      // Blend camera-based anaemia estimate when available.
      if (disease === 'anaemia' && cameraHb != null) {
        hb = cameraHb;
        const cv = haemoglobinToRisk(cameraHb);
        // Take the higher (more conservative) risk between questionnaire & CV.
        if (cv.riskPercent > result.riskPercent) {
          result.riskPercent = cv.riskPercent;
          result.riskLevel = cv.riskLevel;
        }
      }
      const record = {
        id: uuidv4(),
        disease,
        method,
        inputs,
        riskPercent: result.riskPercent,
        riskLevel: result.riskLevel,
        confidence: result.confidence,
        contributingFactors: result.contributingFactors,
        hb,
        createdAt: new Date().toISOString(),
        anonymous: store.getState().auth.isAnonymous,
        ashaWorkerId: store.getState().auth.asha.isAsha ? store.getState().auth.asha.workerId : null,
        village: store.getState().auth.asha.village || null,
      };
      await insertRecord(record);
      store.dispatch(addRecord(record));
      store.dispatch(finishScreening());
      navigation.replace('Result', { record });
    } catch (e) {
      setLoading(false);
    }
  };

  const answeredCount = Object.keys(inputs).filter((k) => inputs[k] !== undefined && inputs[k] !== null).length;
  const progress = Math.round((answeredCount / questions.length) * 100);

  return (
    <View style={styles.container}>
      <Header title={t(`disease.${disease}Title`)} icon="❓" onBack={() => navigation.goBack()} />
      <View style={styles.progressWrap}>
        <View style={[styles.progressBar, { width: `${progress}%` }]} />
      </View>
      <ScrollView contentContainerStyle={styles.body}>
        {questions.map((q) => (
          <QuestionCard
            key={q.key}
            question={{ ...q, label: t(q.labelKey) }}
            value={inputs[q.key]}
            onChange={(v) => setValue(q.key, v)}
            locale={i18n.language}
          />
        ))}

        {loading ? (
          <View style={styles.loading}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={styles.loadingTxt}>🤖 {t('common.loading')}</Text>
          </View>
        ) : (
          <Button title={t('common.submit')} onPress={submit} disabled={answeredCount < 3} />
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  progressWrap: { height: 6, backgroundColor: '#E0E0E0' },
  progressBar: { height: 6, backgroundColor: COLORS.primary },
  body: { paddingBottom: 30 },
  loading: { alignItems: 'center', padding: 24 },
  loadingTxt: { fontSize: FONTS.sizes.body, color: COLORS.textSecondary, marginTop: 10 },
});
