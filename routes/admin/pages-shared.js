const { createAdminAuth } = require('./shared');

function createAdminPageHelpers(helpers = {}) {
  const isAdmin = createAdminAuth(helpers);
  const adPlacementDefinitions = Array.isArray(helpers.AD_PLACEMENT_DEFINITIONS)
    ? helpers.AD_PLACEMENT_DEFINITIONS
    : [];

  return {
    isAdmin,
    adPlacementDefinitions
  };
}

module.exports = {
  createAdminPageHelpers
};
