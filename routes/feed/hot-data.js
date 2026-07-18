const {
  loadHotTotals,
  loadHotPosts,
  loadHotRandomPosts,
  loadHotRecommendedUsers,
  loadHotAnnouncements
} = require('./hot-queries');
const { buildHotFeedRequestState } = require('./hot-data-request');

async function loadHotFeedPage(pool, req, context) {
  const requestState = buildHotFeedRequestState(req, context);

  const totals = await loadHotTotals(pool, requestState.hotJoinSqlWithCategory, requestState.hotWhereSqlWithCategory);
  const [posts, randomPosts, recommendedUsers, announcements] = await Promise.all([
    loadHotPosts(pool, context, requestState.sort, requestState.page, requestState.pageSize, requestState.hotJoinSqlWithCategory, requestState.hotWhereSqlWithCategory),
    loadHotRandomPosts(pool, requestState.hotJoinSqlWithCategory, requestState.hotWhereSqlWithCategory),
    loadHotRecommendedUsers(pool),
    loadHotAnnouncements(pool)
  ]);

  return {
    page: requestState.page,
    pageSize: requestState.pageSize,
    sort: requestState.sort,
    posts,
    totalPosts: totals.totalPosts,
    totalViews: totals.totalViews,
    totalLikes: totals.totalLikes,
    totalComments: totals.totalComments,
    totalPages: Math.max(1, Math.ceil((totals.totalPosts || 0) / requestState.pageSize)),
    randomPosts,
    recommendedUsers,
    announcements,
    adPlacements: requestState.adPlacements,
    scopeKey: requestState.scopeKey
  };
}

module.exports = { loadHotFeedPage };
