import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Switch } from 'react-native';
import { useTranslation } from 'react-i18next';
import MapView, { Marker, PROVIDER_DEFAULT } from 'react-native-maps';
import { COLORS, FONTS } from '../config/theme';
import { HEALTH_CENTRE_TYPES } from '../config/constants';
import Header from '../components/common/Header';
import Card from '../components/common/Card';
import { getCachedHealthCentres } from '../services/database';
import { cacheNearby } from '../store/slices/healthSlice';
import { setLastLocation } from '../services/sync';
import { store } from '../store';
import { getCurrentLocation, requestLocationPermission, FALLBACK_LOCATION } from '../services/location';

const TYPE_COLOR = {
  [HEALTH_CENTRE_TYPES.PHC]: COLORS.phc,
  [HEALTH_CENTRE_TYPES.CHC]: COLORS.chc,
  [HEALTH_CENTRE_TYPES.DISTRICT_HOSPITAL]: COLORS.districtHospital,
  [HEALTH_CENTRE_TYPES.ASHA]: COLORS.asha,
};

const TYPE_LABEL = {
  [HEALTH_CENTRE_TYPES.PHC]: 'nearby.phc',
  [HEALTH_CENTRE_TYPES.CHC]: 'nearby.chc',
  [HEALTH_CENTRE_TYPES.DISTRICT_HOSPITAL]: 'nearby.districtHospital',
  [HEALTH_CENTRE_TYPES.ASHA]: 'nearby.asha',
};

export default function NearbyHealthCentresScreen({ navigation }) {
  const { t } = useTranslation();
  const [centres, setCentres] = useState([]);
  const [view, setView] = useState('map'); // map | list
  const [region, setRegion] = useState({
    latitude: FALLBACK_LOCATION.lat,
    longitude: FALLBACK_LOCATION.lng,
    latitudeDelta: 0.5,
    longitudeDelta: 0.5,
  });
  const [locOff, setLocOff] = useState(false);

  const load = async () => {
    const ok = await requestLocationPermission().catch(() => false);
    let pos = null;
    if (ok) {
      pos = await getCurrentLocation().catch(() => null);
    }
    if (!pos) {
      setLocOff(true);
      pos = FALLBACK_LOCATION;
    } else {
      setLocOff(false);
      setLastLocation(pos.lat, pos.lng);
    }
    setRegion({ ...region, latitude: pos.lat, longitude: pos.lng });
    const cached = await getCachedHealthCentres(pos.lat, pos.lng, 100);
    setCentres(cached);
    store.dispatch(cacheNearby(cached));
  };

  useEffect(() => {
    load();
  }, []);

  const call = (phone) => {
    if (phone) require('react-native').Linking.openURL(`tel:${phone}`).catch(() => {});
  };

  return (
    <View style={styles.container}>
      <Header
        title={t('nearby.title')}
        icon="🏥"
        right={
          <Switch value={view === 'list'} onValueChange={(v) => setView(v ? 'list' : 'map')} thumbColor={COLORS.primary} />
        }
        onBack={() => navigation.goBack()}
      />
      {locOff && <Text style={styles.warn}>📍 {t('nearby.locationOff')}</Text>}

      {centres.length === 0 && !locOff ? (
        <View style={styles.empty}>
          <Text style={styles.emptyEmoji}>🗺️</Text>
          <Text style={styles.emptyTxt}>{t('nearby.noResults')}</Text>
        </View>
      ) : view === 'map' ? (
        <MapView
          provider={PROVIDER_DEFAULT}
          style={styles.map}
          region={region}
          onRegionChangeComplete={(r) => setRegion(r)}
        >
          {centres.map((c) => (
            <Marker
              key={c.id}
              coordinate={{ latitude: c.lat, longitude: c.lng }}
              pinColor={TYPE_COLOR[c.type] || COLORS.primary}
              title={c.name}
              description={t(TYPE_LABEL[c.type] || 'nearby.phc')}
            />
          ))}
        </MapView>
      ) : (
        <FlatList
          data={centres}
          keyExtractor={(c) => c.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <Card>
              <View style={styles.row}>
                <View style={[styles.dot, { backgroundColor: TYPE_COLOR[item.type] || COLORS.primary }]} />
                <View style={styles.info}>
                  <Text style={styles.name}>{item.name}</Text>
                  <Text style={styles.meta}>{t(TYPE_LABEL[item.type] || 'nearby.phc')} · 📍 {item.distanceKm} km</Text>
                  {item.openHours ? <Text style={styles.meta}>🕒 {item.openHours}</Text> : null}
                  {item.services?.length ? <Text style={styles.meta}>🩺 {item.services.join(', ')}</Text> : null}
                </View>
              </View>
              {item.phone ? (
                <TouchableOpacity style={styles.callBtn} onPress={() => call(item.phone)} accessibilityRole="button">
                  <Text style={styles.callTxt}>📞 {t('nearby.call')}</Text>
                </TouchableOpacity>
              ) : null}
            </Card>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  map: { flex: 1 },
  list: { paddingVertical: 8 },
  row: { flexDirection: 'row' },
  dot: { width: 14, height: 14, borderRadius: 7, marginTop: 6, marginRight: 12 },
  info: { flex: 1 },
  name: { fontSize: FONTS.sizes.bodyLarge, fontWeight: 'bold', color: COLORS.text },
  meta: { fontSize: FONTS.sizes.caption, color: COLORS.textSecondary, marginTop: 2 },
  callBtn: { backgroundColor: COLORS.secondary, borderRadius: 10, padding: 12, marginTop: 10, alignItems: 'center' },
  callTxt: { color: '#fff', fontWeight: 'bold', fontSize: FONTS.sizes.body },
  warn: { backgroundColor: '#FFF3E0', color: COLORS.warning, padding: 10, fontSize: FONTS.sizes.caption },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyEmoji: { fontSize: 60 },
  emptyTxt: { fontSize: FONTS.sizes.body, color: COLORS.textSecondary, marginTop: 10, textAlign: 'center', paddingHorizontal: 30 },
});
