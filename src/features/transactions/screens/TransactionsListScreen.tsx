import { byVariant } from '../../../variants/byVariant';
import ClassicTransactionsListScreen from './variants/TransactionsListScreen.classic';
import LedgerTransactionsListScreen from './variants/TransactionsListScreen.ledger';

export default byVariant({
  classic: ClassicTransactionsListScreen,
  ledger: LedgerTransactionsListScreen,
});
