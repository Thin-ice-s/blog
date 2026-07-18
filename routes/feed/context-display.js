function createFeedContextDisplay(helpers = {}) {
  return {
    buildPostCardSelect: typeof helpers.buildPostCardSelect === 'function'
      ? helpers.buildPostCardSelect
      : () => 'p.*',
    buildCommentCountJoin: typeof helpers.buildCommentCountJoin === 'function'
      ? helpers.buildCommentCountJoin
      : () => '',
    decoratePostCovers: typeof helpers.decoratePostCovers === 'function'
      ? helpers.decoratePostCovers
      : (posts = []) => posts,
    shuffleArray: typeof helpers.shuffleArray === 'function'
      ? helpers.shuffleArray
      : (items = []) => (Array.isArray(items) ? [...items] : []),
    createDefaultAdPlacements: typeof helpers.createDefaultAdPlacements === 'function'
      ? helpers.createDefaultAdPlacements
      : () => ({}),
    getAdPlacements: typeof helpers.getAdPlacements === 'function'
      ? helpers.getAdPlacements
      : (settings = {}, createDefaultAdPlacements = () => ({})) => {
        const adFeatureEnabled = Boolean(
          settings.adFeatureEnabled ||
          settings.adEnabled ||
          settings.site?.adFeatureEnabled ||
          settings.site?.adEnabled
        );
        if (!adFeatureEnabled) {
          return createDefaultAdPlacements();
        }
        return settings.adPlacements || settings.site?.adPlacements || createDefaultAdPlacements();
      },
    loadCategoryAccessGrantSet: typeof helpers.loadCategoryAccessGrantSet === 'function'
      ? helpers.loadCategoryAccessGrantSet
      : async () => new Set(),
    buildCategoryAccessMeta: typeof helpers.buildCategoryAccessMeta === 'function'
      ? helpers.buildCategoryAccessMeta
      : (category = {}) => category
  };
}

module.exports = {
  createFeedContextDisplay
};
