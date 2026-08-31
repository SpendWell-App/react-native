import { byVariant } from '../variants/byVariant';
import ClassicTabNavigator from './variants/TabNavigator.classic';
import LedgerTabNavigator from './variants/TabNavigator.ledger';

export default byVariant({ classic: ClassicTabNavigator, ledger: LedgerTabNavigator });
