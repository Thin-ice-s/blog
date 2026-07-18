const registerAdminUserCredentialRoutes = require('./users/credentials');
const registerAdminUserPointRoutes = require('./users/points');
const registerAdminUserStatusRoutes = require('./users/status');
const registerAdminUserDetailRoutes = require('./users/detail');
const registerAdminUserNotifyRoute = require('./users/notify');
const registerAdminUserListRoutes = require('./users/list');
const registerAdminUserDeleteRoutes = require('./users/delete');

function registerAdminUserRoutes(app, pool, helpers = {}) {
  registerAdminUserListRoutes(app, pool, helpers);
  registerAdminUserCredentialRoutes(app, pool, helpers);
  registerAdminUserPointRoutes(app, pool, helpers);
  registerAdminUserStatusRoutes(app, pool, helpers);
  registerAdminUserDetailRoutes(app, pool, helpers);
  registerAdminUserNotifyRoute(app, pool, helpers);
  registerAdminUserDeleteRoutes(app, pool, helpers);
}

module.exports = registerAdminUserRoutes;
