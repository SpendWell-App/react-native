import { byVariant } from '../../../variants/byVariant';
import ClassicManageTransactionScreen from './variants/ManageTransactionScreen.classic';
import LedgerManageTransactionScreen from './variants/ManageTransactionScreen.ledger';

export default byVariant({
  classic: ClassicManageTransactionScreen,
  ledger: LedgerManageTransactionScreen,
});
