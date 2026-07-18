const registerAdminPostStatusRoutes = require('./posts/status');
const registerAdminPostPurchaseRoutes = require('./posts/purchases');
const registerAdminPostListRoutes = require('./posts/list');

function registerAdminPostRoutes(app, pool, helpers = {}) {
  registerAdminPostListRoutes(app, pool, helpers);
  registerAdminPostStatusRoutes(app, pool, helpers);
  registerAdminPostPurchaseRoutes(app, pool, helpers);
}

module.exports = registerAdminPostRoutes;
