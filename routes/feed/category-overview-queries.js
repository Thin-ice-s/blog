const { getDefaultCategory, loadCategoryAccessDetails } = require('./shared');
const { loadCategoryOverviewStats } = require('./category-overview-stats');
const { loadCategoryOverviewFeed } = require('./category-overview-feed');

async function loadSelectedCategory(pool, categoryId, req, context, cacheKey) {
  if (categoryId === 'all') {
    return { category: getDefaultCategory() };
  }

  return context.getCachedFragment(
    cacheKey('selected-category', categoryId),
    15000,
    () => loadCategoryAccessDetails(
      pool,
      categoryId,
      req.session.user,
      context.loadCategoryAccessGrantSet,
      context.buildCategoryAccessMeta
    )
  );
}

async function loadCategoryTotals(pool, context, accessJoinSql, accessWhereSql, whereSql, whereParams, cacheKey, categoryId, sort, page, pageSize, req) {
  const stats = await loadCategoryOverviewStats(
    pool,
    context,
    accessJoinSql,
    accessWhereSql,
    whereSql,
    whereParams,
    cacheKey,
    categoryId,
    req
  );

  const feed = await loadCategoryOverviewFeed(
    pool,
    context,
    accessJoinSql,
    whereSql,
    whereParams,
    cacheKey,
    categoryId,
    sort,
    page,
    pageSize
  );

  return {
    totalPosts: stats.totalPosts,
    categories: stats.categories,
    currentPosts: stats.currentPosts,
    postsRows: feed.postsRows,
    randomPosts: feed.randomPosts,
    recommendedUsersRows: feed.recommendedUsersRows
  };
}

module.exports = {
  loadSelectedCategory,
  loadCategoryTotals
};
