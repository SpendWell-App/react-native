import { Image, Pressable, Text, View } from 'react-native';

import IconSymbol from '../../../components/ui/IconSymbol';
import { useAccountsStore } from '../../../stores/useAccountsStore';
import { makeThemedStyles } from '../../../theme/themedStyles';
import { font } from '../../../theme/typography';
import { useTheme } from '../../../theme/useTheme';
import { formatMinor } from '../../../utils/currency';
import type { Account } from '../../../types';

type AccountTileProps = {
  account: Account;
  balanceMinor: number;
  onPress: () => void;
};

// The wide card's sibling, sized for a horizontal strip.
function AccountTile({ account, balanceMinor, onPress }: AccountTileProps) {
  const theme = useTheme();
  const styles = themedStyles(theme);
  // Accounts predating the server-side catalogue hold a glyph name, which has
  // no artwork to look up.
  const icon = useAccountsStore((state) =>
    state.icons.find((candidate) => candidate.name === account.iconName),
  );

  return (
    <View style={styles.container}>
      <Pressable
        onPress={onPress}
        android_ripple={{ color: theme.ripple }}
        style={({ pressed }) => [styles.tile, pressed && styles.pressed]}
      >
        <View style={[styles.iconTile, { backgroundColor: account.colorHex }]}>
          {icon ? (
            <Image
              source={{ uri: icon.url }}
              style={styles.iconImage}
              resizeMode="contain"
              accessibilityLabel={icon.label}
            />
          ) : (
            <IconSymbol name={account.iconName} size={16} color="#FFFFFF" />
          )}
        </View>
        <Text style={styles.name} numberOfLines={1}>
          {account.name}
        </Text>
        <Text
          style={[styles.balance, balanceMinor < 0 && styles.balanceNegative]}
          numberOfLines={1}
        >
          {formatMinor(balanceMinor)}
        </Text>
      </Pressable>
    </View>
  );
}

export default AccountTile;

const themedStyles = makeThemedStyles((theme) => ({
  container: {
    borderRadius: theme.radii.card,
    overflow: 'hidden' as const,
  },
  tile: {
    width: 150,
    padding: 13,
    gap: 8,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radii.card,
  },
  pressed: {
    opacity: 0.75,
  },
  iconTile: {
    width: 28,
    height: 28,
    borderRadius: 9,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  iconImage: {
    width: 18,
    height: 18,
  },
  name: {
    ...font(theme),
    fontSize: 12,
    color: theme.textMuted,
  },
  balance: {
    ...font(theme, 'semibold'),
    fontSize: 19,
    color: theme.text,
  },
  balanceNegative: {
    color: theme.danger,
  },
}));
