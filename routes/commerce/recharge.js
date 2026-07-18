const registerRechargeSubmitRoute = require('./recharge-submit');
const registerRechargeOrderRoute = require('./recharge-order');

function registerCommerceRechargeRoutes(app, pool, helpers = {}) {
  registerRechargeSubmitRoute(app, pool, helpers);
  registerRechargeOrderRoute(app, pool, helpers);
}

module.exports = registerCommerceRechargeRoutes;
