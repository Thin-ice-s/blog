const registerAdminPromoApproveRoute = require('./approve');
const registerAdminPromoRejectRoute = require('./reject');

function registerAdminPromoReviewRoutes(app, pool, helpers = {}) {
  registerAdminPromoApproveRoute(app, pool, helpers);
  registerAdminPromoRejectRoute(app, pool, helpers);
}

module.exports = registerAdminPromoReviewRoutes;
