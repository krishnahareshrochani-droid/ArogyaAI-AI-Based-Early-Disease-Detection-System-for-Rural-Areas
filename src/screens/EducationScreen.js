import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { COLORS, FONTS } from '../config/theme';
import Header from '../components/common/Header';
import Card from '../components/common/Card';
import { EDUCATION_ARTICLES, CATEGORIES } from '../config/educationContent';

export default function EducationScreen({ navigation }) {
  const { t, i18n } = useTranslation();
  const [cat, setCat] = useState('all');
  const lang = i18n.language;

  const filtered = cat === 'all' ? EDUCATION_ARTICLES : EDUCATION_ARTICLES.filter((a) => a.category === cat);

  return (
    <View style={styles.container}>
      <Header title={t('education.title')} icon="📚" onBack={() => navigation.goBack()} />
      <Text style={styles.subtitle}>📥 {t('education.subtitle')}</Text>
      <View style={styles.chips}>
        <Chip label={t('common.all')} active={cat === 'all'} onPress={() => setCat('all')} />
        {CATEGORIES.map((c) => (
          <Chip key={c.key} label={t(c.labelKey)} active={cat === c.key} onPress={() => setCat(c.key)} />
        ))}
      </View>
      <FlatList
        data={filtered}
        keyExtractor={(a) => a.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => navigation.navigate('Article', { article: item })}
            accessibilityRole="button"
          >
            <Card>
              <View style={styles.row}>
                <Text style={styles.emoji}>{item.emoji}</Text>
                <View style={styles.txt}>
                  <Text style={styles.title}>{item.title[lang] || item.title.en}</Text>
                  <Text style={styles.snippet} numberOfLines={2}>
                    {(item.body[lang] || item.body.en).slice(0, 90)}…
                  </Text>
                </View>
                <Text style={styles.more}>📖 {t('education.readMore')}</Text>
              </View>
            </Card>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

function Chip({ label, active, onPress }) {
  return (
    <TouchableOpacity onPress={onPress} style={[styles.chip, active && styles.chipActive]}>
      <Text style={[styles.chipTxt, active && styles.chipTxtActive]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  subtitle: { fontSize: FONTS.sizes.body, color: COLORS.textSecondary, paddingHorizontal: 16, marginVertical: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 10 },
  chip: { backgroundColor: COLORS.surface, borderRadius: 18, paddingHorizontal: 14, paddingVertical: 8, margin: 4 },
  chipActive: { backgroundColor: COLORS.primary },
  chipTxt: { fontSize: FONTS.sizes.caption, color: COLORS.text },
  chipTxtActive: { color: '#fff', fontWeight: 'bold' },
  list: { paddingVertical: 8 },
  row: { flexDirection: 'row', alignItems: 'center' },
  emoji: { fontSize: 32, marginRight: 12 },
  txt: { flex: 1 },
  title: { fontSize: FONTS.sizes.bodyLarge, fontWeight: 'bold', color: COLORS.text },
  snippet: { fontSize: FONTS.sizes.caption, color: COLORS.textSecondary, marginTop: 2 },
  more: { fontSize: FONTS.sizes.caption, color: COLORS.secondary, marginLeft: 8 },
});
