/**
 * Auth token storage. Tokens are kept in the OS secure enclave / keychain
 * (react-native-keychain) – never in AsyncStorage or Redux.
 */
import * as Keychain from 'react-native-keychain';

const TOKEN_KEY = 'arogyaai.jwt';
const REFRESH_KEY = 'arogyaai.refresh';

export async function storeToken(jwt, refresh) {
  await Keychain.setGenericPassword(TOKEN_KEY, JSON.stringify({ jwt, refresh }), {
    service: TOKEN_KEY,
    accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  });
}

export async function getToken() {
  try {
    const creds = await Keychain.getGenericPassword({ service: TOKEN_KEY });
    if (creds) return JSON.parse(creds.password).jwt;
  } catch (e) {
    /* keychain may be unavailable on simulator */
  }
  return null;
}

export async function clearToken() {
  await Keychain.resetGenericPassword({ service: TOKEN_KEY });
}

// ASHA worker credentials are stored separately in the secure store.
export async function storeAshaCredentials(workerId, passwordHash) {
  await Keychain.setGenericPassword(`asha.${workerId}`, passwordHash, {
    service: `asha.${workerId}`,
    accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  });
}

export async function getAshaCredentials(workerId) {
  try {
    const creds = await Keychain.getGenericPassword({ service: `asha.${workerId}` });
    return creds ? creds.password : null;
  } catch (e) {
    return null;
  }
}
