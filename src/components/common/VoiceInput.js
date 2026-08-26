import React, { useState } from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { COLORS, FONTS, TOUCH_TARGET } from '../../config/theme';
import * as voice from '../../services/voice';

/**
 * Voice input control. Tapping the mic starts listening in the active locale;
 * the transcribed utterance is parsed into a structured value and passed to
 * `onResult(parsed)`. Great for low-literacy users.
 */
export default function VoiceInput({ locale, onResult, label }) {
  const { t } = useTranslation();
  const [listening, setListening] = useState(false);
  const [err, setErr] = useState(null);

  const toggle = () => {
    if (listening) {
      voice.stopListening();
      setListening(false);
      return;
    }
    setErr(null);
    voice.startListening(
      localeToBcp(locale),
      (text) => {
        setListening(false);
        const parsed = voice.parseSpokenAnswer(text);
        onResult && onResult(parsed, text);
      },
      (e) => {
        setListening(false);
        setErr(e === 'notAvailable' ? t('voice.notAvailable') : t('voice.error'));
      }
    );
    setListening(true);
  };

  return (
    <View style={styles.wrap}>
      <TouchableOpacity
        onPress={toggle}
        accessibilityRole="button"
        accessibilityLabel={t('common.speak')}
        style={[styles.mic, listening && styles.micActive, { minHeight: TOUCH_TARGET }]}
      >
        <Icon name={listening ? 'microphone' : 'microphone-outline'} size={28} color="#fff" />
        <Text style={styles.micText}>{listening ? t('voice.listening') : t('common.speak')}</Text>
      </TouchableOpacity>
      {err && <Text style={styles.err}>{err}</Text>}
      {label && <Text style={styles.hint}>{label}</Text>}
    </View>
  );
}

function localeToBcp(code) {
  const map = {
    en: 'en-IN',
    hi: 'hi-IN',
    bn: 'bn-IN',
    te: 'te-IN',
    mr: 'mr-IN',
    ta: 'ta-IN',
    gu: 'gu-IN',
    kn: 'kn-IN',
    ml: 'ml-IN',
    or: 'or-IN',
    pa: 'pa-IN',
  };
  return map[code] || 'en-IN';
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', marginVertical: 6 },
  mic: {
    flexDirection: 'row',
    backgroundColor: COLORS.secondary,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 28,
    alignItems: 'center',
    minWidth: 150,
  },
  micActive: { backgroundColor: COLORS.error },
  micText: { color: '#fff', fontWeight: 'bold', fontSize: FONTS.sizes.body, marginLeft: 8 },
  err: { color: COLORS.error, fontSize: FONTS.sizes.caption, marginTop: 6, textAlign: 'center' },
  hint: { color: COLORS.textSecondary, fontSize: FONTS.sizes.caption, marginTop: 4 },
});
