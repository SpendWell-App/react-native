import { byVariant } from '../../../variants/byVariant';
import ClassicTransactionsListScreen from './variants/TransactionsListScreen.classic';

// The Ledger arm lands with the redesigned screens; until then both variants
// resolve to the classic one.
export default byVariant({ classic: ClassicTransactionsListScreen });
