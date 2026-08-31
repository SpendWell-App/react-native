import { Text, View } from 'react-native';

import Button from '../../../components/ui/Button';
import SplitRow from './SplitRow';
import type { SplitDraft } from './SplitRow';
import { makeThemedStyles } from '../../../theme/themedStyles';
import { font } from '../../../theme/typography';
import { useTheme } from '../../../theme/useTheme';
import { formatMinor, parseAmountInput } from '../../../utils/currency';
import { newId } from '../../../utils/id';

type SplitEditorProps = {
  splits: SplitDraft[];
  onChange: (splits: SplitDraft[]) => void;
  totalMinor: number | null;
};

export function splitsTotalMinor(splits: SplitDraft[]): number | null {
  let total = 0;
  for (const split of splits) {
    const amountMinor = parseAmountInput(split.amount);
    if (amountMinor === null) {
      return null;
    }
    total += amountMinor;
  }
  return total;
}

function SplitEditor({ splits, onChange, totalMinor }: SplitEditorProps) {
  const theme = useTheme();
  const styles = themedStyles(theme);
  const assigned = splitsTotalMinor(splits);
  const remainder =
    totalMinor !== null && assigned !== null ? totalMinor - assigned : null;

  function addSplitHandler() {
    onChange([...splits, { id: newId(), categoryId: null, amount: '', note: '' }]);
  }

  return (
    <View>
      {splits.map((split, index) => (
        <SplitRow
          key={split.id}
          split={split}
          index={index}
          onChange={(updated) =>
            onChange(splits.map((item) => (item.id === updated.id ? updated : item)))
          }
          onRemove={() => onChange(splits.filter((item) => item.id !== split.id))}
        />
      ))}
      <Button title="Add split" mode="flat" onPress={addSplitHandler} />
      {remainder === null ? (
        <Text style={styles.remainderInvalid}>
          Every split needs a valid amount.
        </Text>
      ) : remainder !== 0 ? (
        <Text style={styles.remainderInvalid}>
          {remainder > 0 ? 'Unassigned' : 'Over-assigned'}:{' '}
          {formatMinor(Math.abs(remainder))}
        </Text>
      ) : (
        <Text style={styles.remainderOk}>Splits match the total.</Text>
      )}
    </View>
  );
}

export default SplitEditor;

const themedStyles = makeThemedStyles((theme) => ({
  remainderInvalid: {
    ...font(theme),
    fontSize: 13,
    color: theme.danger,
    textAlign: 'center' as const,
    marginVertical: 6,
  },
  remainderOk: {
    ...font(theme),
    fontSize: 13,
    color: theme.income,
    textAlign: 'center' as const,
    marginVertical: 6,
  },
}));
