const { createAdminAuth } = require('./shared');
const registerAdminDashboardApiRoutes = require('./dashboard-api');

function registerAdminDashboardRoutes(app, pool, helpers = {}) {
  const isAdmin = createAdminAuth(helpers);

  // 旧版仪表盘入口统一跳转到一体化后台
  app.get('/admin', isAdmin, (req, res) => {
    res.redirect('/admin/app#/dashboard');
  });

  app.get('/admin/dashboard', isAdmin, (req, res) => {
    res.redirect('/admin/app#/dashboard');
  });

  registerAdminDashboardApiRoutes(app, pool, helpers);
}

module.exports = registerAdminDashboardRoutes;
