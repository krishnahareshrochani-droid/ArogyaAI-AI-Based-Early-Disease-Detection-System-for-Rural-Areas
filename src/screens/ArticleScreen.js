import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useTranslation } from 'react-i18next';
import { COLORS, FONTS } from '../config/theme';
import Header from '../components/common/Header';

export default function ArticleScreen({ route, navigation }) {
  const { t, i18n } = useTranslation();
  const { article } = route.params || {};
  const lang = i18n.language;
  if (!article) return null;
  return (
    <View style={styles.container}>
      <Header title={article.title[lang] || article.title.en} icon={article.emoji} onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.body}>
        <Text style={styles.text}>{article.body[lang] || article.body.en}</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  body: { padding: 20 },
  text: { fontSize: FONTS.sizes.bodyLarge, color: COLORS.text, lineHeight: 30 },
});
