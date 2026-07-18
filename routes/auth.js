// 账号路由聚合入口：把登录、注册、找回密码和用户 API 统一挂载
const registerAuthLoginRoute = require('./auth/login');
const registerAuthRegisterRoute = require('./auth/register');
const registerAuthRecoveryRoutes = require('./auth/recovery');
const registerAuthUserApiRoutes = require('./auth/api');
const registerAuthVerificationCodeRoutes = require('./auth/verification-code');

function registerAuthRoutes(app, pool, helpers = {}) {
  // 子路由按功能拆分，入口只负责组合
  registerAuthLoginRoute(app, pool, helpers);
  registerAuthRegisterRoute(app, pool, helpers);
  registerAuthRecoveryRoutes(app, pool, helpers);
  registerAuthUserApiRoutes(app, pool, helpers);
  registerAuthVerificationCodeRoutes(app, pool, helpers);
}

module.exports = registerAuthRoutes;
