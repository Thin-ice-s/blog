const { createAdminPageHelpers } = require('./pages-shared');

function register(app, pool, helpers = {}) {
  const { isAdmin } = createAdminPageHelpers(helpers);
  app.get('/admin/posts', isAdmin, (req, res) => {
    res.redirect('/admin/app#/posts');
  });
}

module.exports = register;
