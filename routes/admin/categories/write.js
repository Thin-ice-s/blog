const registerAdminCategoryCreateRoute = require('./create');
const registerAdminCategoryUpdateRoute = require('./update');
const registerAdminCategoryDeleteRoute = require('./delete');

function registerAdminCategoryWriteRoutes(app, pool, helpers = {}) {
  registerAdminCategoryCreateRoute(app, pool, helpers);
  registerAdminCategoryUpdateRoute(app, pool, helpers);
  registerAdminCategoryDeleteRoute(app, pool, helpers);
}

module.exports = registerAdminCategoryWriteRoutes;
