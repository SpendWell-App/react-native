import { Pressable, Text, View } from 'react-native';

import { makeThemedStyles } from '../../../theme/themedStyles';
import { font } from '../../../theme/typography';
import { useTheme } from '../../../theme/useTheme';
import { useCategoriesStore } from '../../../stores/useCategoriesStore';

type CategoryPickerProps = {
  value: string | null;
  useThemeColor?: boolean;
  onChange: (categoryId: string) => void;
};

function CategoryPicker({
  value,
  onChange,
  useThemeColor = false,
}: CategoryPickerProps) {
  const theme = useTheme();
  const styles = themedStyles(theme);
  const categories = useCategoriesStore((state) => state.categories);
  const parents = categories.filter((category) => !category.parentId);

  return (
    <View style={styles.row}>
      {parents.map((parent) => {
        const children = categories.filter(
          (category) => category.parentId === parent.id,
        );
        return [parent, ...children].map((category) => (
          <Pressable
            key={category.id}
            accessibilityRole="button"
            accessibilityState={{ selected: category.id === value }}
            onPress={() => onChange(category.id)}
            style={[
              styles.chip,
              category.id === value && {
                backgroundColor: useThemeColor ? theme.primary : category.colorHex,
              },
            ]}
          >
            <Text
              style={[
                styles.label,
                category.id === value && styles.labelActive,
                category.id === value && useThemeColor && { color: theme.onPrimary },
              ]}
            >
              {category.parentId
                ? `${parent.name} › ${category.name}`
                : category.name}
            </Text>
          </Pressable>
        ));
      })}
    </View>
  );
}

export default CategoryPicker;

const themedStyles = makeThemedStyles((theme) => ({
  row: {
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    gap: 6,
  },
  chip: {
    minHeight: 44,
    justifyContent: 'center' as const,
    maxWidth: '100%',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: theme.radii.pill,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
  },
  label: {
    ...font(theme),
    fontSize: 13,
    color: theme.text,
  },
  labelActive: {
    color: '#FFFFFF',
  },
}));
