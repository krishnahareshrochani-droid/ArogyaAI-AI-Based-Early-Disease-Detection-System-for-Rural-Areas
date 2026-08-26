import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { Linking } from 'react-native';
import { useTranslation } from 'react-i18next';
import { COLORS, FONTS, TOUCH_TARGET } from '../../config/theme';
import { EMERGENCY } from '../../config/constants';

/**
 * Prominent SOS button. Works WITHOUT a SIM (uses the tel: scheme which on most
 * Indian devices still reaches the emergency number). Always visible in the UI.
 */
export default function EmergencyButton({ compact = false }) {
  const { t } = useTranslation();

  const call = (number) => {
    Linking.openURL(`tel:${number}`).catch(() => {});
  };

  if (compact) {
    return (
      <TouchableOpacity
        onPress={() => call(EMERGENCY.AMBULANCE)}
        style={[styles.btn, styles.compact]}
        accessibilityRole="button"
        accessibilityLabel={t('emergency.sos')}
      >
        <Text style={styles.compactTxt}>🆘 108</Text>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      onPress={() => call(EMERGENCY.AMBULANCE)}
      style={[styles.btn, { minHeight: 64 }]}
      accessibilityRole="button"
      accessibilityLabel={t('emergency.sos')}
    >
      <Text style={styles.txt}>🆘 {t('emergency.sos')}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: {
    backgroundColor: COLORS.error,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    margin: 12,
  },
  compact: { paddingHorizontal: 12, paddingVertical: 8, margin: 0, borderRadius: 20 },
  txt: { color: '#fff', fontWeight: 'bold', fontSize: FONTS.sizes.title },
  compactTxt: { color: '#fff', fontWeight: 'bold', fontSize: FONTS.sizes.body },
});
