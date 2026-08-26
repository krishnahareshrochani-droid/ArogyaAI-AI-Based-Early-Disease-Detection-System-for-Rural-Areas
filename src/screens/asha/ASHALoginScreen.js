import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { COLORS, FONTS } from '../../config/theme';
import Header from '../../components/common/Header';
import Button from '../../components/common/Button';
import { loginAsha } from '../../store/slices/authSlice';
import { store } from '../../store';
import { storeAshaCredentials } from '../../services/auth';
import { TextInput } from 'react-native';

export default function ASHALoginScreen({ navigation }) {
  const { t } = useTranslation();
  const [workerId, setWorkerId] = useState('');
  const [password, setPassword] = useState('');
  const [village, setVillage] = useState('');

  const login = async () => {
    if (!workerId) return;
    // Demo: store a hash locally (keychain) and log in. Real backend verifies.
    await storeAshaCredentials(workerId, `hash:${password}`);
    store.dispatch(loginAsha({ workerId, village: village || 'Village', name: '' }));
    navigation.replace('ASHADashboard');
  };

  return (
    <View style={styles.container}>
      <Header title={t('asha.title')} icon="👩‍⚕️" onBack={() => navigation.goBack()} />
      <View style={styles.body}>
        <Field label={`🆔 ${t('asha.workerId')}`} value={workerId} onChange={setWorkerId} placeholder="ASHA12345" />
        <Field label={`🔑 ${t('asha.password')}`} value={password} onChange={setPassword} placeholder="••••••" secure />
        <Field label={`🏡 ${t('profile.district')} / ${t('asha.bulkScreen')}`} value={village} onChange={setVillage} placeholder="Village name" />
        <Button title={t('asha.login')} onPress={login} />
      </View>
    </View>
  );
}

function Field({ label, value, onChange, placeholder, secure }) {
  return (
    <View style={{ marginVertical: 8 }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        secureTextEntry={secure}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  body: { padding: 16 },
  label: { fontSize: FONTS.sizes.body, fontWeight: 'bold', color: COLORS.text, marginBottom: 6, marginTop: 8 },
  input: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 14,
    fontSize: FONTS.sizes.body,
    borderWidth: 1,
    borderColor: '#ddd',
  },
});
