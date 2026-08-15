import AsyncStorage from '@react-native-async-storage/async-storage';

import { StorageKeys } from '../../constants/storageKeys';
import type { BudgetService } from '../api/types';

export async function readBudget(): Promise<string | null> {
  return AsyncStorage.getItem(StorageKeys.budget);
}

export const budgetService: BudgetService = {
  async get() {
    return { monthlyBudget: await readBudget() };
  },

  async update(monthlyBudget) {
    if (monthlyBudget === null) {
      await AsyncStorage.removeItem(StorageKeys.budget);
    } else {
      await AsyncStorage.setItem(StorageKeys.budget, monthlyBudget);
    }
    return { monthlyBudget };
  },
};
