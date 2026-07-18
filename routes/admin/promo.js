const registerAdminPromoRequestRoutes = require('./promo/requests');
const registerAdminPromoReviewRoutes = require('./promo/reviews');

function registerAdminPromoRoutes(app, pool, helpers = {}) {
  registerAdminPromoRequestRoutes(app, pool, helpers);
  registerAdminPromoReviewRoutes(app, pool, helpers);
}

module.exports = registerAdminPromoRoutes;
