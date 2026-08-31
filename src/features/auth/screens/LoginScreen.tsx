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

type Props = AuthStackScreenProps<'Login'>;

function LoginScreen({ navigation }: Props) {
  const theme = useTheme();
  const styles = themedStyles(theme);
  const login = useAuthStore((state) => state.login);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function submitHandler() {
    setError('');
    setSubmitting(true);
    try {
      await login({ email: email.trim(), password });
    } catch (caught) {
      // A bad password comes back as a 422 on `email`; showing it as a banner
      // reads better than pinning it to one field.
      setError(
        caught instanceof ApiError
          ? caught.message
          : 'Something went wrong. Please try again.',
      );
      setSubmitting(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>Welcome back</Text>
        <Text style={styles.subtitle}>Sign in to sync your expenses.</Text>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <TextField
          label="Email"
          value={email}
          onChangeText={setEmail}
          placeholder="you@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          invalid={!!error}
        />
        <TextField
          label="Password"
          value={password}
          onChangeText={setPassword}
          placeholder="Your password"
          autoCapitalize="none"
          autoComplete="current-password"
          secureTextEntry
          invalid={!!error}
        />

        <View style={styles.submit}>
          <Button
            title={submitting ? 'Signing in…' : 'Sign in'}
            onPress={submitHandler}
            disabled={submitting || !email.trim() || !password}
          />
        </View>

        <Pressable
          onPress={() => navigation.navigate('Register')}
          android_ripple={{ color: theme.ripple }}
          style={({ pressed }) => [styles.link, pressed && styles.pressed]}
        >
          <Text style={styles.linkText}>
            No account yet? <Text style={styles.linkAction}>Create one</Text>
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export default LoginScreen;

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
