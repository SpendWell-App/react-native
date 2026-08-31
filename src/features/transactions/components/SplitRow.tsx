import { Pressable, Text, View } from 'react-native';

import AmountInput from './AmountInput';
import IconSymbol from '../../../components/ui/IconSymbol';
import TextField from '../../../components/ui/TextField';
import CategoryPicker from '../../categories/components/CategoryPicker';
import { makeThemedStyles } from '../../../theme/themedStyles';
import { font } from '../../../theme/typography';
import { useTheme } from '../../../theme/useTheme';

export type SplitDraft = {
  id: string;
  categoryId: string | null;
  amount: string;
  note: string;
};

type SplitRowProps = {
  split: SplitDraft;
  index: number;
  onChange: (split: SplitDraft) => void;
  onRemove: () => void;
};

function SplitRow({ split, index, onChange, onRemove }: SplitRowProps) {
  const theme = useTheme();
  const styles = themedStyles(theme);

  return (
    <View style={styles.row}>
      <View style={styles.header}>
        <Text style={styles.title}>Split {index + 1}</Text>
        <Pressable onPress={onRemove} style={({ pressed }) => pressed && styles.pressed}>
          <IconSymbol name="close" size={18} color={theme.danger} />
        </Pressable>
      </View>
      <CategoryPicker
        value={split.categoryId}
        onChange={(categoryId) => onChange({ ...split, categoryId })}
      />
      <View style={styles.inputs}>
        <AmountInput
          label="Amount"
          value={split.amount}
          onChangeText={(amount) => onChange({ ...split, amount })}
        />
        <TextField
          label="Note (optional)"
          value={split.note}
          onChangeText={(note) => onChange({ ...split, note })}
        />
      </View>
    </View>
  );
}

export default SplitRow;

const themedStyles = makeThemedStyles((theme) => ({
  row: {
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radii.card,
    padding: 10,
    marginBottom: 8,
  },
  header: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'center' as const,
    marginBottom: 6,
  },
  title: {
    ...font(theme, 'semibold'),
    fontSize: 13,
    color: theme.textMuted,
  },
  inputs: {
    marginTop: 8,
  },
  pressed: {
    opacity: 0.75,
  },
}));
