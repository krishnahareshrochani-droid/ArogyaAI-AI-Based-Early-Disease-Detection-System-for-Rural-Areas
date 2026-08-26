import React from 'react';
import { View, StyleSheet } from 'react-native';
import Pdf from 'react-native-pdf';
import { COLORS } from '../config/theme';
import Header from '../components/common/Header';

/** Renders the generated health-report PDF via react-native-pdf. */
export default function PdfViewerScreen({ route, navigation }) {
  const { uri } = route.params || {};
  return (
    <View style={styles.container}>
      <Header title="PDF" icon="📄" onBack={() => navigation.goBack()} />
      <View style={styles.pdfWrap}>
        <Pdf
          source={{ uri, cache: true }}
          style={styles.pdf}
          onError={(e) => console.warn('PDF error', e)}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  pdfWrap: { flex: 1 },
  pdf: { flex: 1, width: '100%', height: '100%' },
});
