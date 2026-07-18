const { createAdminPageHelpers } = require('./pages-shared');

function register(app, pool, helpers = {}) {
  const { isAdmin } = createAdminPageHelpers(helpers);
  app.get('/admin/ads', isAdmin, (req, res) => {
    res.redirect('/admin/app#/ads');
  });
}

module.exports = register;
