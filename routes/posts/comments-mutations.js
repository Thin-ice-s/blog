const registerPostCommentCreateRoutes = require('./comments-create');
const registerPostCommentDeleteRoutes = require('./comments-delete');

function registerPostCommentMutationRoutes(app, pool, helpers = {}) {
  registerPostCommentCreateRoutes(app, pool, helpers);
  registerPostCommentDeleteRoutes(app, pool, helpers);
}

module.exports = registerPostCommentMutationRoutes;
