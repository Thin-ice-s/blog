const { createAdminPageHelpers } = require('./pages-shared');

function register(app, pool, helpers = {}) {
  const { isAdmin } = createAdminPageHelpers(helpers);
  app.get('/admin/payments', isAdmin, (req, res) => {
    res.redirect('/admin/app#/payments');
  });
}

module.exports = register;
