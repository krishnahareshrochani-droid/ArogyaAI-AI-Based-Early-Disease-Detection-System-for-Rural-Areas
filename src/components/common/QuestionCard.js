import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Switch, Slider } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { COLORS, FONTS, TOUCH_TARGET } from '../../config/theme';
import VoiceInput from './VoiceInput';

/**
 * One symptom question. Supports:
 *  - boolean (Yes / No big buttons + voice)
 *  - scale   (0–10 accessible slider with emoji ends)
 *  - number  (numeric input, e.g. days, age, BMI)
 *  - image   (capture option — handled by parent, we just show a prompt)
 *
 * Voice answers are parsed and applied immediately via onVoice(parsed).
 */
export default function QuestionCard({
  question,
  value,
  onChange,
  locale = 'en',
  onVoice,
}) {
  const { t } = useTranslation();
  const type = question.type;

  const handleVoice = (parsed) => {
    if (!parsed) return;
    if (type === 'boolean' && parsed.type === 'boolean') onChange(parsed.value);
    else if (type === 'scale' && parsed.type === 'scale') onChange(parsed.value);
    else if (type === 'number' && parsed.type === 'number') onChange(parsed.value);
    onVoice && onVoice(parsed);
  };

  return (
    <View style={styles.card}>
      <View style={styles.qRow}>
        {question.emoji && <Text style={styles.emoji}>{question.emoji}</Text>}
        <Text style={styles.question}>{question.label}</Text>
      </View>

      {type === 'boolean' && (
        <View style={styles.btnRow}>
          <TouchableOpacity
            onPress={() => onChange(true)}
            style={[styles.opt, value === true && styles.optYes]}
            accessibilityRole="button"
          >
            <Icon name="check-circle" size={26} color={value === true ? '#fff' : COLORS.lowRisk} />
            <Text style={[styles.optTxt, value === true && styles.optTxtOn]}>{t('common.yes')}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => onChange(false)}
            style={[styles.opt, value === false && styles.optNo]}
            accessibilityRole="button"
          >
            <Icon name="close-circle" size={26} color={value === false ? '#fff' : COLORS.highRisk} />
            <Text style={[styles.optTxt, value === false && styles.optTxtOn]}>{t('common.no')}</Text>
          </TouchableOpacity>
        </View>
      )}

      {type === 'scale' && (
        <View style={styles.scaleWrap}>
          <Text style={styles.scaleEmoji}>😟</Text>
          <Slider
            style={{ flex: 1 }}
            minimumValue={0}
            maximumValue={10}
            step={1}
            value={value ?? 0}
            onValueChange={onChange}
            thumbColor={COLORS.secondary}
            minimumTrackTintColor={COLORS.secondary}
            maximumTrackTintColor="#ccc"
          />
          <Text style={styles.scaleEmoji}>😣</Text>
          <View style={styles.scaleVal}>
            <Text style={styles.scaleValTxt}>{value ?? 0}</Text>
          </View>
        </View>
      )}

      {type === 'number' && (
        <View style={styles.numWrap}>
          <TouchableOpacity
            onPress={() => onChange(Math.max(0, (value ?? 0) - (question.step || 1)))}
            style={styles.stepBtn}
          >
            <Icon name="minus" size={26} color={COLORS.primary} />
          </TouchableOpacity>
          <Text style={styles.numTxt}>{value ?? 0}</Text>
          <TouchableOpacity
            onPress={() => onChange((value ?? 0) + (question.step || 1))}
            style={styles.stepBtn}
          >
            <Icon name="plus" size={26} color={COLORS.primary} />
          </TouchableOpacity>
          {question.unit && <Text style={styles.unit}>{question.unit}</Text>}
        </View>
      )}

      {type === 'image' && (
        <TouchableOpacity onPress={() => onChange('captured')} style={styles.imageBtn} accessibilityRole="button">
          <Icon name="camera" size={26} color="#fff" />
          <Text style={styles.imageTxt}>{t('camera.capture')}</Text>
        </TouchableOpacity>
      )}

      <VoiceInput locale={locale} onResult={handleVoice} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 16,
    marginVertical: 8,
    marginHorizontal: 12,
  },
  qRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  emoji: { fontSize: 26, marginRight: 10 },
  question: { flex: 1, fontSize: FONTS.sizes.bodyLarge, fontWeight: 'bold', color: COLORS.text },
  btnRow: { flexDirection: 'row', justifyContent: 'space-between' },
  opt: {
    flex: 1,
    marginHorizontal: 6,
    minHeight: 56,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#cfcfcf',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  optYes: { backgroundColor: COLORS.lowRisk, borderColor: COLORS.lowRisk },
  optNo: { backgroundColor: COLORS.highRisk, borderColor: COLORS.highRisk },
  optTxt: { marginLeft: 8, fontSize: FONTS.sizes.bodyLarge, fontWeight: 'bold', color: COLORS.text },
  optTxtOn: { color: '#fff' },
  scaleWrap: { flexDirection: 'row', alignItems: 'center' },
  scaleEmoji: { fontSize: 22 },
  scaleVal: {
    marginLeft: 10,
    backgroundColor: COLORS.secondary,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 4,
    minWidth: 40,
    alignItems: 'center',
  },
  scaleValTxt: { color: '#fff', fontWeight: 'bold', fontSize: FONTS.sizes.body },
  numWrap: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  stepBtn: {
    width: TOUCH_TARGET,
    height: TOUCH_TARGET,
    borderRadius: 24,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  numTxt: { fontSize: 34, fontWeight: 'bold', color: COLORS.text, marginHorizontal: 22 },
  unit: { fontSize: FONTS.sizes.body, color: COLORS.textSecondary, marginLeft: 6 },
  imageBtn: {
    flexDirection: 'row',
    backgroundColor: COLORS.secondary,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: TOUCH_TARGET,
  },
  imageTxt: { color: '#fff', fontWeight: 'bold', fontSize: FONTS.sizes.body, marginLeft: 8 },
});
