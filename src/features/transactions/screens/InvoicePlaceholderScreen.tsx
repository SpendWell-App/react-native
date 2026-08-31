import { Text } from 'react-native';

import AttachmentSection from '../components/AttachmentSection';
import Card from '../../../components/ui/Card';
import EmptyState from '../../../components/ui/EmptyState';
import ScreenContainer from '../../../components/ui/ScreenContainer';
import { makeThemedStyles } from '../../../theme/themedStyles';
import { font } from '../../../theme/typography';
import { useTheme } from '../../../theme/useTheme';
import { useTransactionsStore } from '../../../stores/useTransactionsStore';
import type { RootStackScreenProps } from '../../../types';

type Props = RootStackScreenProps<'InvoicePlaceholder'>;

function InvoicePlaceholderScreen({ route }: Props) {
  const theme = useTheme();
  const styles = themedStyles(theme);
  const { transactionId } = route.params;
  const transaction = useTransactionsStore((state) =>
    state.transactions.find((item) => item.id === transactionId),
  );

  if (!transaction) {
    return (
      <ScreenContainer>
        <EmptyState title="Transaction not found" />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <Text style={styles.title}>{transaction.title}</Text>
      <Card>
        <AttachmentSection transaction={transaction} />
      </Card>
    </ScreenContainer>
  );
}

export default InvoicePlaceholderScreen;

const themedStyles = makeThemedStyles((theme) => ({
  title: {
    ...font(theme, 'semibold'),
    fontSize: 16,
    color: theme.text,
    marginBottom: 8,
  },
}));
