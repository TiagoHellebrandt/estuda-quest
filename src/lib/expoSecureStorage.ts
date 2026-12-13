import * as SecureStore from 'expo-secure-store';

import type { SecureStorage } from './secureStorage';

/** Refresh token no Keychain (iOS) e no Keystore (Android). */
export const expoSecureStorage: SecureStorage = {
  get: (key) => SecureStore.getItemAsync(key),
  set: (key, value) => SecureStore.setItemAsync(key, value),
  remove: (key) => SecureStore.deleteItemAsync(key),
};
