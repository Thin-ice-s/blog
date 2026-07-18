const { createAdminPageHelpers } = require('./pages-shared');

function register(app, pool, helpers = {}) {
  const { isAdmin } = createAdminPageHelpers(helpers);
  app.get('/admin/categories', isAdmin, (req, res) => {
    res.redirect('/admin/app#/categories');
  });
}

module.exports = register;
