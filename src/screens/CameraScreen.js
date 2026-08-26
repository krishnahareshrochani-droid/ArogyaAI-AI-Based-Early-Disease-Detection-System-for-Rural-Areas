import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useTranslation } from 'react-i18next';
import { RNCamera } from 'react-native-camera';
import { COLORS, FONTS } from '../config/theme';
import Header from '../components/common/Header';
import Button from '../components/common/Button';
import { analyzeConjunctiva } from '../services/ml/conjunctiva';

/**
 * Captures the inner eyelid conjunctiva / nail bed and estimates haemoglobin
 * without a blood test. Real deployments run a MobileNet feature extractor
 * (quantized TFLite) on the ROI; below we call analyzeConjunctiva() which
 * performs the haemoglobin mapping and accepts a rednessIndex. The
 * `__extractRedness` hook is where the on-device CV pipeline plugs in.
 */
export default function CameraScreen({ route, navigation }) {
  const { t } = useTranslation();
  const { disease } = route.params || {};
  const cameraRef = useRef(null);
  const [phase, setPhase] = useState('idle'); // idle | analyzing | done
  const [result, setResult] = useState(null);

  const takePicture = async () => {
    if (!cameraRef.current) return;
    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.5, base64: false });
      setPhase('analyzing');
      // Simulate brief processing so the UI can show the analysing state.
      setTimeout(async () => {
        const rednessIndex = __extractRedness(photo); // see note in module
        const analysis = analyzeConjunctiva({ rednessIndex, imagePath: photo.uri });
        setResult(analysis);
        setPhase('done');
      }, 1200);
    } catch (e) {
      Alert.alert(t('common.error'), String(e.message || e));
      setPhase('idle');
    }
  };

  const proceed = () => {
    navigation.replace('SymptomChecker', {
      disease,
      method: 'camera',
      cameraHb: result?.hb,
    });
  };

  return (
    <View style={styles.container}>
      <Header title={t('camera.title')} icon="📷" onBack={() => navigation.goBack()} />
      <Text style={styles.instruction}>{t('camera.instruction')}</Text>

      <View style={styles.cameraWrap}>
        <RNCamera
          ref={cameraRef}
          style={styles.camera}
          type={RNCamera.Constants.Type.back}
          captureAudio={false}
          androidCameraPermissionOptions={{ title: 'Camera', message: 'ArogyaAI needs camera', buttonPositive: 'OK', buttonNegative: 'Cancel' }}
        >
          <View style={styles.targetBox} />
        </RNCamera>
      </View>

      {phase === 'analyzing' && (
        <View style={styles.status}>
          <Text style={styles.statusTxt}>🔬 {t('camera.analyzing')}</Text>
        </View>
      )}

      {phase === 'done' && result && (
        <View style={styles.resultBox}>
          <Text style={styles.resultLabel}>{t('camera.result')}</Text>
          <Text style={[styles.hb, { color: result.hb < 12 ? COLORS.error : COLORS.lowRisk }]}>
            {result.hb} g/dL
          </Text>
          {result.hb < 12 && <Text style={styles.warn}>⚠️ {t('camera.lowHemoglobin')}</Text>}
          <Button title={t('common.continue')} onPress={proceed} />
        </View>
      )}

      {phase !== 'done' && (
        <Button title={t('camera.capture')} onPress={takePicture} disabled={phase === 'analyzing'} />
      )}
      {phase === 'done' && (
        <Button title={t('camera.retake')} variant="secondary" onPress={() => { setPhase('idle'); setResult(null); }} />
      )}
    </View>
  );
}

/**
 * PLACEHOLDER redness extractor. In production this delegates to an on-device
 * CV routine (OpenCV ROI crop -> CIELab a* mean, or a MobileNet TFLite head)
 * that returns a 0..1 redness index. Here we return a neutral mid value so the
 * flow is demonstrable; replace with the real pipeline before release.
 */
function __extractRedness(photo) {
  // TODO: integrate @react-native-community/cv + quantized MobileNet TFLite.
  // For now, derive a stable pseudo-index from the file uri length as a stand-in.
  const seed = (photo?.uri?.length || 100) % 100;
  return 0.4 + (seed / 100) * 0.4; // 0.4 .. 0.8
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: 12 },
  instruction: { fontSize: FONTS.sizes.body, color: COLORS.text, textAlign: 'center', marginVertical: 10 },
  cameraWrap: { height: 300, borderRadius: 16, overflow: 'hidden', backgroundColor: '#000' },
  camera: { flex: 1 },
  targetBox: {
    position: 'absolute',
    top: '30%',
    left: '20%',
    right: '20%',
    height: '40%',
    borderWidth: 3,
    borderColor: COLORS.primaryLight,
    borderRadius: 12,
  },
  status: { alignItems: 'center', marginVertical: 14 },
  statusTxt: { fontSize: FONTS.sizes.bodyLarge, color: COLORS.secondary },
  resultBox: { backgroundColor: COLORS.surface, borderRadius: 14, padding: 18, marginVertical: 10, alignItems: 'center' },
  resultLabel: { fontSize: FONTS.sizes.body, color: COLORS.textSecondary },
  hb: { fontSize: 44, fontWeight: 'bold', marginVertical: 6 },
  warn: { fontSize: FONTS.sizes.body, color: COLORS.error, textAlign: 'center', marginBottom: 8 },
});
