import { create } from 'zustand';

import { api } from '../services';
import type { Category, CategoryData } from '../types';

type CategoriesState = {
  categories: Category[];
  hydrate: () => Promise<void>;
  addCategory: (data: CategoryData) => Promise<void>;
  updateCategory: (id: string, data: CategoryData) => Promise<void>;
  removeCategory: (id: string) => Promise<void>;
};

export const useCategoriesStore = create<CategoriesState>((set) => ({
  categories: [],

  async hydrate() {
    set({ categories: await api.categories.list() });
  },

  async addCategory(data) {
    const category = await api.categories.create(data);
    set((state) => ({ categories: [...state.categories, category] }));
  },

  async updateCategory(id, data) {
    const updated = await api.categories.update(id, data);
    set((state) => ({
      categories: state.categories.map((category) =>
        category.id === id ? updated : category,
      ),
    }));
  },

  async removeCategory(id) {
    await api.categories.remove(id);
    set((state) => ({
      categories: state.categories.filter((category) => category.id !== id),
    }));
  },
}));
