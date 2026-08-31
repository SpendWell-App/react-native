import { byVariant } from '../../../variants/byVariant';
import ClassicDashboardScreen from './variants/DashboardScreen.classic';
import LedgerDashboardScreen from './variants/DashboardScreen.ledger';

export default byVariant({ classic: ClassicDashboardScreen, ledger: LedgerDashboardScreen });
