const registerRechargePageRoutes = require('./recharge-page');
const registerRechargeResultRoute = require('./recharge-result');

function registerCommercePageRoutes(app, pool, helpers = {}) {
  registerRechargePageRoutes(app, pool, helpers);
  registerRechargeResultRoute(app, pool, helpers);
}

module.exports = registerCommercePageRoutes;
