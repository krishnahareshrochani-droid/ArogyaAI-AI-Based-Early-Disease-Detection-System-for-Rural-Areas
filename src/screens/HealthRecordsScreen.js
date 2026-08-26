import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { COLORS, FONTS } from '../config/theme';
import Header from '../components/common/Header';
import Card from '../components/common/Card';
import RiskBadge from '../components/common/RiskBadge';
import { getRecords } from '../services/database';
import { setRecords } from '../store/slices/healthSlice';
import { store } from '../store';

export default function HealthRecordsScreen({ navigation }) {
  const { t } = useTranslation();
  const [records, setLocal] = useState([]);

  const load = async () => {
    const rows = await getRecords(200);
    setLocal(rows);
    store.dispatch(setRecords(rows));
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <View style={styles.container}>
      <Header title={t('home.history')} icon="📋" onBack={() => navigation.goBack()} />
      {records.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyEmoji}>📭</Text>
          <Text style={styles.emptyTxt}>{t('common.offline')}</Text>
        </View>
      ) : (
        <FlatList
          data={records}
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
  emptyEmoji: { fontSize: 64 },
  emptyTxt: { fontSize: FONTS.sizes.body, color: COLORS.textSecondary, marginTop: 10 },
});
