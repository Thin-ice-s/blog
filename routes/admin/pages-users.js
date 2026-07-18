const { createAdminPageHelpers } = require('./pages-shared');

function register(app, pool, helpers = {}) {
  const { isAdmin } = createAdminPageHelpers(helpers);
  app.get('/admin/users', isAdmin, (req, res) => {
    res.redirect('/admin/app#/users');
  });
}

module.exports = register;
