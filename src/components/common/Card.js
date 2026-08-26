import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Card as PaperCard } from 'react-native-paper';
import { COLORS } from '../../config/theme';

/** Surface card with generous padding for readability on low-end screens. */
export default function Card({ children, style = {}, elevation = 2 }) {
  return (
    <PaperCard
      style={[styles.card, style]}
      elevation={elevation}
    >
      {children}
    </PaperCard>
  );
}

const styles = StyleSheet.create({
  card: {
    marginVertical: 8,
    marginHorizontal: 12,
    backgroundColor: COLORS.background,
    borderRadius: 14,
  },
});
