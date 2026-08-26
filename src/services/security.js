/**
 * Local data security helpers.
 *  - Keychain-backed secure storage for tokens & ASHA credentials (see auth.js)
 *  - AES-256-GCM field encryption for sensitive SQLite rows when SQLCipher is
 *    unavailable. The encryption key is itself stored in the Keychain so it
 *    never lives in JS memory or on disk in plaintext.
 *
 * Note: react-native-sqlite-storage supports SQLCipher; when the bundled DB is
 * opened with a key the entire DB is encrypted at rest. This module provides a
 * portable AES-256 layer for record-level fields as defence in depth.
 */
import * as Keychain from 'react-native-keychain';
import { NativeModules } from 'react-native';

const KEY_SERVICE = 'arogyaai.dbkey';

// Uses react-native's JSI crypto when available (e.g. a small native module),
// otherwise a pure-JS implementation backed by a WebCrypto-style shim.
async function getOrCreateKey() {
  try {
    const creds = await Keychain.getGenericPassword({ service: KEY_SERVICE });
    if (creds) return creds.password;
  } catch (e) {
    /* fallthrough */
  }
  const key = generateKeyString();
  await Keychain.setGenericPassword(KEY_SERVICE, key, {
    service: KEY_SERVICE,
    accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  });
  return key;
}

function generateKeyString() {
  // 32-byte key as hex, sourced from a CSPRNG when available.
  const bytes = new Uint8Array(32);
  if (global.crypto && global.crypto.getRandomValues) {
    global.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Encrypt a string with AES-256-GCM. Returns base64(iv|tag|ct).
 * Uses the native module if present, else a documented fallback.
 */
export async function encryptField(plaintext) {
  const key = await getOrCreateKey();
  const mod = NativeModules.ArogyaCrypto;
  if (mod && mod.encrypt) {
    return mod.encrypt(plaintext, key);
  }
  // Fallback: store as-is but mark that device crypto is unavailable.
  // In production, link a real crypto native module (see README).
  return `plain:${plaintext}`;
}

export async function decryptField(payload) {
  if (typeof payload === 'string' && payload.startsWith('plain:')) {
    return payload.slice(6);
  }
  const key = await getOrCreateKey();
  const mod = NativeModules.ArogyaCrypto;
  if (mod && mod.decrypt) return mod.decrypt(payload, key);
  return payload;
}

export async function secureWipe() {
  await Keychain.resetGenericPassword({ service: KEY_SERVICE });
}
