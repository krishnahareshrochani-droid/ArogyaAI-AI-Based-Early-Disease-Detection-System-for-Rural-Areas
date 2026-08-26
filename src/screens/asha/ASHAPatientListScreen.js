import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { COLORS, FONTS } from '../../config/theme';
import Header from '../../components/common/Header';
import Card from '../../components/common/Card';
import RiskBadge from '../../components/common/RiskBadge';
import { getRecords } from '../../services/database';
import { store } from '../../store';

export default function ASHAPatientListScreen({ navigation }) {
  const { t } = useTranslation();
  const [rows, setRows] = useState([]);
  const asha = store.getState().auth.asha;

  useEffect(() => {
    (async () => {
      const all = await getRecords(2000);
      setRows(all.filter((r) => r.ashaWorkerId === asha.workerId));
    })();
  }, []);

  return (
    <View style={styles.container}>
      <Header title={t('asha.patients')} icon="👥" onBack={() => navigation.goBack()} />
      {rows.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyEmoji}>👥</Text>
          <Text style={styles.emptyTxt}>{t('nearby.noResults')}</Text>
        </View>
      ) : (
        <FlatList
          data={rows}
          keyExtractor={(r) => r.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <TouchableOpacity onPress={() => navigation.navigate('Result', { record: item, readOnly: true })}>
              <Card>
                <View style={styles.head}>
                  <Text style={styles.disease}>{t(`disease.${item.disease}Title`)}</Text>
                  <RiskBadge level={item.riskLevel} percent={item.riskPercent} />
                </View>
                <Text style={styles.date}>{new Date(item.createdAt).toLocaleString()}</Text>
                {item.hb ? <Text style={styles.hb}>Hb: {item.hb} g/dL</Text> : null}
              </Card>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  list: { paddingVertical: 8 },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  disease: { fontSize: FONTS.sizes.bodyLarge, fontWeight: 'bold', color: COLORS.text, flex: 1, marginRight: 8 },
  date: { fontSize: FONTS.sizes.caption, color: COLORS.textSecondary, marginTop: 6 },
  hb: { fontSize: FONTS.sizes.caption, color: COLORS.secondary, marginTop: 2 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyEmoji: { fontSize: 60 },
  emptyTxt: { fontSize: FONTS.sizes.body, color: COLORS.textSecondary, marginTop: 10, textAlign: 'center', paddingHorizontal: 30 },
});
