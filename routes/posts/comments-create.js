const registerPostCommentCreateRoute = require('./comments-create-post');
const registerPostCommentReplyRoute = require('./comments-create-reply');

function registerPostCommentCreateRoutes(app, pool, helpers = {}) {
  registerPostCommentCreateRoute(app, pool, helpers);
  registerPostCommentReplyRoute(app, pool, helpers);
}

module.exports = registerPostCommentCreateRoutes;
