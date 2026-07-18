const { createAdsHelpers } = require('./ads-shared');

function registerAdminAdGetRoute(app, pool, helpers = {}) {
  const {
    isAdmin,
    loadSettings,
    normalizeAdPlacements
  } = createAdsHelpers(helpers);

  app.get('/api/admin/ads', isAdmin, async (req, res) => {
    try {
      const settings = loadSettings();
      const adPlacements = normalizeAdPlacements(settings);
      res.json({
        success: true,
        adFeatureEnabled: Boolean(settings.adFeatureEnabled || settings.adEnabled),
        adPlacements
      });
    } catch (err) {
      res.status(500).json({ success: false, message: '加载广告位失败' });
    }
  });
}

module.exports = registerAdminAdGetRoute;
