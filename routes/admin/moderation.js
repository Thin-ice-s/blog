const registerAdminForbiddenWordRoutes = require('./moderation/forbidden-words');
const registerAdminPostReviewRoutes = require('./moderation/post-reviews');
const registerAdminAiModelRoutes = require('./moderation/ai-models');

function registerAdminModerationRoutes(app, pool, helpers = {}) {
  registerAdminForbiddenWordRoutes(app, pool, helpers);
  registerAdminPostReviewRoutes(app, pool, helpers);
  registerAdminAiModelRoutes(app, pool, helpers);
}

module.exports = registerAdminModerationRoutes;
