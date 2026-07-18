const { createAdminPageHelpers } = require('./pages-shared');

function registerAdminPromoPageRoute(app, pool, helpers = {}) {
  const { isAdmin } = createAdminPageHelpers(helpers);

  app.get('/admin/promo', isAdmin, (req, res) => {
    res.render('admin/promo', { title: '推广奖励' });
  });
}

module.exports = registerAdminPromoPageRoute;
