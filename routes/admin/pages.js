const registerAdminUsersPageRoute = require('./pages-users');
const registerAdminPostsPageRoute = require('./pages-posts');
const registerAdminSettingsPageRoute = require('./pages-settings');
const registerAdminAdsPageRoute = require('./pages-ads');
const registerAdminPromoPageRoute = require('./pages-promo');
const registerAdminCategoriesPageRoute = require('./pages-categories');
const registerAdminRedeemCodesPageRoute = require('./pages-redeem-codes');
const registerAdminPaymentsPageRoute = require('./pages-payments');

function registerAdminPageRoutes(app, pool, helpers = {}) {
  registerAdminUsersPageRoute(app, pool, helpers);
  registerAdminPostsPageRoute(app, pool, helpers);
  registerAdminSettingsPageRoute(app, pool, helpers);
  registerAdminAdsPageRoute(app, pool, helpers);
  registerAdminPromoPageRoute(app, pool, helpers);
  registerAdminCategoriesPageRoute(app, pool, helpers);
  registerAdminRedeemCodesPageRoute(app, pool, helpers);
  registerAdminPaymentsPageRoute(app, pool, helpers);
}

module.exports = registerAdminPageRoutes;
