import { StorageKeys } from '../../constants/storageKeys';
import { newId } from '../../utils/id';
import { assertOneLevelNesting } from '../../utils/validation';
import { readCollection, writeCollection } from './storage';
import { ApiError } from '../api/types';
import type { CategoryService } from '../api/types';
import type { Category } from '../../types';

export const categoryService: CategoryService = {
  async list() {
    return readCollection<Category>(StorageKeys.categories);
  },

  async create(data) {
    const categories = await readCollection<Category>(StorageKeys.categories);
    assertOneLevelNesting(data.parentId, categories);
    const now = new Date().toISOString();
    const category: Category = { ...data, id: newId(), createdAt: now, updatedAt: now };
    await writeCollection(StorageKeys.categories, [...categories, category]);
    return category;
  },

  async update(id, data) {
    const categories = await readCollection<Category>(StorageKeys.categories);
    const existing = categories.find((category) => category.id === id);
    if (!existing) {
      throw new ApiError('Category not found.');
    }
    const hasChildren = categories.some((category) => category.parentId === id);
    if (data.parentId && hasChildren) {
      throw new ApiError('A category with subcategories cannot become a subcategory.');
    }
    assertOneLevelNesting(data.parentId, categories);
    const updated: Category = {
      ...existing,
      ...data,
      updatedAt: new Date().toISOString(),
    };
    await writeCollection(
      StorageKeys.categories,
      categories.map((category) => (category.id === id ? updated : category)),
    );
    return updated;
  },

  async remove(id) {
    const categories = await readCollection<Category>(StorageKeys.categories);
    if (categories.some((category) => category.parentId === id)) {
      throw new ApiError('Delete or move its subcategories first.');
    }
    await writeCollection(
      StorageKeys.categories,
      categories.filter((category) => category.id !== id),
    );
  },
};
