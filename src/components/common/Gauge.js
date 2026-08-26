import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Easing } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { COLORS, FONTS } from '../../config/theme';
import { useTranslation } from 'react-i18next';

/**
 * Animated circular risk gauge (0–100%).
 * Colour changes with risk band. Built with react-native-svg + Animated so it
 * runs at 60fps even on budget devices.
 */
export default function Gauge({ value = 0, size = 210, strokeWidth = 18 }) {
  const { t } = useTranslation();
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    progress.setValue(0);
    Animated.timing(progress, {
      toValue: Math.max(0, Math.min(100, value)),
      duration: 900,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [value, progress]);

  const dashOffset = progress.interpolate({
    inputRange: [0, 100],
    outputRange: [circumference, 0],
  });

  const color =
    value <= 33 ? COLORS.lowRisk : value <= 66 ? COLORS.mediumRisk : COLORS.highRisk;

  const display = progress.interpolate({
    inputRange: [0, 100],
    outputRange: ['0', '100'],
  });

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#E0E0E0"
          strokeWidth={strokeWidth}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          fill="none"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <View style={styles.center}>
        <View style={styles.valueRow}>
          <Animated.Text style={[styles.value, { color }]}>{display}</Animated.Text>
          <Text style={styles.pct}>%</Text>
        </View>
        <Text style={styles.label}>{t('result.riskPercent')}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
  valueRow: { flexDirection: 'row', alignItems: 'flex-end' },
  value: { fontSize: 46, fontWeight: 'bold' },
  pct: { fontSize: 22, color: COLORS.textSecondary, marginBottom: 6 },
  label: { fontSize: FONTS.sizes.caption, color: COLORS.textSecondary, marginTop: 2 },
});
