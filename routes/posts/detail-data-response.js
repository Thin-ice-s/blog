function buildPostDetailPageResult(state) {
  const {
    post,
    surrounding,
    voteState,
    settings,
    canEdit,
    shuffleAdSlotsByPriority,
    createDefaultAdPlacements,
    moderationBanner,
    blocks
  } = state;

  return {
    post,
    comments: surrounding.comments,
    isLiked: surrounding.isLiked,
    isFavorited: surrounding.isFavorited,
    blocks,
    voteState,
    randomPosts: surrounding.randomPosts,
    recommendedUsers: surrounding.recommendedUsers,
    adSlot: settings.adSlot || { enabled: false, image: '', url: '' },
    adSlots: shuffleAdSlotsByPriority(Array.isArray(settings.adSlots) ? settings.adSlots : []),
    adFeatureEnabled: Boolean(settings.adFeatureEnabled || settings.adEnabled),
    adPlacements: Boolean(settings.adFeatureEnabled || settings.adEnabled || settings.site?.adFeatureEnabled || settings.site?.adEnabled)
      ? (settings.adPlacements || (settings.site && settings.site.adPlacements) || createDefaultAdPlacements())
      : createDefaultAdPlacements(),
    site: settings.site || {},
    canEdit,
    moderationBanner
  };
}

module.exports = {
  buildPostDetailPageResult
};
