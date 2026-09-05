import * as Sentry from '@sentry/react-native';

// Handled errors are shown to the user in an Alert and would otherwise never
// reach Sentry, which only sees crashes and unhandled rejections. Returns the
// message so callers can put it straight into the Alert.
export function reportError(error: unknown, context: string): string {
  Sentry.captureException(error, { tags: { context } });
  return error instanceof Error ? error.message : String(error);
}
