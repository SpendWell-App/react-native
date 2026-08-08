import { useCategoriesStore } from '../../../stores/useCategoriesStore';
import type { Category } from '../../../types';

export type CategoryGroup = {
  parent: Category;
  children: Category[];
};

export function useCategoryTree(): CategoryGroup[] {
  const categories = useCategoriesStore((state) => state.categories);
  return categories
    .filter((category) => !category.parentId)
    .map((parent) => ({
      parent,
      children: categories.filter((category) => category.parentId === parent.id),
    }));
}
