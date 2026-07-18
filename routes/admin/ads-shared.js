const { createAdminAuth } = require('./shared');

function createAdsHelpers(helpers = {}) {
  return {
    isAdmin: createAdminAuth(helpers),
    loadSettings: typeof helpers.loadSettings === 'function' ? helpers.loadSettings : () => ({}),
    saveSettings: typeof helpers.saveSettings === 'function' ? helpers.saveSettings : () => {},
    normalizeAdPlacements: typeof helpers.normalizeAdPlacements === 'function'
      ? helpers.normalizeAdPlacements
      : (settings = {}) => settings.adPlacements || settings.site?.adPlacements || {},
    createDefaultAdPlacements: typeof helpers.createDefaultAdPlacements === 'function'
      ? helpers.createDefaultAdPlacements
      : () => ({}),
    normalizeAdPlacement: typeof helpers.normalizeAdPlacement === 'function'
      ? helpers.normalizeAdPlacement
      : (slot = {}) => slot,
    getActiveAdSlotsFromPlacements: typeof helpers.getActiveAdSlotsFromPlacements === 'function'
      ? helpers.getActiveAdSlotsFromPlacements
      : (placements = {}) => Object.values(placements),
    AD_PLACEMENT_DEFINITIONS: Array.isArray(helpers.AD_PLACEMENT_DEFINITIONS)
      ? helpers.AD_PLACEMENT_DEFINITIONS
      : []
  };
}

module.exports = {
  createAdsHelpers
};
