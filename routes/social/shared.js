// 社交公共上下文：把消息、通知、好友和登录守卫的基础 helper 统一导出
const { createSocialLoginGuard } = require('./shared-login');
const { createSocialContext } = require('./shared-context');
const { loadMessageThreads } = require('./shared-messages');
const { loadMutualFriends } = require('./shared-friends');
const { loadNotifications } = require('./shared-notifications');

module.exports = {
  createLoginGuard: createSocialLoginGuard,
  createSocialContext,
  loadMessageThreads,
  loadMutualFriends,
  loadNotifications
};
