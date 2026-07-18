function buildHomeFeedPageState(requestState, results) {
  return {
    page: requestState.page,
    pageSize: requestState.pageSize,
    siteSettings: requestState.siteSettings,
    stickyPosts: results.stickyPosts,
    postsRows: results.postsRows,
    totalPosts: results.totalPosts || 0,
    hotPosts: results.hotPosts || [],
    randomPosts: results.randomPosts || [],
    recommendedUsers: results.recommendedUsers || [],
    featuredPosts: results.featuredPosts || [],
    adPlacements: requestState.adPlacements
  };
}

module.exports = {
  buildHomeFeedPageState
};
