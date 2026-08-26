import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { COLORS, FONTS, TOUCH_TARGET } from '../../config/theme';

/**
 * Large, high-contrast button with a minimum 48x48dp touch target.
 * Defaults to the primary health-green. Used everywhere for one-thumb use.
 */
export default function Button({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  icon = null,
  style = {},
  textStyle = {},
}) {
  const bg = variant === 'secondary' ? COLORS.secondary : COLORS.primary;
  const bgDisabled = variant === 'secondary' ? COLORS.disabled : '#9E9E9E';
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      style={[
        styles.btn,
        { backgroundColor: disabled ? bgDisabled : bg, minHeight: TOUCH_TARGET },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color="#fff" />
      ) : (
        <>
          {icon}
          <Text style={[styles.label, { fontSize: FONTS.sizes.button }, textStyle]}>{title}</Text>
        </>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    marginVertical: 8,
  },
  label: {
    color: '#fff',
    fontWeight: 'bold',
    textAlign: 'center',
  },
});
