const { loadCategoryOverviewTotalPosts } = require('./category-overview-stats-total');
const { loadCategoryOverviewCategories } = require('./category-overview-stats-categories');
const { loadCategoryOverviewCurrentPosts } = require('./category-overview-stats-current');

async function loadCategoryOverviewStats(pool, context, accessJoinSql, accessWhereSql, whereSql, whereParams, cacheKey, categoryId, req) {
  const [totalPosts, categories, currentPosts] = await Promise.all([
    loadCategoryOverviewTotalPosts(pool, context, accessJoinSql, accessWhereSql, cacheKey),
    loadCategoryOverviewCategories(pool, context, accessJoinSql, accessWhereSql, cacheKey, req),
    loadCategoryOverviewCurrentPosts(pool, context, accessJoinSql, whereSql, whereParams, cacheKey, categoryId)
  ]);

  return {
    totalPosts,
    categories,
    currentPosts
  };
}

module.exports = {
  loadCategoryOverviewStats
};
