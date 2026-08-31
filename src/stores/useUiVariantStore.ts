import { create } from 'zustand';

import { POSTHOG_API_KEY } from '../constants/config';
import type { UiVariant } from '../types';

// Not persisted and not a user setting: the variant comes from a PostHog flag
// and is latched once at startup. Re-reading it mid-session would swap the
// navigator out from under whatever screen the user is on.
type UiVariantState = {
  variant: UiVariant;
  resolved: boolean;
  resolve: (variant: UiVariant) => void;
};

export const useUiVariantStore = create<UiVariantState>((set, get) => ({
  variant: 'classic',
  // With no key there is no client to answer, so nothing is worth waiting for.
  resolved: !POSTHOG_API_KEY,

  resolve(variant) {
    if (get().resolved) {
      return;
    }
    set({ variant, resolved: true });
  },
}));
