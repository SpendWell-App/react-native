import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';

import Button from '../../../components/ui/Button';
import TextField from '../../../components/ui/TextField';
import { ApiError } from '../../../services';
import { useAuthStore } from '../../../stores/useAuthStore';
import { makeThemedStyles } from '../../../theme/themedStyles';
import { font } from '../../../theme/typography';
import { useTheme } from '../../../theme/useTheme';
import type { AuthStackScreenProps } from '../../../types';

// Mirrors the backend's RegisterRequest rule so the user isn't told about it
// only after a round trip.
const MIN_PASSWORD_LENGTH = 8;

type Props = AuthStackScreenProps<'Register'>;

function RegisterScreen({ navigation }: Props) {
  const theme = useTheme();
  const styles = themedStyles(theme);
  const register = useAuthStore((state) => state.register);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [submitting, setSubmitting] = useState(false);

  async function submitHandler() {
    setError('');
    setFieldErrors({});
    setSubmitting(true);
    try {
      await register({ name: name.trim(), email: email.trim(), password });
    } catch (caught) {
      if (caught instanceof ApiError) {
        setFieldErrors(caught.errors);
        // Field errors are shown inline; only surface a banner without them.
        setError(Object.keys(caught.errors).length > 0 ? '' : caught.message);
      } else {
        setError('Something went wrong. Please try again.');
      }
      setSubmitting(false);
    }
  }

  const canSubmit =
    !!name.trim() && !!email.trim() && password.length >= MIN_PASSWORD_LENGTH;

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>Create your account</Text>
        <Text style={styles.subtitle}>Start tracking where the money goes.</Text>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <TextField
          label="Name"
          value={name}
          onChangeText={setName}
          placeholder="Your name"
          autoCapitalize="words"
          autoComplete="name"
          errorText={fieldErrors.name?.[0]}
        />
        <TextField
          label="Email"
          value={email}
          onChangeText={setEmail}
          placeholder="you@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          errorText={fieldErrors.email?.[0]}
        />
        <TextField
          label="Password"
          value={password}
          onChangeText={setPassword}
          placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`}
          autoCapitalize="none"
          autoComplete="new-password"
          secureTextEntry
          errorText={fieldErrors.password?.[0]}
        />

        <View style={styles.submit}>
          <Button
            title={submitting ? 'Creating account…' : 'Create account'}
            onPress={submitHandler}
            disabled={submitting || !canSubmit}
          />
        </View>

        <Pressable
          onPress={() => navigation.navigate('Login')}
          android_ripple={{ color: theme.ripple }}
          style={({ pressed }) => [styles.link, pressed && styles.pressed]}
        >
          <Text style={styles.linkText}>
            Already registered? <Text style={styles.linkAction}>Sign in</Text>
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export default RegisterScreen;

const themedStyles = makeThemedStyles((theme) => ({
  flex: {
    flex: 1,
    backgroundColor: theme.background,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center' as const,
    padding: 24,
  },
  title: {
    ...font(theme, 'bold'),
    fontSize: 28,
    color: theme.text,
  },
  subtitle: {
    ...font(theme),
    fontSize: 15,
    color: theme.textMuted,
    marginTop: 4,
    marginBottom: 24,
  },
  error: {
    ...font(theme),
    fontSize: 14,
    color: theme.danger,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.danger,
    borderRadius: theme.radii.control,
    padding: 12,
    marginBottom: 16,
  },
  submit: {
    marginTop: 12,
  },
  link: {
    marginTop: 20,
    padding: 8,
    alignItems: 'center' as const,
  },
  pressed: {
    opacity: 0.75,
  },
  linkText: {
    ...font(theme),
    fontSize: 14,
    color: theme.textMuted,
  },
  linkAction: {
    ...font(theme, 'semibold'),
    color: theme.primary,
  },
}));
