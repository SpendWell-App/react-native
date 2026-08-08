import { ApiError } from '../services/api/types';
import type { Category, TransactionData } from '../types';

export function assertValidTransaction(data: TransactionData): void {
  if (data.type === 'transfer') {
    if (!data.toAccountId) {
      throw new ApiError('A transfer needs a destination account.');
    }
    if (data.toAccountId === data.accountId) {
      throw new ApiError('A transfer needs two different accounts.');
    }
    if (data.categoryId || data.splits.length > 0) {
      throw new ApiError('Transfers cannot have a category or splits.');
    }
    return;
  }
  if (data.toAccountId || data.toAmountMinor !== null) {
    throw new ApiError('Only transfers can have a destination account.');
  }
  if (data.splits.length > 0) {
    if (data.categoryId) {
      throw new ApiError('A split transaction cannot also have a direct category.');
    }
    const total = data.splits.reduce((sum, split) => sum + split.amountMinor, 0);
    if (total !== data.amountMinor) {
      throw new ApiError('Split amounts must add up to the transaction total.');
    }
  }
}

export function assertOneLevelNesting(
  parentId: string | null,
  categories: Category[],
): void {
  if (!parentId) {
    return;
  }
  const parent = categories.find((category) => category.id === parentId);
  if (!parent) {
    throw new ApiError('Parent category does not exist.');
  }
  if (parent.parentId) {
    throw new ApiError('Categories can only be nested one level deep.');
  }
}
