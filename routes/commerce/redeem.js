const registerRedeemPageRoute = require('./redeem-page');
const registerRedeemApiRoute = require('./redeem-api');
const registerRedeemLogsRoute = require('./redeem-logs');

function registerCommerceRedeemRoutes(app, pool, helpers = {}) {
  registerRedeemPageRoute(app, pool, helpers);
  registerRedeemApiRoute(app, pool, helpers);
  registerRedeemLogsRoute(app, pool, helpers);
}

module.exports = registerCommerceRedeemRoutes;
