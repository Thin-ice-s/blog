async function loadHotPosts(pool, context, sort, page, pageSize, hotJoinSqlWithCategory, hotWhereSqlWithCategory) {
  const [posts] = await pool.query(
    'SELECT p.*, u.username, u.nickname, u.avatar, c.name as category_name, c.color as category_color, (SELECT COUNT(*) FROM comments WHERE post_id = p.id) as comment_count FROM posts p LEFT JOIN users u ON p.user_id = u.id ' + hotJoinSqlWithCategory + ' WHERE ' + hotWhereSqlWithCategory + ' ORDER BY ' + context.getPostOrderClause(sort) + ' LIMIT ? OFFSET ?',
    [pageSize, (page - 1) * pageSize]
  );
  return posts || [];
}

module.exports = {
  loadHotPosts
};
