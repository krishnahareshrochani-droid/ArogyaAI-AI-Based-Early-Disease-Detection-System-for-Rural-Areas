import React from 'react';
import { Modal, View, Text, StyleSheet, ScrollView } from 'react-native';
import { useTranslation } from 'react-i18next';
import { COLORS, FONTS } from '../../config/theme';
import Button from './Button';

/**
 * Explicit consent dialog for cloud sync (DPDP Act 2023).
 * Upload of anonymised records only happens after the user accepts here.
 */
export default function ConsentModal({ visible, onAccept, onDecline }) {
  const { t } = useTranslation();
  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.box}>
          <Text style={styles.title}>🔐 {t('settings.consent')}</Text>
          <ScrollView style={styles.body}>
            <Text style={styles.text}>{t('settings.consentText')}</Text>
            <Text style={styles.note}>
              • {t('common.anonymous')} · • ⚖️ DPDP Act 2023
            </Text>
          </ScrollView>
          <Button title={t('common.ok')} onPress={onAccept} />
          <Button title={t('common.cancel')} variant="secondary" onPress={onDecline} />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  box: {
    backgroundColor: '#fff',
    width: '88%',
    borderRadius: 16,
    padding: 20,
    maxHeight: '80%',
  },
  title: { fontSize: FONTS.sizes.heading, fontWeight: 'bold', color: COLORS.primary, marginBottom: 10 },
  body: { maxHeight: 240 },
  text: { fontSize: FONTS.sizes.body, color: COLORS.text, lineHeight: 26 },
  note: { fontSize: FONTS.sizes.caption, color: COLORS.textSecondary, marginTop: 10 },
});
