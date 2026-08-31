import { useState } from 'react';
import { Alert, Text, View } from 'react-native';

import Button from '../../../components/ui/Button';
import TextField from '../../../components/ui/TextField';
import { makeThemedStyles } from '../../../theme/themedStyles';
import { font } from '../../../theme/typography';
import { useTheme } from '../../../theme/useTheme';
import { useSummaryStore } from '../../../stores/useSummaryStore';

// The overall budget the server compares month-to-date spending against. It is
// a decimal string rather than minor units, matching the column's decimal:2
// cast — the only value in the app that isn't in minor units.
function MonthlyBudgetField() {
  const theme = useTheme();
  const styles = themedStyles(theme);
  const monthlyBudget = useSummaryStore((state) => state.monthlyBudget);
  const setMonthlyBudget = useSummaryStore((state) => state.setMonthlyBudget);
  const [value, setValue] = useState(monthlyBudget ?? '');
  const [saving, setSaving] = useState(false);

  const trimmed = value.trim();
  const invalid = trimmed !== '' && !/^\d+(\.\d{1,2})?$/.test(trimmed);
  const dirty = trimmed !== (monthlyBudget ?? '');

  async function saveHandler() {
    setSaving(true);
    try {
      await setMonthlyBudget(trimmed === '' ? null : trimmed);
    } catch (error) {
      Alert.alert('Could not save budget', (error as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <View>
      <TextField
        label="Monthly budget"
        value={value}
        onChangeText={setValue}
        placeholder="Leave empty for no budget"
        keyboardType="decimal-pad"
        invalid={invalid}
        errorText={invalid ? 'Enter an amount like 1500 or 1500.00.' : undefined}
      />
      <Text style={styles.hint}>
        Compared against what you spend each month, shown on the dashboard.
      </Text>
      {dirty && !invalid ? (
        <Button title={saving ? 'Saving…' : 'Save budget'} onPress={saveHandler} />
      ) : null}
    </View>
  );
}

export default MonthlyBudgetField;

const themedStyles = makeThemedStyles((theme) => ({
  hint: {
    ...font(theme),
    fontSize: 12,
    color: theme.textMuted,
    marginTop: -4,
    marginBottom: 12,
  },
}));
