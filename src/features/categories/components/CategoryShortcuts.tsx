import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import CategoryPicker from './CategoryPicker';
import IconSymbol from '../../../components/ui/IconSymbol';
import { useCategoriesStore } from '../../../stores/useCategoriesStore';
import { makeThemedStyles } from '../../../theme/themedStyles';
import { font } from '../../../theme/typography';
import { useTheme } from '../../../theme/useTheme';

type CategoryShortcutsProps = {
  value: string | null;
  onChange: (id: string) => void;
};

function CategoryShortcuts({ value, onChange }: CategoryShortcutsProps) {
  const theme = useTheme();
  const styles = themedStyles(theme);
  const categories = useCategoriesStore((state) => state.categories);
  const [expanded, setExpanded] = useState(false);
  const selected = categories.find((item) => item.id === value);
  const shortcuts = categories.filter((item) => !item.parentId).slice(0, 3);
  if (selected && !shortcuts.includes(selected)) {
    if (shortcuts.length === 3) shortcuts.pop();
    shortcuts.push(selected);
  }
  function selectHandler(id: string) {
    onChange(id);
    setExpanded(false);
  }
  if (!categories.length) return null;
  return (
    <View style={styles.container}>
      <View style={styles.row}>
        {shortcuts.map((item) => (
          <Pressable
            key={item.id}
            accessibilityRole="button"
            accessibilityState={{ selected: item.id === value }}
            onPress={() => selectHandler(item.id)}
            style={styles.shortcut}
          >
            <View
              style={[
                styles.icon,
                { backgroundColor: item.colorHex + '29' },
                item.id === value && styles.selected,
              ]}
            >
              <IconSymbol name={item.iconName} size={22} />
            </View>
            <Text
              style={[styles.name, item.id === value && styles.active]}
              numberOfLines={2}
            >
              {item.name}
            </Text>
          </Pressable>
        ))}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="All categories"
          accessibilityState={{ expanded }}
          onPress={() => setExpanded(!expanded)}
          style={styles.shortcut}
        >
          <View style={styles.icon}>
            <IconSymbol name={expanded ? 'chevron-up' : 'dots-horizontal'} />
          </View>
          <Text style={styles.name}>{expanded ? 'Close' : 'All'}</Text>
        </Pressable>
      </View>
      {expanded && (
        <CategoryPicker useThemeColor value={value} onChange={selectHandler} />
      )}
    </View>
  );
}

export default CategoryShortcuts;

const themedStyles = makeThemedStyles((theme) => ({
  container: { gap: 12, marginBottom: 12 },
  row: { flexDirection: 'row' as const, gap: 6 },
  shortcut: { alignItems: 'center' as const, flex: 1, gap: 5 },
  icon: {
    width: 46,
    height: 46,
    borderRadius: 16,
    borderColor: 'transparent',
    borderWidth: 2,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    backgroundColor: theme.border,
  },
  selected: { borderColor: theme.primary },
  name: {
    ...font(theme, 'medium'),
    fontSize: 13,
    textAlign: 'center' as const,
    color: theme.text,
  },
  active: { ...font(theme, 'bold'), color: theme.primary },
}));
