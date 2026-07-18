const { buildHomeFeedRequestState } = require('./home-data-request');
const { buildHomeFeedPageState } = require('./home-data-state');
const {
  loadHomeStickyPosts,
  loadHomeFeedPosts,
  loadHomeFeedTotalPosts,
  loadHomeHotPosts,
  loadHomeRandomPosts,
  loadHomeRecommendedUsers,
  loadHomeFeaturedPosts
} = require('./home-queries');

async function loadHomeFeedPage(pool, req, context) {
  const requestState = buildHomeFeedRequestState(req, context);

  const [
    stickyPosts,
    postsRows,
    totalPosts,
    hotPosts,
    randomPosts,
    recommendedUsers,
    featuredPosts
  ] = await Promise.all([
    loadHomeStickyPosts(pool, context, requestState.cacheKey, requestState.accessJoinSql, requestState.accessWhereSql),
    loadHomeFeedPosts(pool, context, requestState.cacheKey, requestState.page, requestState.pageSize, requestState.accessJoinSql, requestState.accessWhereSql),
    loadHomeFeedTotalPosts(pool, context, requestState.cacheKey, requestState.accessJoinSql, requestState.accessWhereSql),
    loadHomeHotPosts(pool, context, requestState.cacheKey, requestState.accessJoinSql, requestState.accessWhereSql),
    loadHomeRandomPosts(pool, context, requestState.cacheKey, requestState.accessJoinSql, requestState.accessWhereSql),
    loadHomeRecommendedUsers(pool, context, requestState.cacheKey),
    loadHomeFeaturedPosts(pool, context, requestState.cacheKey, requestState.accessJoinSql, requestState.accessWhereSql)
  ]);

  return buildHomeFeedPageState(requestState, {
    stickyPosts,
    postsRows,
    totalPosts,
    hotPosts,
    randomPosts,
    recommendedUsers,
    featuredPosts
  });
}

module.exports = { loadHomeFeedPage };
