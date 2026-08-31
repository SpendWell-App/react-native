import { byVariant } from '../../../variants/byVariant';
import ClassicBudgetsScreen from './variants/BudgetsScreen.classic';

// The Ledger arm lands with the redesigned screens; until then both variants
// resolve to the classic one.
export default byVariant({ classic: ClassicBudgetsScreen });
