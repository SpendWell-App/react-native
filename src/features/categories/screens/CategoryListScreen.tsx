import { useLayoutEffect } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import CategoryListItem from '../components/CategoryListItem';
import IconSymbol from '../../../components/ui/IconSymbol';
import { makeThemedStyles } from '../../../theme/themedStyles';
import { font } from '../../../theme/typography';
import { useTheme } from '../../../theme/useTheme';
import { useCategoryTree } from '../hooks/useCategoryTree';
import type {
  RootStackNavigationProp,
  SettingsStackScreenProps,
} from '../../../types';

type Props = SettingsStackScreenProps<'CategoryList'>;

function CategoryListScreen({ navigation }: Props) {
  const theme = useTheme();
  const styles = themedStyles(theme);
  const tree = useCategoryTree();
  const rootNavigation = navigation
    .getParent()
    ?.getParent<RootStackNavigationProp>();

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: ({ tintColor }) => (
        <Pressable
          onPress={() => rootNavigation?.navigate('ManageCategory')}
          style={({ pressed }) => pressed && styles.pressed}
        >
          <IconSymbol name="plus" color={tintColor ?? theme.text} />
        </Pressable>
      ),
    });
  }, [navigation, rootNavigation, theme]);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {tree.map(({ parent, children }) => (
        <View key={parent.id} style={styles.group}>
          <CategoryListItem
            category={parent}
            onPress={() =>
              rootNavigation?.navigate('ManageCategory', { categoryId: parent.id })
            }
          />
          {children.map((child) => (
            <CategoryListItem
              key={child.id}
              category={child}
              isChild
              onPress={() =>
                rootNavigation?.navigate('ManageCategory', { categoryId: child.id })
              }
            />
          ))}
          <Pressable
            onPress={() =>
              rootNavigation?.navigate('ManageCategory', { parentId: parent.id })
            }
            style={({ pressed }) => [styles.addChild, pressed && styles.pressed]}
          >
            <IconSymbol name="plus" size={16} color={theme.primary} />
            <Text style={styles.addChildLabel}>Add subcategory</Text>
          </Pressable>
        </View>
      ))}
    </ScrollView>
  );
}

export default CategoryListScreen;

const themedStyles = makeThemedStyles((theme) => ({
  pressed: {
    opacity: 0.75,
  },
  screen: {
    flex: 1,
    backgroundColor: theme.background,
  },
  content: {
    padding: 16,
  },
  group: {
    marginBottom: 16,
  },
  addChild: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    marginLeft: 28,
    paddingVertical: 4,
    gap: 4,
  },
  addChildLabel: {
    ...font(theme),
    fontSize: 13,
    color: theme.primary,
  },
}));
