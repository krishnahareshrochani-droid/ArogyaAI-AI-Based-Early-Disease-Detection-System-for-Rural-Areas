import React, { useState } from 'react';
import { View, Text, StyleSheet, Switch } from 'react-native';
import { useTranslation } from 'react-i18next';
import { COLORS, FONTS } from '../config/theme';
import Header from '../components/common/Header';
import Button from '../components/common/Button';
import { setProfile, setAnonymous } from '../store/slices/authSlice';
import { store } from '../store';

export default function ProfileScreen({ navigation }) {
  const { t } = useTranslation();
  const [age, setAge] = useState('');
  const [gender, setGender] = useState(null); // 'male' | 'female' | 'other'
  const [district, setDistrict] = useState('');
  const [anonymous, setAnon] = useState(true);

  const save = () => {
    store.dispatch(setAnonymous(anonymous));
    if (!anonymous) {
      store.dispatch(
        setProfile({
          age: age ? Number(age) : null,
          gender,
          district: district || null,
        })
      );
    }
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <Header title={t('profile.title')} icon="👤" onBack={() => navigation.goBack()} />
      <View style={styles.body}>
        <Text style={styles.subtitle}>{t('profile.subtitle')}</Text>

        <View style={styles.toggleRow}>
          <Text style={styles.toggleTxt}>🕶️ {t('profile.anonymousMode')}</Text>
          <Switch
            value={anonymous}
            onValueChange={setAnon}
            thumbColor={anonymous ? COLORS.primary : '#ccc'}
            trackColor={{ true: COLORS.primaryLight, false: '#ddd' }}
          />
        </View>

        {!anonymous && (
          <View style={styles.fields}>
            <LabeledInput label={`${t('profile.age')} (${t('common.yes')}/${t('common.no')})`} value={age} onChange={setAge} placeholder="e.g. 35" />
            <Text style={styles.fieldLabel}>⚧️ {t('profile.gender')}</Text>
            <View style={styles.seg}>
              {['male', 'female', 'other'].map((g) => (
                <Button
                  key={g}
                  title={t(`profile.${g}`)}
                  variant={gender === g ? 'primary' : 'secondary'}
                  onPress={() => setGender(g)}
                />
              ))}
            </View>
            <LabeledInput label={`📍 ${t('profile.district')}`} value={district} onChange={setDistrict} placeholder="e.g. Pune" />
          </View>
        )}

        <Button title={t('profile.saveProfile')} onPress={save} />
      </View>
    </View>
  );
}

function LabeledInput({ label, value, onChange, placeholder }) {
  return (
    <View style={{ marginVertical: 8 }}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInputStyled value={value} onChangeText={onChange} placeholder={placeholder} />
    </View>
  );
}

// Local import kept at bottom to avoid confusion with component name.
import { TextInput } from 'react-native';
function TextInputStyled({ value, onChangeText, placeholder }) {
  return (
    <TextInput
      style={{
        backgroundColor: '#fff',
        borderRadius: 10,
        padding: 14,
        fontSize: FONTS.sizes.body,
        borderWidth: 1,
        borderColor: '#ddd',
      }}
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      keyboardType="default"
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  body: { padding: 16 },
  subtitle: { fontSize: FONTS.sizes.body, color: COLORS.textSecondary, marginBottom: 12 },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    padding: 14,
    borderRadius: 12,
    marginVertical: 8,
  },
  toggleTxt: { fontSize: FONTS.sizes.bodyLarge, color: COLORS.text, flex: 1, marginRight: 10 },
  fields: { marginVertical: 8 },
  fieldLabel: { fontSize: FONTS.sizes.body, fontWeight: 'bold', color: COLORS.text, marginBottom: 6, marginTop: 10 },
  seg: { flexDirection: 'row', justifyContent: 'space-between' },
});
