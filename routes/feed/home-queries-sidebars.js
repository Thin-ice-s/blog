async function loadHomeHotPosts(pool, context, cacheKey, accessJoinSql, accessWhereSql) {
  return context.getCachedFragment(cacheKey('home', 'hot-posts'), 10000, async () => {
    const [rows] = await pool.query(
      ['SELECT p.id, p.title, p.views', 'FROM posts p', accessJoinSql, 'WHERE ' + accessWhereSql, 'ORDER BY p.views DESC, p.likes DESC, p.created_at DESC', 'LIMIT 10'].join(' '),
      []
    );
    return rows || [];
  });
}

async function loadHomeRandomPosts(pool, context, cacheKey, accessJoinSql, accessWhereSql) {
  return context.getCachedFragment(cacheKey('home', 'random-posts'), 10000, () => context.loadShuffledPosts(pool, {
    selectSql: 'p.id, p.title, p.views, u.username, u.nickname',
    joinSql: accessJoinSql,
    whereSql: accessWhereSql,
    params: [],
    limit: 5,
    sampleSize: 24
  }));
}

async function loadHomeRecommendedUsers(pool, context, cacheKey) {
  return context.getCachedFragment(cacheKey('home', 'recommended-users'), 60000, async () => {
    const [rows] = await pool.query(
      "SELECT id, username, nickname, avatar, level, bio FROM users WHERE status = 'active' AND role != 'admin' ORDER BY level DESC, id ASC LIMIT 5"
    );
    return rows || [];
  });
}

module.exports = {
  loadHomeHotPosts,
  loadHomeRandomPosts,
  loadHomeRecommendedUsers
};
