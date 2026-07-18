const { createAdminPageHelpers } = require('./pages-shared');

function register(app, pool, helpers = {}) {
  const { isAdmin } = createAdminPageHelpers(helpers);
  app.get('/admin/settings', isAdmin, (req, res) => {
    res.redirect('/admin/app#/settings');
  });
}

module.exports = register;
