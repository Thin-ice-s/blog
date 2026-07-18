const registerAdminUserPasswordRoute = require('./credentials-password');
const registerAdminUserSecurityRoute = require('./credentials-security');
const registerAdminUserBundleRoute = require('./credentials-bundle');

function registerAdminUserCredentialRoutes(app, pool, helpers = {}) {
  registerAdminUserPasswordRoute(app, pool, helpers);
  registerAdminUserSecurityRoute(app, pool, helpers);
  registerAdminUserBundleRoute(app, pool, helpers);
}

module.exports = registerAdminUserCredentialRoutes;
