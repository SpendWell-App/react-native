import { Image, Pressable, Text, View } from 'react-native';

import IconSymbol from '../../../components/ui/IconSymbol';
import { useAccountsStore } from '../../../stores/useAccountsStore';
import { makeThemedStyles } from '../../../theme/themedStyles';
import { font } from '../../../theme/typography';
import { useTheme } from '../../../theme/useTheme';
import { formatMinor } from '../../../utils/currency';
import type { Account } from '../../../types';

type AccountCardProps = {
  account: Account;
  balanceMinor: number;
  onPress: () => void;
};

function AccountCard({ account, balanceMinor, onPress }: AccountCardProps) {
  const theme = useTheme();
  const styles = themedStyles(theme);
  // Accounts created before the catalogue moved server-side hold a
  // MaterialCommunityIcons glyph name, which has no artwork to look up.
  const icon = useAccountsStore((state) =>
    state.icons.find((candidate) => candidate.name === account.iconName),
  );

  return (
    <View style={styles.container}>
      <Pressable
        onPress={onPress}
        android_ripple={{ color: theme.ripple }}
        style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      >
        <View style={[styles.iconCircle, { backgroundColor: account.colorHex }]}>
          {icon ? (
            <Image
              source={{ uri: icon.url }}
              style={styles.iconImage}
              resizeMode="contain"
              accessibilityLabel={icon.label}
            />
          ) : (
            <IconSymbol name={account.iconName} size={20} color="#FFFFFF" />
          )}
        </View>
        <View style={styles.details}>
          <Text style={styles.name}>{account.name}</Text>
          <Text style={styles.type}>{account.type}</Text>
        </View>
        <Text
          style={[styles.balance, balanceMinor < 0 && styles.balanceNegative]}
        >
          {formatMinor(balanceMinor)}
        </Text>
      </Pressable>
    </View>
  );
}

export default AccountCard;

const themedStyles = makeThemedStyles((theme) => ({
  container: {
    borderRadius: theme.radii.card,
    overflow: 'hidden' as const,
    marginBottom: 10,
  },
  card: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    backgroundColor: theme.surface,
    borderRadius: theme.radii.card,
    borderWidth: 1,
    borderColor: theme.border,
    padding: 14,
  },
  pressed: {
    opacity: 0.75,
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    marginRight: 12,
  },
  iconImage: {
    width: 24,
    height: 24,
  },
  details: {
    flex: 1,
  },
  name: {
    ...font(theme, 'semibold'),
    fontSize: 16,
    color: theme.text,
  },
  type: {
    ...font(theme),
    fontSize: 13,
    color: theme.textMuted,
    textTransform: 'capitalize' as const,
  },
  balance: {
    ...font(theme, 'semibold'),
    fontSize: 16,
    color: theme.text,
  },
  balanceNegative: {
    color: theme.expense,
  },
}));
