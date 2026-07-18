const registerAdminRedeemCodeListRoutes = require('./management-list');
const registerAdminRedeemCodeCreateRoute = require('./management-create');
const registerAdminRedeemCodeToggleRoute = require('./management-toggle');

function registerAdminRedeemCodeManagementRoutes(app, pool, helpers = {}) {
  registerAdminRedeemCodeListRoutes(app, pool, helpers);
  registerAdminRedeemCodeCreateRoute(app, pool, helpers);
  registerAdminRedeemCodeToggleRoute(app, pool, helpers);
}

module.exports = registerAdminRedeemCodeManagementRoutes;
