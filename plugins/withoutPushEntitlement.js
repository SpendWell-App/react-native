const { withEntitlementsPlist } = require('expo/config-plugins');

// expo-notifications adds `aps-environment` during prebuild, but free (personal)
// Apple teams can't sign the Push Notifications capability. This app only
// schedules local notifications, so the entitlement is dead weight — drop it so
// the project stays signable without a paid developer account.
function withoutPushEntitlement(config) {
  return withEntitlementsPlist(config, (entitlementsConfig) => {
    delete entitlementsConfig.modResults['aps-environment'];
    return entitlementsConfig;
  });
}

module.exports = withoutPushEntitlement;
