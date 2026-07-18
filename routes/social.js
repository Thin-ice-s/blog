// 社交模块聚合入口：消息、通知、收藏、关注分别拆分到子文件
const registerSocialPageRoutes = require('./social/pages');
const registerSocialFavoriteRoutes = require('./social/favorites');
const registerSocialNotificationRoutes = require('./social/notifications');
const registerSocialMessageRoutes = require('./social/messages');
const registerSocialFollowRoutes = require('./social/follow');

function registerSocialRoutes(app, pool, helpers = {}) {
  // 入口只负责把社交功能拼起来
  registerSocialPageRoutes(app, pool, helpers);
  registerSocialFavoriteRoutes(app, pool, helpers);
  registerSocialNotificationRoutes(app, pool, helpers);
  registerSocialMessageRoutes(app, pool, helpers);
  registerSocialFollowRoutes(app, pool, helpers);
}

module.exports = registerSocialRoutes;
