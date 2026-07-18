const registerCategoryAccessListRoute = require('./access-list');
const registerCategoryAccessGrantRoute = require('./access-grant');
const registerCategoryAccessRevokeRoute = require('./access-revoke');

function registerAdminCategoryAccessRoutes(app, pool, helpers = {}) {
  registerCategoryAccessListRoute(app, pool, helpers);
  registerCategoryAccessGrantRoute(app, pool, helpers);
  registerCategoryAccessRevokeRoute(app, pool, helpers);
}

module.exports = registerAdminCategoryAccessRoutes;
