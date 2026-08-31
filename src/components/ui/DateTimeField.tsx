import { useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import type { DateTimePickerEvent } from '@react-native-community/datetimepicker';

import IconSymbol from './IconSymbol';
import { makeThemedStyles } from '../../theme/themedStyles';
import { font } from '../../theme/typography';
import { useTheme } from '../../theme/useTheme';
import { formatDate, formatDateTime } from '../../utils/date';

type DateTimeFieldProps = {
  label: string;
  value: string;
  onChange: (iso: string) => void;
  mode?: 'datetime' | 'date';
};

function DateTimeField({ label, value, onChange, mode = 'datetime' }: DateTimeFieldProps) {
  const theme = useTheme();
  const styles = themedStyles(theme);
  // Android shows date and time as two sequential dialogs; iOS shows one
  // inline datetime spinner toggled by the field.
  const [picker, setPicker] = useState<'date' | 'time' | null>(null);
  const date = new Date(value);

  function changeHandler(event: DateTimePickerEvent, selected?: Date) {
    if (Platform.OS !== 'android') {
      if (selected) {
        onChange(selected.toISOString());
      }
      return;
    }
    const current = picker;
    setPicker(null);
    if (event.type !== 'set' || !selected) {
      return;
    }
    onChange(selected.toISOString());
    if (current === 'date' && mode === 'datetime') {
      setPicker('time');
    }
  }

  function openHandler() {
    if (Platform.OS === 'android') {
      setPicker('date');
    } else {
      setPicker(picker ? null : 'date');
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <Pressable
        onPress={openHandler}
        style={({ pressed }) => [styles.field, pressed && styles.pressed]}
      >
        <Text style={styles.value}>
          {mode === 'date' ? formatDate(value) : formatDateTime(value)}
        </Text>
        <IconSymbol name="calendar-clock" size={20} color={theme.textMuted} />
      </Pressable>
      {picker ? (
        <DateTimePicker
          value={date}
          mode={Platform.OS === 'android' ? picker : mode}
          display={Platform.OS === 'android' ? 'default' : 'spinner'}
          onChange={changeHandler}
        />
      ) : null}
    </View>
  );
}

export default DateTimeField;

const themedStyles = makeThemedStyles((theme) => ({
  container: {
    marginBottom: 12,
  },
  label: {
    ...font(theme),
    fontSize: 13,
    color: theme.textMuted,
    marginBottom: 4,
  },
  field: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radii.control,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  pressed: {
    opacity: 0.75,
  },
  value: {
    ...font(theme),
    fontSize: 16,
    color: theme.text,
  },
}));
