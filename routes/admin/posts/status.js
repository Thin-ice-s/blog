const registerAdminDeletePostRoute = require('./delete');
const registerAdminHidePostRoute = require('./hide');
const registerAdminStickyPostRoute = require('./sticky');
const registerAdminFeaturedPostRoute = require('./featured');
const registerAdminMovePostCategoryRoute = require('./move-category');
const registerAdminPostReviewActionRoutes = require('./review');

function registerAdminPostStatusRoutes(app, pool, helpers = {}) {
  registerAdminDeletePostRoute(app, pool, helpers);
  registerAdminHidePostRoute(app, pool, helpers);
  registerAdminStickyPostRoute(app, pool, helpers);
  registerAdminFeaturedPostRoute(app, pool, helpers);
  registerAdminMovePostCategoryRoute(app, pool, helpers);
  registerAdminPostReviewActionRoutes(app, pool, helpers);
}

module.exports = registerAdminPostStatusRoutes;
