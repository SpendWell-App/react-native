import { useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';

import Button from '../../../components/ui/Button';
import FormRow from '../../../components/ui/FormRow';
import TextField from '../../../components/ui/TextField';
import ColorPicker from '../components/ColorPicker';
import IconPicker from '../components/IconPicker';
import { PALETTE } from '../../../constants/colors';
import { CURRENCY } from '../../../constants/currencies';
import { useCategoriesStore } from '../../../stores/useCategoriesStore';
import { makeThemedStyles } from '../../../theme/themedStyles';
import { font } from '../../../theme/typography';
import { useTheme } from '../../../theme/useTheme';
import { parseAmountInput } from '../../../utils/currency';
import type { RootStackScreenProps } from '../../../types';

const CATEGORY_ICONS = [
  'silverware-fork-knife',
  'cart',
  'food',
  'home',
  'bus',
  'car',
  'refresh',
  'heart-pulse',
  'cash-plus',
  'gamepad-variant',
  'school',
  'gift',
  'airplane',
  'dots-horizontal',
];

type Props = RootStackScreenProps<'ManageCategory'>;

function ManageCategoryScreen({ navigation, route }: Props) {
  const theme = useTheme();
  const styles = themedStyles(theme);
  const categoryId = route.params?.categoryId;
  const categories = useCategoriesStore((state) => state.categories);
  const { addCategory, updateCategory, removeCategory } = useCategoriesStore();
  const editedCategory = categories.find((category) => category.id === categoryId);

  const [name, setName] = useState(editedCategory?.name ?? '');
  const [parentId, setParentId] = useState<string | null>(
    editedCategory?.parentId ?? route.params?.parentId ?? null,
  );
  const [iconName, setIconName] = useState(
    editedCategory?.iconName ?? CATEGORY_ICONS[0],
  );
  const [colorHex, setColorHex] = useState(editedCategory?.colorHex ?? PALETTE[1]);
  const [budget, setBudget] = useState(
    editedCategory?.monthlyBudgetMinor !== null &&
      editedCategory?.monthlyBudgetMinor !== undefined
      ? (editedCategory.monthlyBudgetMinor / 100).toFixed(2)
      : '',
  );

  const parentOptions = categories.filter(
    (category) => !category.parentId && category.id !== categoryId,
  );
  const hasChildren = categories.some(
    (category) => category.parentId === categoryId,
  );

  async function saveHandler() {
    const monthlyBudgetMinor = budget.trim() ? parseAmountInput(budget) : null;
    if (!name.trim() || (budget.trim() && monthlyBudgetMinor === null)) {
      Alert.alert('Invalid input', 'Enter a name and a valid budget amount.');
      return;
    }
    const data = {
      name: name.trim(),
      parentId,
      iconName,
      colorHex,
      monthlyBudgetMinor,
      budgetCurrencyCode: monthlyBudgetMinor !== null ? CURRENCY : null,
      isDefault: editedCategory?.isDefault ?? false,
    };
    try {
      if (categoryId) {
        await updateCategory(categoryId, data);
      } else {
        await addCategory(data);
      }
      navigation.goBack();
    } catch (error) {
      Alert.alert('Could not save', (error as Error).message);
    }
  }

  function deleteHandler() {
    if (!categoryId) {
      return;
    }
    Alert.alert('Delete category?', 'Transactions keep their data.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await removeCategory(categoryId);
            navigation.goBack();
          } catch (error) {
            Alert.alert('Could not delete', (error as Error).message);
          }
        },
      },
    ]);
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <TextField label="Name" value={name} onChangeText={setName} />
      {!hasChildren ? (
        <FormRow label="Parent category">
          <View style={styles.parentChips}>
            <Pressable
              onPress={() => setParentId(null)}
              style={[styles.parentChip, parentId === null && styles.parentChipActive]}
            >
              <Text
                style={[
                  styles.parentChipLabel,
                  parentId === null && styles.parentChipLabelActive,
                ]}
              >
                None
              </Text>
            </Pressable>
            {parentOptions.map((parent) => (
              <Pressable
                key={parent.id}
                onPress={() => setParentId(parent.id)}
                style={[
                  styles.parentChip,
                  parentId === parent.id && styles.parentChipActive,
                ]}
              >
                <Text
                  style={[
                    styles.parentChipLabel,
                    parentId === parent.id && styles.parentChipLabelActive,
                  ]}
                >
                  {parent.name}
                </Text>
              </Pressable>
            ))}
          </View>
        </FormRow>
      ) : null}
      <FormRow label="Icon">
        <IconPicker icons={CATEGORY_ICONS} value={iconName} onChange={setIconName} />
      </FormRow>
      <FormRow label="Color">
        <ColorPicker value={colorHex} onChange={setColorHex} />
      </FormRow>
      {parentId === null ? (
        <TextField
          label="Monthly budget in £ (optional)"
          value={budget}
          onChangeText={setBudget}
          keyboardType="decimal-pad"
          placeholder="No budget"
        />
      ) : null}
      <Button
        title={categoryId ? 'Save changes' : 'Add category'}
        onPress={saveHandler}
      />
      {categoryId ? (
        <Button title="Delete category" mode="flat" onPress={deleteHandler} />
      ) : null}
    </ScrollView>
  );
}

export default ManageCategoryScreen;

const themedStyles = makeThemedStyles((theme) => ({
  screen: {
    flex: 1,
    backgroundColor: theme.background,
  },
  content: {
    padding: 16,
    gap: 8,
  },
  parentChips: {
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
  },
  parentChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: theme.radii.pill,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
    marginRight: 6,
    marginBottom: 6,
  },
  parentChipActive: {
    backgroundColor: theme.primary,
    borderColor: theme.primary,
  },
  parentChipLabel: {
    ...font(theme),
    fontSize: 13,
    color: theme.text,
  },
  parentChipLabelActive: {
    color: theme.onPrimary,
  },
}));
