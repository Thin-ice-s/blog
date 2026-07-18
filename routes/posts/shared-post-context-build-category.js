function buildPostContextCategoryFromHelpers(helpers = {}, defaults = {}) {
  return {
    buildCategoryAccessMeta: typeof helpers.buildCategoryAccessMeta === 'function'
      ? helpers.buildCategoryAccessMeta
      : defaults.buildCategoryAccessMeta,
    loadCategoryAccessGrantSet: typeof helpers.loadCategoryAccessGrantSet === 'function'
      ? helpers.loadCategoryAccessGrantSet
      : defaults.loadCategoryAccessGrantSet
  };
}

module.exports = {
  buildPostContextCategoryFromHelpers
};
