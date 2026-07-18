const { loadCategoryOverviewFeedPosts } = require('./category-overview-feed-posts');
const { loadCategoryOverviewFeedRandom } = require('./category-overview-feed-random');
const { loadCategoryOverviewFeedUsers } = require('./category-overview-feed-users');

async function loadCategoryOverviewFeed(pool, context, accessJoinSql, whereSql, whereParams, cacheKey, categoryId, sort, page, pageSize) {
  const [
    postsRows,
    randomPosts,
    recommendedUsersRows
  ] = await Promise.all([
    loadCategoryOverviewFeedPosts(pool, context, accessJoinSql, whereSql, whereParams, cacheKey, categoryId, sort, page, pageSize),
    loadCategoryOverviewFeedRandom(pool, context, accessJoinSql, whereSql, whereParams, cacheKey, categoryId),
    loadCategoryOverviewFeedUsers(pool, context, cacheKey)
  ]);

  return {
    postsRows,
    randomPosts,
    recommendedUsersRows
  };
}

module.exports = {
  loadCategoryOverviewFeed
};
