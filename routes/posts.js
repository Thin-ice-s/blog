// 帖子主链路聚合入口：详情、发帖、评论和反应分别拆到子文件
const registerPostPageRoutes = require('./posts/page');
const registerPostCreateRoute = require('./posts/create');
const registerPostUpdateRoute = require('./posts/update');
const registerPostCommentRoutes = require('./posts/comments');
const registerPostReactionRoutes = require('./posts/reactions');

function registerPostRoutes(app, pool, helpers = {}) {
  // 主链路保留在聚合层，细节逻辑继续下沉
  registerPostPageRoutes(app, pool, helpers);
  registerPostCreateRoute(app, pool, helpers);
  registerPostUpdateRoute(app, pool, helpers);
  registerPostCommentRoutes(app, pool, helpers);
  registerPostReactionRoutes(app, pool, helpers);
}

module.exports = registerPostRoutes;
