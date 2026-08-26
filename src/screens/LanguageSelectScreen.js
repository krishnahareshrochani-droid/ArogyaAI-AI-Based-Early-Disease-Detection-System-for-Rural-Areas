import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { COLORS, FONTS } from '../config/theme';
import { LANGUAGES } from '../config/constants';
import { setLanguage } from '../store/slices/languageSlice';
import { store } from '../store';
import Header from '../components/common/Header';

export default function LanguageSelectScreen({ navigation }) {
  const { t } = useTranslation();

  const choose = (code) => {
    store.dispatch(setLanguage(code));
    navigation.replace('Home');
  };

  return (
    <View style={styles.container}>
      <Header title={t('language.title')} icon="🌐" />
      <Text style={styles.subtitle}>{t('language.subtitle')}</Text>
      <FlatList
        data={LANGUAGES}
        keyExtractor={(l) => l.code}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => choose(item.code)}
            style={styles.row}
            accessibilityRole="button"
            accessibilityLabel={item.native}
          >
            <Text style={styles.flag}>{item.flag}</Text>
            <View style={styles.txtWrap}>
              <Text style={styles.native}>{item.native}</Text>
              <Text style={styles.english}>{item.name}</Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  subtitle: { fontSize: FONTS.sizes.body, color: COLORS.textSecondary, paddingHorizontal: 16, paddingVertical: 12 },
  list: { paddingHorizontal: 12, paddingBottom: 20 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 16,
    marginVertical: 6,
  },
  flag: { fontSize: 32, marginRight: 14 },
  txtWrap: { flex: 1 },
  native: { fontSize: FONTS.sizes.bodyLarge, fontWeight: 'bold', color: COLORS.text },
  english: { fontSize: FONTS.sizes.caption, color: COLORS.textSecondary },
  chevron: { fontSize: 28, color: COLORS.primary },
});
