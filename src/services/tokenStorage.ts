import * as SecureStore from 'expo-secure-store';

import { StorageKeys } from '../constants/storageKeys';

// The Sanctum token is a credential, so it lives in the keychain/keystore
// rather than alongside the domain data in AsyncStorage.
export function readToken(): Promise<string | null> {
  return SecureStore.getItemAsync(StorageKeys.authToken);
}

export function writeToken(token: string): Promise<void> {
  return SecureStore.setItemAsync(StorageKeys.authToken, token);
}

export function clearToken(): Promise<void> {
  return SecureStore.deleteItemAsync(StorageKeys.authToken);
}
