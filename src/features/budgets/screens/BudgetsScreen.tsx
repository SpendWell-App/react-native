import { byVariant } from '../../../variants/byVariant';
import ClassicBudgetsScreen from './variants/BudgetsScreen.classic';
import LedgerBudgetsScreen from './variants/BudgetsScreen.ledger';

export default byVariant({ classic: ClassicBudgetsScreen, ledger: LedgerBudgetsScreen });
