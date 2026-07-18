const { createAdminPageHelpers } = require('./pages-shared');

function registerAdminSettingsPageRoute(app, pool, helpers = {}) {
  const { isAdmin } = createAdminPageHelpers(helpers);

  app.get('/admin/settings', isAdmin, (req, res) => {
    res.render('admin/settings', { title: '系统设置' });
  });
}

module.exports = registerAdminSettingsPageRoute;
