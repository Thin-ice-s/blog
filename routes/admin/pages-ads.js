const { createAdminPageHelpers } = require('./pages-shared');

function registerAdminAdsPageRoute(app, pool, helpers = {}) {
  const { isAdmin, adPlacementDefinitions } = createAdminPageHelpers(helpers);

  app.get('/admin/ads', isAdmin, (req, res) => {
    res.render('admin/ads', {
      title: '广告位管理',
      adPlacementDefinitions
    });
  });
}

module.exports = registerAdminAdsPageRoute;
