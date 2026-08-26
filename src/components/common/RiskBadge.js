import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { COLORS, FONTS } from '../../config/theme';
import { RISK_LEVELS } from '../../config/constants';

/** Colour-coded risk pill used across lists and the results screen. */
export default function RiskBadge({ level, percent }) {
  const { t } = useTranslation();
  const color =
    level === RISK_LEVELS.LOW
      ? COLORS.lowRisk
      : level === RISK_LEVELS.MEDIUM
      ? COLORS.mediumRisk
      : COLORS.highRisk;
  const label = t(`result.${level}`);
  return (
    <View style={[styles.badge, { backgroundColor: color }]}>
      <Text style={styles.text}>
        {label}
        {percent != null ? ` · ${percent}%` : ''}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
  },
  text: { color: '#fff', fontWeight: 'bold', fontSize: FONTS.sizes.body },
});
