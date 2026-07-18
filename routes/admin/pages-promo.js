const { createAdminPageHelpers } = require('./pages-shared');

function register(app, pool, helpers = {}) {
  const { isAdmin } = createAdminPageHelpers(helpers);
  app.get('/admin/promo', isAdmin, (req, res) => {
    res.redirect('/admin/app#/promo');
  });
}

module.exports = register;
