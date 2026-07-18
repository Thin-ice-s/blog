const { createAdsHelpers } = require('./ads-shared');

function registerAdminAdSaveRoute(app, pool, helpers = {}) {
  const {
    isAdmin,
    loadSettings,
    saveSettings,
    createDefaultAdPlacements,
    normalizeAdPlacement,
    getActiveAdSlotsFromPlacements,
    AD_PLACEMENT_DEFINITIONS
  } = createAdsHelpers(helpers);

  app.post('/api/admin/ads', isAdmin, async (req, res) => {
    try {
      const settings = loadSettings();
      const incomingPlacements = req.body && typeof req.body.adPlacements === 'object' && req.body.adPlacements
        ? req.body.adPlacements
        : {};
      const adPlacements = createDefaultAdPlacements();

      for (const key of AD_PLACEMENT_DEFINITIONS.map(item => item.key)) {
        if (incomingPlacements[key]) {
          adPlacements[key] = normalizeAdPlacement(incomingPlacements[key]);
        }
      }

      const adFeatureEnabled = Boolean(req.body.adFeatureEnabled);
      settings.adFeatureEnabled = adFeatureEnabled;
      settings.adEnabled = adFeatureEnabled;
      settings.adPlacements = adPlacements;
      settings.adSlots = getActiveAdSlotsFromPlacements(adPlacements);
      settings.adSlot = settings.adSlots[0] || {};
      settings.site = settings.site || {};
      settings.site.adFeatureEnabled = adFeatureEnabled;
      settings.site.adEnabled = adFeatureEnabled;
      settings.site.adPlacements = adPlacements;
      saveSettings(settings);

      res.json({ success: true, message: '广告位配置已保存' });
    } catch (err) {
      res.status(500).json({ success: false, message: '保存广告位失败' });
    }
  });
}

module.exports = registerAdminAdSaveRoute;
