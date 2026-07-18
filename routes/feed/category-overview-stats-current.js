async function loadCategoryOverviewCurrentPosts(pool, context, accessJoinSql, whereSql, whereParams, cacheKey, categoryId) {
  return context.getCachedFragment(
    cacheKey('current-posts', categoryId),
    15000,
    async () => {
      const [currentResult] = await pool.query(
        ['SELECT COUNT(*) as total FROM posts p', accessJoinSql, 'WHERE ' + whereSql].join(' '),
        whereParams
      );
      return currentResult?.[0]?.total || 0;
    }
  );
}

module.exports = {
  loadCategoryOverviewCurrentPosts
};
