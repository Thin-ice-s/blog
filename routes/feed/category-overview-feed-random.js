async function loadCategoryOverviewFeedRandom(pool, context, accessJoinSql, whereSql, whereParams, cacheKey, categoryId) {
  return context.getCachedFragment(
    cacheKey('random-posts', categoryId),
    10000,
    () => context.loadShuffledPosts(pool, {
      selectSql: 'p.id, p.title, p.views, p.likes, u.username, u.nickname',
      joinSql: accessJoinSql,
      whereSql,
      params: whereParams,
      limit: 5,
      sampleSize: 20
    })
  );
}

module.exports = {
  loadCategoryOverviewFeedRandom
};
