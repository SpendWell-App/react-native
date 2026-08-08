import { useLayoutEffect } from 'react';
import { FlatList, Pressable, StyleSheet } from 'react-native';

import RecurringListItem from '../components/RecurringListItem';
import EmptyState from '../../../components/ui/EmptyState';
import IconSymbol from '../../../components/ui/IconSymbol';
import ScreenContainer from '../../../components/ui/ScreenContainer';
import { useTheme } from '../../../theme/useTheme';
import { useRecurringStore } from '../../../stores/useRecurringStore';
import type {
  RootStackNavigationProp,
  SettingsStackScreenProps,
} from '../../../types';

type Props = SettingsStackScreenProps<'RecurringList'>;

function RecurringListScreen({ navigation }: Props) {
  const theme = useTheme();
  const rules = useRecurringStore((state) => state.rules);
  const updateRule = useRecurringStore((state) => state.updateRule);
  const rootNavigation = navigation
    .getParent()
    ?.getParent<RootStackNavigationProp>();

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: ({ tintColor }) => (
        <Pressable
          onPress={() => rootNavigation?.navigate('ManageRecurring')}
          style={({ pressed }) => pressed && styles.pressed}
        >
          <IconSymbol name="plus" color={tintColor ?? theme.text} />
        </Pressable>
      ),
    });
  }, [navigation, rootNavigation, theme]);

  if (rules.length === 0) {
    return (
      <ScreenContainer>
        <EmptyState
          title="No recurring payments"
          message="Add subscriptions and direct debits with the + button."
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <FlatList
        data={rules}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <RecurringListItem
            rule={item}
            onPress={() =>
              rootNavigation?.navigate('ManageRecurring', { recurringId: item.id })
            }
            onToggleActive={(isActive) => {
              const { id, createdAt, updatedAt, ...data } = item;
              updateRule(item.id, { ...data, isActive });
            }}
          />
        )}
      />
    </ScreenContainer>
  );
}

export default RecurringListScreen;

const styles = StyleSheet.create({
  pressed: {
    opacity: 0.75,
  },
});
