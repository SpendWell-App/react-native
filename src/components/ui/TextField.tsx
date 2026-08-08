import { Text, TextInput, View } from 'react-native';
import type { KeyboardTypeOptions, TextInputProps } from 'react-native';

import { makeThemedStyles } from '../../theme/themedStyles';
import { useTheme } from '../../theme/useTheme';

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
      />
      {errorText ? <Text style={styles.error}>{errorText}</Text> : null}
    </View>
  );
}

export default TextField;

const themedStyles = makeThemedStyles((theme) => ({
  container: {
    marginBottom: 12,
  },
  label: {
    fontSize: 13,
    color: theme.textMuted,
    marginBottom: 4,
  },
  input: {
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: theme.text,
  },
  inputInvalid: {
    borderColor: theme.danger,
  },
  error: {
    fontSize: 12,
    color: theme.danger,
    marginTop: 4,
  },
}));
