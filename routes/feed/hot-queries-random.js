async function loadHotRandomPosts(pool, hotJoinSqlWithCategory, hotWhereSqlWithCategory) {
  const [randomPosts] = await pool.query(
    'SELECT p.id, p.title, p.views, u.username, u.nickname FROM posts p LEFT JOIN users u ON p.user_id = u.id ' + hotJoinSqlWithCategory + ' WHERE ' + hotWhereSqlWithCategory + ' ORDER BY RAND() LIMIT 5'
  );
  return randomPosts || [];
}

module.exports = {
  loadHotRandomPosts
};
