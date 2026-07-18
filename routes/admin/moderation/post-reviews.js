const registerAdminPostReviewListRoutes = require('./post-reviews-list');
const registerAdminPostReviewActionRoutes = require('./post-reviews-action');

function registerAdminModerationRoutes(app, pool, helpers = {}) {
  registerAdminPostReviewListRoutes(app, pool, helpers);
  registerAdminPostReviewActionRoutes(app, pool, helpers);
}

module.exports = registerAdminModerationRoutes;
