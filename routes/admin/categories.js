const registerAdminCategoryCrudRoutes = require('./categories/crud');
const registerAdminCategoryAccessRoutes = require('./categories/access');

function registerAdminCategoryRoutes(app, pool, helpers = {}) {
  registerAdminCategoryCrudRoutes(app, pool, helpers);
  registerAdminCategoryAccessRoutes(app, pool, helpers);
}

module.exports = registerAdminCategoryRoutes;
