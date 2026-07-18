async function loadHomeFeedTotalPosts(pool, context, cacheKey, accessJoinSql, accessWhereSql) {
  return context.getCachedFragment(cacheKey('home', 'total-posts'), 15000, async () => {
    const [countResult] = await pool.query(
      ['SELECT COUNT(*) as total', 'FROM posts p', accessJoinSql, 'WHERE ' + accessWhereSql].join(' '),
      []
    );
    return countResult?.[0]?.total || 0;
  });
}

module.exports = {
  loadHomeFeedTotalPosts
};
