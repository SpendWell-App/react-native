import { byVariant } from '../../../variants/byVariant';
import ClassicManageTransactionScreen from './variants/ManageTransactionScreen.classic';

// The Ledger arm lands with the redesigned screens; until then both variants
// resolve to the classic one.
export default byVariant({ classic: ClassicManageTransactionScreen });
