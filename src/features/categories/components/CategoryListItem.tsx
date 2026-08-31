import { Pressable, Text, View } from 'react-native';

import IconSymbol from '../../../components/ui/IconSymbol';
import { makeThemedStyles } from '../../../theme/themedStyles';
import { font } from '../../../theme/typography';
import { useTheme } from '../../../theme/useTheme';
import { formatMinor } from '../../../utils/currency';
import type { Category } from '../../../types';

type CategoryListItemProps = {
  category: Category;
  isChild?: boolean;
  onPress: () => void;
};

function CategoryListItem({ category, isChild = false, onPress }: CategoryListItemProps) {
  const theme = useTheme();
  const styles = themedStyles(theme);

  return (
    <View style={[styles.container, isChild && styles.childContainer]}>
      <Pressable
        onPress={onPress}
        android_ripple={{ color: theme.ripple }}
        style={({ pressed }) => [styles.row, pressed && styles.pressed]}
      >
        <View style={[styles.iconCircle, { backgroundColor: category.colorHex }]}>
          <IconSymbol name={category.iconName} size={18} color="#FFFFFF" />
        </View>
        <Text style={styles.name}>{category.name}</Text>
        {category.monthlyBudgetMinor !== null ? (
          <Text style={styles.budget}>
            {formatMinor(category.monthlyBudgetMinor)}/mo
          </Text>
        ) : null}
      </Pressable>
    </View>
  );
}

export default CategoryListItem;

const themedStyles = makeThemedStyles((theme) => ({
  container: {
    borderRadius: theme.radii.card,
    overflow: 'hidden' as const,
    marginBottom: 6,
  },
  childContainer: {
    marginLeft: 28,
  },
  row: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radii.card,
    padding: 10,
  },
  pressed: {
    opacity: 0.75,
  },
  iconCircle: {
    width: 32,
    height: 32,
    borderRadius: theme.radii.pill,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    marginRight: 10,
  },
  name: {
    ...font(theme),
    flex: 1,
    fontSize: 15,
    color: theme.text,
  },
  budget: {
    ...font(theme),
    fontSize: 13,
    color: theme.textMuted,
  },
}));
