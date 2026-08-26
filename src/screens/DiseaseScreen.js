import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { COLORS, FONTS } from '../config/theme';
import { DISEASES } from '../config/constants';
import Header from '../components/common/Header';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import { startScreening } from '../store/slices/healthSlice';
import { store } from '../store';

export default function DiseaseScreen({ route, navigation }) {
  const { t } = useTranslation();
  const { disease } = route.params;
  const isAnaemia = disease === DISEASES.ANAEMIA;

  const begin = (method) => {
    store.dispatch(startScreening({ disease, method }));
    if (method === 'camera') {
      navigation.navigate('Camera', { disease });
    } else {
      navigation.navigate('SymptomChecker', { disease, method: 'symptom' });
    }
  };

  return (
    <View style={styles.container}>
      <Header title={t(`disease.${disease}Title`)} icon="🩺" onBack={() => navigation.goBack()} />
      <View style={styles.body}>
        <Card>
          <Text style={styles.desc}>{t(`disease.${disease}Desc`)}</Text>
        </Card>

        <Text style={styles.choose}>{t('disease.chooseMethod')}</Text>

        <TouchableOpacity style={styles.method} onPress={() => begin('symptom')} accessibilityRole="button">
          <Text style={styles.methodEmoji}>❓</Text>
          <View style={styles.methodTxt}>
            <Text style={styles.methodTitle}>{t('disease.symptomBased')}</Text>
          </View>
        </TouchableOpacity>

        {isAnaemia && (
          <TouchableOpacity style={styles.method} onPress={() => begin('camera')} accessibilityRole="button">
            <Text style={styles.methodEmoji}>📷</Text>
            <View style={styles.methodTxt}>
              <Text style={styles.methodTitle}>{t('disease.cameraBased')}</Text>
            </View>
          </TouchableOpacity>
        )}

        <Button title={t('common.cancel')} variant="secondary" onPress={() => navigation.goBack()} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  body: { padding: 16 },
  desc: { fontSize: FONTS.sizes.body, color: COLORS.text, lineHeight: 26 },
  choose: { fontSize: FONTS.sizes.bodyLarge, fontWeight: 'bold', color: COLORS.primary, marginVertical: 12 },
  method: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 18,
    marginVertical: 8,
    borderLeftWidth: 6,
    borderLeftColor: COLORS.secondary,
  },
  methodEmoji: { fontSize: 34, marginRight: 14 },
  methodTxt: { flex: 1 },
  methodTitle: { fontSize: FONTS.sizes.bodyLarge, fontWeight: 'bold', color: COLORS.text },
});
