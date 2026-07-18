// 个人中心路由聚合入口：页面和上传接口分别拆到子文件
const registerProfilePageRoutes = require('./profile/pages');
const registerProfileUploadRoutes = require('./profile/uploads');

function registerProfileRoutes(app, pool, helpers = {}) {
  // 保持入口轻量，只负责路由组合
  registerProfilePageRoutes(app, pool, helpers);
  registerProfileUploadRoutes(app, pool, helpers);
}

module.exports = registerProfileRoutes;
