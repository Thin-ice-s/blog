const { createPostLoginGuard, createPostContext } = require('./shared');
const { handleReplyCommentCreateRequest } = require('./comments-create-reply-handler');

function registerPostCommentReplyRoute(app, pool, helpers = {}) {
  const isLogin = createPostLoginGuard(helpers);
  const {
    clearSearchCache,
    getApiPostAccessContext
  } = createPostContext(helpers);

  app.post('/api/comments/:id/reply', isLogin, async (req, res) => {
    return handleReplyCommentCreateRequest({
      pool,
      req,
      res,
      clearSearchCache,
      getApiPostAccessContext
    });
  });
}

module.exports = registerPostCommentReplyRoute;
