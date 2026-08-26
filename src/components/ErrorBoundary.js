import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS, FONTS } from '../config/theme';

/**
 * Top-level error boundary. Prevents a single crash from blanking the app and
 * (in production) reports to Firebase Crashlytics with ONLY anonymous,
 * privacy-safe diagnostics (no PII, no health data).
 */
export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    // Privacy-safe: log only the error class + component stack, never data.
    try {
      // eslint-disable-next-line no-console
      console.error('[ArogyaAI] crash', error?.name, info?.componentStack);
      // Crashlytics.getInstance().recordError(new Error(error?.name)); // when linked
    } catch (e) {
      /* ignore */
    }
  }

  reset = () => this.setState({ hasError: false, error: null });

  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.box}>
          <Text style={styles.emoji}>😕</Text>
          <Text style={styles.title}>Something went wrong</Text>
          <Text style={styles.body}>The app hit a problem but your data is safe on this device.</Text>
          <TouchableOpacity style={styles.btn} onPress={this.reset}>
            <Text style={styles.btnTxt}>Retry</Text>
          </TouchableOpacity>
        </View>
      );
    }
    return this.props.children;
  }
}

const styles = StyleSheet.create({
  box: { flex: 1, backgroundColor: COLORS.background, alignItems: 'center', justifyContent: 'center', padding: 30 },
  emoji: { fontSize: 60 },
  title: { fontSize: FONTS.sizes.heading, fontWeight: 'bold', color: COLORS.primary, marginTop: 10 },
  body: { fontSize: FONTS.sizes.body, color: COLORS.textSecondary, textAlign: 'center', marginTop: 8, marginBottom: 18 },
  btn: { backgroundColor: COLORS.primary, paddingHorizontal: 30, paddingVertical: 12, borderRadius: 12 },
  btnTxt: { color: '#fff', fontWeight: 'bold', fontSize: FONTS.sizes.body },
});
