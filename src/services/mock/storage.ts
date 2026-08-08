import AsyncStorage from '@react-native-async-storage/async-storage';

import { StorageKeys } from '../../constants/storageKeys';
import {
  SEED_ACCOUNTS,
  SEED_CATEGORIES,
  SEED_RECURRING,
  SEED_TRANSACTIONS,
} from './seed';

let seedChecked = false;

export async function ensureSeeded(): Promise<void> {
  if (seedChecked) {
    return;
  }
  const seeded = await AsyncStorage.getItem(StorageKeys.seeded);
  if (!seeded) {
    await AsyncStorage.multiSet([
      [StorageKeys.accounts, JSON.stringify(SEED_ACCOUNTS)],
      [StorageKeys.categories, JSON.stringify(SEED_CATEGORIES)],
      [StorageKeys.transactions, JSON.stringify(SEED_TRANSACTIONS)],
      [StorageKeys.recurring, JSON.stringify(SEED_RECURRING)],
      [StorageKeys.seeded, 'true'],
    ]);
  }
  seedChecked = true;
}

export async function readCollection<T>(key: string): Promise<T[]> {
  await ensureSeeded();
  const raw = await AsyncStorage.getItem(key);
  return raw ? (JSON.parse(raw) as T[]) : [];
}

export async function writeCollection<T>(key: string, items: T[]): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(items));
}
