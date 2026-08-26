import React, { useState } from 'react';
import { View, Text, StyleSheet, Switch, Alert } from 'react-native';
import { useTranslation } from 'react-i18next';
import { COLORS, FONTS } from '../config/theme';
import Header from '../components/common/Header';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import ConsentModal from '../components/common/ConsentModal';
import { LANGUAGES } from '../config/constants';
import { setLanguage } from '../store/slices/languageSlice';
import { grantCloudSyncConsent, revokeCloudSyncConsent, setAnonymous, resetAll } from '../store/slices/authSlice';
import { setNotifications, setFontSize, setHighContrast } from '../store/slices/settingsSlice';
import { store } from '../store';
import { deleteAllRecords, addAuditLog } from '../services/database';

export default function SettingsScreen({ navigation }) {
  const { t, i18n } = useTranslation();
  const state = store.getState();
  const [consentVisible, setConsentVisible] = useState(false);

  const langName = (LANGUAGES.find((l) => l.code === i18n.language) || {}).native || 'English';

  const toggleConsent = () => {
    if (state.auth.cloudSyncConsent) {
      store.dispatch(revokeCloudSyncConsent());
      addAuditLog({ actor: 'user', action: 'revoke_consent', detail: 'Cloud sync consent revoked' });
    } else {
      setConsentVisible(true);
    }
  };

  const acceptConsent = () => {
    store.dispatch(grantCloudSyncConsent());
    setConsentVisible(false);
    addAuditLog({ actor: 'user', action: 'grant_consent', detail: 'Cloud sync consent granted' });
  };

  const deleteEverything = () => {
    Alert.alert(t('settings.deleteData'), t('settings.deleteConfirm'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('settings.deleteData'),
        style: 'destructive',
        onPress: async () => {
          await deleteAllRecords();
          await addAuditLog({ actor: 'user', action: 'delete_all', detail: 'User deleted all local data' });
          Alert.alert('✅', t('common.done'));
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <Header title={t('settings.title')} icon="⚙️" onBack={() => navigation.goBack()} />
      <View style={styles.body}>
        <Card>
          <Row label={`🌐 ${t('settings.language')}`} value={langName} onPress={() => navigation.navigate('LanguageSelect')} />
          <Divider />
          <SwitchRow
            label={`🕶️ ${t('settings.anonymous')}`}
            value={state.auth.isAnonymous}
            onToggle={(v) => store.dispatch(setAnonymous(v))}
          />
          <Divider />
          <SwitchRow
            label={`🔔 ${t('settings.notifications')}`}
            value={state.settings.notificationsEnabled}
            onToggle={(v) => store.dispatch(setNotifications(v))}
          />
          <Divider />
          <SwitchRow
            label={`🔐 ${t('settings.consent')}`}
            value={state.auth.cloudSyncConsent}
            onToggle={toggleConsent}
          />
        </Card>

        <Card>
          <Text style={styles.heading}>📏 {t('settings.privacy')}</Text>
          <Text style={styles.para}>• DPDP Act 2023 · • {t('common.anonymous')} · • 🗑️ {t('settings.deleteData')}</Text>
        </Card>

        <Button title={t('settings.deleteData')} variant="secondary" onPress={deleteEverything} />
        <ConsentModal visible={consentVisible} onAccept={acceptConsent} onDecline={() => setConsentVisible(false)} />
      </View>
    </View>
  );
}

function Row({ label, value, onPress }) {
  return (
    <TouchableOpacity style={styles.row} onPress={onPress}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value} ›</Text>
    </TouchableOpacity>
  );
}
function SwitchRow({ label, value, onToggle }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Switch value={value} onValueChange={onToggle} thumbColor={value ? COLORS.primary : '#ccc'} trackColor={{ true: COLORS.primaryLight, false: '#ddd' }} />
    </View>
  );
}
function Divider() {
  return <View style={styles.divider} />;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  body: { padding: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12 },
  rowLabel: { fontSize: FONTS.sizes.body, color: COLORS.text, flex: 1 },
  rowValue: { fontSize: FONTS.sizes.body, color: COLORS.primary, fontWeight: 'bold' },
  divider: { height: 1, backgroundColor: '#eee' },
  heading: { fontSize: FONTS.sizes.bodyLarge, fontWeight: 'bold', color: COLORS.secondary, marginBottom: 6 },
  para: { fontSize: FONTS.sizes.caption, color: COLORS.textSecondary, lineHeight: 22 },
});
