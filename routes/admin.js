// 后台路由聚合入口：这里只做装配，不承载具体业务逻辑
const registerAdminContentRoutes = require('./admin/content');

function registerAdminRoutes(app, pool, helpers = {}) {
  // 后台所有子路由统一由 content 层注册
  registerAdminContentRoutes(app, pool, helpers);
}

module.exports = registerAdminRoutes;
