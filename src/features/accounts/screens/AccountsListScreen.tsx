import { useLayoutEffect } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import AccountCard from '../components/AccountCard';
import EmptyState from '../../../components/ui/EmptyState';
import IconSymbol from '../../../components/ui/IconSymbol';
import ScreenContainer from '../../../components/ui/ScreenContainer';
import { makeThemedStyles } from '../../../theme/themedStyles';
import { font } from '../../../theme/typography';
import { useTheme } from '../../../theme/useTheme';
import { useAccountBalances } from '../hooks/useAccountBalances';
import type {
  RootStackNavigationProp,
  SettingsStackScreenProps,
} from '../../../types';

type Props = SettingsStackScreenProps<'AccountsList'>;

function AccountsListScreen({ navigation }: Props) {
  const theme = useTheme();
  const styles = themedStyles(theme);
  const accountsWithBalance = useAccountBalances();
  const active = accountsWithBalance.filter((item) => !item.account.isArchived);
  const archived = accountsWithBalance.filter((item) => item.account.isArchived);
  const rootNavigation = navigation
    .getParent()
    ?.getParent<RootStackNavigationProp>();

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: ({ tintColor }) => (
        <Pressable
          onPress={() => rootNavigation?.navigate('ManageAccount')}
          style={({ pressed }) => pressed && styles.pressed}
        >
          <IconSymbol name="plus" color={tintColor ?? theme.text} />
        </Pressable>
      ),
    });
  }, [navigation, rootNavigation, theme, styles]);

  if (accountsWithBalance.length === 0) {
    return (
      <ScreenContainer>
        <EmptyState
          title="No accounts yet"
          message="Add a bank account or wallet to get started."
        />
      </ScreenContainer>
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {active.map(({ account, balanceMinor }) => (
        <AccountCard
          key={account.id}
          account={account}
          balanceMinor={balanceMinor}
          onPress={() =>
            rootNavigation?.navigate('ManageAccount', { accountId: account.id })
          }
        />
      ))}
      {archived.length > 0 ? (
        <>
          <Text style={styles.archivedTitle}>Archived</Text>
          {archived.map(({ account, balanceMinor }) => (
            <View key={account.id} style={styles.archivedCard}>
              <AccountCard
                account={account}
                balanceMinor={balanceMinor}
                onPress={() =>
                  rootNavigation?.navigate('ManageAccount', {
                    accountId: account.id,
                  })
                }
              />
            </View>
          ))}
        </>
      ) : null}
    </ScrollView>
  );
}

export default AccountsListScreen;

const themedStyles = makeThemedStyles((theme) => ({
  screen: {
    flex: 1,
    backgroundColor: theme.background,
  },
  content: {
    padding: 16,
  },
  archivedTitle: {
    ...font(theme, 'semibold'),
    fontSize: 13,
    color: theme.textMuted,
    marginTop: 12,
    marginBottom: 8,
    textTransform: 'uppercase' as const,
  },
  archivedCard: {
    opacity: 0.55,
  },
  pressed: {
    opacity: 0.75,
  },
}));
