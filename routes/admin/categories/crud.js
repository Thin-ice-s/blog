const registerAdminCategoryListRoutes = require('./list');
const registerAdminCategoryIconUploadRoute = require('./upload-icon');
const registerAdminCategoryWriteRoutes = require('./write');

function registerAdminCategoryCrudRoutes(app, pool, helpers = {}) {
  registerAdminCategoryListRoutes(app, pool, helpers);
  registerAdminCategoryIconUploadRoute(app, pool, helpers);
  registerAdminCategoryWriteRoutes(app, pool, helpers);
}

module.exports = registerAdminCategoryCrudRoutes;
