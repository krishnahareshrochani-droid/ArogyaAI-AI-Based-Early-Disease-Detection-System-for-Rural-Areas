import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { COLORS, FONTS } from '../../config/theme';

/** Top app bar with optional back button + emoji icon for low-literacy use. */
export default function Header({ title, icon = '🩺', onBack, right }) {
  const { t } = useTranslation();
  return (
    <View style={styles.header}>
      {onBack && (
        <TouchableOpacity onPress={onBack} style={styles.back} accessibilityRole="button" accessibilityLabel={t('common.back')}>
          <Text style={styles.backTxt}>‹ {t('common.back')}</Text>
        </TouchableOpacity>
      )}
      <View style={styles.titleWrap}>
        <Text style={styles.icon}>{icon}</Text>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
      </View>
      <View style={styles.right}>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: COLORS.primary,
    paddingTop: 14,
    paddingBottom: 14,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  back: { paddingRight: 8 },
  backTxt: { color: '#fff', fontSize: FONTS.sizes.body, fontWeight: '600' },
  titleWrap: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  icon: { fontSize: 22, marginRight: 8 },
  title: { color: '#fff', fontSize: FONTS.sizes.title, fontWeight: 'bold' },
  right: { flexDirection: 'row' },
});
