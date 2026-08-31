import { useId } from 'react';
import {
  InputAccessoryView,
  Keyboard,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { KeyboardTypeOptions, TextInputProps } from 'react-native';

import { makeThemedStyles } from '../../theme/themedStyles';
import { font } from '../../theme/typography';
import { useTheme } from '../../theme/useTheme';

// iOS pad keyboards have no return key, so a field using one can only be
// dismissed through an accessory bar of our own.
const PAD_KEYBOARDS: KeyboardTypeOptions[] = [
  'decimal-pad',
  'number-pad',
  'numeric',
  'phone-pad',
];

type TextFieldProps = {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: TextInputProps['autoCapitalize'];
  autoComplete?: TextInputProps['autoComplete'];
  secureTextEntry?: boolean;
  invalid?: boolean;
  errorText?: string;
};

function TextField({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType,
  autoCapitalize,
  autoComplete,
  secureTextEntry = false,
  invalid = false,
  errorText,
}: TextFieldProps) {
  const theme = useTheme();
  const styles = themedStyles(theme);
  const accessoryId = useId();
  const needsAccessory =
    Platform.OS === 'ios' && !!keyboardType && PAD_KEYBOARDS.includes(keyboardType);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, (invalid || !!errorText) && styles.inputInvalid]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={theme.textMuted}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        autoComplete={autoComplete}
        secureTextEntry={secureTextEntry}
        inputAccessoryViewID={needsAccessory ? accessoryId : undefined}
      />
      {errorText ? <Text style={styles.error}>{errorText}</Text> : null}
      {needsAccessory ? (
        <InputAccessoryView nativeID={accessoryId}>
          <View style={styles.accessory}>
            <Pressable
              onPress={() => Keyboard.dismiss()}
              style={({ pressed }) => [styles.accessoryButton, pressed && styles.pressed]}
            >
              <Text style={styles.accessoryLabel}>Done</Text>
            </Pressable>
          </View>
        </InputAccessoryView>
      ) : null}
    </View>
  );
}

export default TextField;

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
  input: {
    ...font(theme),
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radii.control,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: theme.text,
  },
  inputInvalid: {
    borderColor: theme.danger,
  },
  error: {
    ...font(theme),
    fontSize: 12,
    color: theme.danger,
    marginTop: 4,
  },
  accessory: {
    flexDirection: 'row' as const,
    justifyContent: 'flex-end' as const,
    backgroundColor: theme.surface,
    borderTopWidth: 1,
    borderTopColor: theme.border,
  },
  accessoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  accessoryLabel: {
    ...font(theme, 'semibold'),
    fontSize: 16,
    color: theme.primary,
  },
  pressed: {
    opacity: 0.75,
  },
}));
