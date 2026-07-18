// 首页/搜索/分类/热榜的聚合入口，负责把 feed 相关子路由统一装配
const registerFeedHomeRoute = require('./feed/home');
const registerFeedSearchRoute = require('./feed/search');
const registerFeedApiRoutes = require('./feed/api');
const registerFeedCategoryRoutes = require('./feed/categories');
const registerFeedHotRoute = require('./feed/hot');

function registerFeedRoutes(app, pool, helpers = {}) {
  // 每个子文件只处理自己的一段路由逻辑
  registerFeedHomeRoute(app, pool, helpers);
  registerFeedSearchRoute(app, pool, helpers);
  registerFeedApiRoutes(app, pool, helpers);
  registerFeedCategoryRoutes(app, pool, helpers);
  registerFeedHotRoute(app, pool, helpers);
}

module.exports = registerFeedRoutes;
