function buildPostContextDefaults() {
  return {
    loadSettings: () => ({}),
    clearSearchCache: null,
    validatePostDraftInput: () => ({ ok: false, message: 'Post draft validation unavailable' }),
    getForbiddenWordList: async () => [],
    detectForbiddenWords: () => [],
    getReviewDeadline: () => new Date(Date.now() + 30 * 60 * 1000),
    notifyAdmins: async () => {},
    addExp: null,
    getConfiguredExpReward: () => 0,
    getConfiguredExpDailyLimit: () => Infinity,
    isConfiguredExpEnabled: () => true,
    buildCategoryAccessMeta: (category = {}) => category,
    loadCategoryAccessGrantSet: async () => new Set(),
    decoratePostCover: (post) => post,
    shuffleAdSlotsByPriority: (slots = []) => (Array.isArray(slots) ? slots : []),
    createDefaultAdPlacements: () => ({}),
    getApiPostAccessContext: async () => ({ ok: false, status: 500, message: 'Post access validation unavailable' })
  };
}

module.exports = {
  buildPostContextDefaults
};
