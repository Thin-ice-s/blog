async function loadHotTotals(pool, hotJoinSqlWithCategory, hotWhereSqlWithCategory) {
  const [countResult] = await pool.query(
    'SELECT COUNT(*) as total FROM posts p LEFT JOIN users u ON p.user_id = u.id ' + hotJoinSqlWithCategory + ' WHERE ' + hotWhereSqlWithCategory
  );
  const [statsResult] = await pool.query(
    'SELECT COALESCE(SUM(p.views),0) as totalViews, COALESCE(SUM(p.likes),0) as totalLikes FROM posts p LEFT JOIN users u ON p.user_id = u.id ' + hotJoinSqlWithCategory + ' WHERE ' + hotWhereSqlWithCategory
  );
  const [commentResult] = await pool.query(
    'SELECT COUNT(*) as total FROM comments cm INNER JOIN posts p ON cm.post_id = p.id LEFT JOIN users u ON p.user_id = u.id ' + hotJoinSqlWithCategory + ' WHERE ' + hotWhereSqlWithCategory
  );

  return {
    totalPosts: countResult && countResult[0] ? countResult[0].total || 0 : 0,
    totalViews: statsResult && statsResult[0] ? statsResult[0].totalViews : 0,
    totalLikes: statsResult && statsResult[0] ? statsResult[0].totalLikes : 0,
    totalComments: commentResult && commentResult[0] ? commentResult[0].total : 0
  };
}

module.exports = {
  loadHotTotals
};
