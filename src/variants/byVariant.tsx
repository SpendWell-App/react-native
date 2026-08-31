import { useUiVariantStore } from '../stores/useUiVariantStore';
import type { ComponentType } from 'react';

type Variants<P> = {
  classic: ComponentType<P>;
  // Absent while a screen has not been redesigned yet, in which case the
  // classic one stands in for both variants.
  ledger?: ComponentType<P>;
};

// Resolves a screen or navigator against the latched UI variant, so callers
// keep importing one path and never learn that the thing forked.
export function byVariant<P extends object>(variants: Variants<P>) {
  function VariantScreen(props: P) {
    const variant = useUiVariantStore((state) => state.variant);
    const Screen =
      variant === 'ledger' ? variants.ledger ?? variants.classic : variants.classic;
    return <Screen {...props} />;
  }

  return VariantScreen;
}
