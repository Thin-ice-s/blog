// 后台内容聚合层：把仪表盘、页面、设置、广告、分类、兑换码、审核、帖子和用户子路由统一装配
const registerAdminDashboardRoutes = require('./dashboard');
const registerAdminPageRoutes = require('./pages');
const registerAdminSettingsRoutes = require('./settings');
const registerAdminAdRoutes = require('./ads');
const registerAdminCategoryRoutes = require('./categories');
const registerAdminRedeemCodeRoutes = require('./redeem-codes');
const registerAdminModerationRoutes = require('./moderation');
const registerAdminPromoRoutes = require('./promo');
const registerAdminPostRoutes = require('./posts');
const registerAdminUserRoutes = require('./users');
const registerAdminPaymentRoutes = require('./payments');
const registerAdminAnnouncementApiRoutes = require('./announcements');
const registerAdminHelpApiRoutes = require('./help');
const registerAdminPermissionApiRoutes = require('./permissions');
const registerAdminRewardApiRoutes = require('./rewards');
const registerAdminReactPage = require('./admin-react');
const registerAdminInviteCodeRoutes = require('./invite-codes');
const registerAdminOriginalCoinsRoutes = require('./original-coins');

function registerAdminContentRoutes(app, pool, helpers) {
  registerAdminDashboardRoutes(app, pool, helpers);
  registerAdminPageRoutes(app, pool, helpers);
  registerAdminSettingsRoutes(app, pool, helpers);
  registerAdminAdRoutes(app, pool, helpers);
  registerAdminCategoryRoutes(app, pool, helpers);
  registerAdminRedeemCodeRoutes(app, pool, helpers);
  registerAdminModerationRoutes(app, pool, helpers);
  registerAdminPromoRoutes(app, pool, helpers);
  registerAdminPostRoutes(app, pool, helpers);
  registerAdminUserRoutes(app, pool, helpers);
  registerAdminPaymentRoutes(app, pool, helpers);
  registerAdminAnnouncementApiRoutes(app, pool, helpers);
  registerAdminHelpApiRoutes(app, pool, helpers);
  registerAdminPermissionApiRoutes(app, pool, helpers);
  registerAdminRewardApiRoutes(app, pool, helpers);
  registerAdminReactPage(app, pool, helpers);
  registerAdminInviteCodeRoutes(app, pool, helpers);
  registerAdminOriginalCoinsRoutes(app, pool, helpers);
}

module.exports = registerAdminContentRoutes;