const registerFeedCategoryListRoute = require('./category-list');
const registerFeedCategoryPageRoute = require('./category-page');

function registerFeedCategoryRoutes(app, pool, helpers = {}) {
  registerFeedCategoryListRoute(app, pool, helpers);
  registerFeedCategoryPageRoute(app, pool, helpers);
}

module.exports = registerFeedCategoryRoutes;
