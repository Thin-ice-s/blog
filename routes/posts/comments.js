const registerPostCommentListRoutes = require('./comments-list');
const registerPostCommentMutationRoutes = require('./comments-mutations');

function registerPostCommentRoutes(app, pool, helpers = {}) {
  registerPostCommentListRoutes(app, pool, helpers);
  registerPostCommentMutationRoutes(app, pool, helpers);
}

module.exports = registerPostCommentRoutes;
