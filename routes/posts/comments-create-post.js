const { createPostLoginGuard, createPostContext } = require('./shared');
const { handlePostCommentCreateRequest } = require('./comments-create-post-handler');

function registerPostCommentCreateRoute(app, pool, helpers = {}) {
  const isLogin = createPostLoginGuard(helpers);
  const {
    clearSearchCache,
    getApiPostAccessContext
  } = createPostContext(helpers);

  app.post('/api/posts/:id/comments', isLogin, async (req, res) => {
    return handlePostCommentCreateRequest({
      pool,
      req,
      res,
      clearSearchCache,
      getApiPostAccessContext
    });
  });
}

module.exports = registerPostCommentCreateRoute;
