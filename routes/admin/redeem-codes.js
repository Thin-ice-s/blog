const registerAdminRedeemCodeManagementRoutes = require('./redeem-codes/management');
const registerAdminRedeemCodeGiftRoutes = require('./redeem-codes/gifts');

function registerAdminRedeemCodeRoutes(app, pool, helpers = {}) {
  registerAdminRedeemCodeManagementRoutes(app, pool, helpers);
  registerAdminRedeemCodeGiftRoutes(app, pool, helpers);
}

module.exports = registerAdminRedeemCodeRoutes;
