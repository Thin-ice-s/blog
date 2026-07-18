async function loadHomeStickyPosts(pool, context, cacheKey, accessJoinSql, accessWhereSql) {
  return context.getCachedFragment(cacheKey('home', 'sticky-posts'), 15000, async () => {
    const [rows] = await pool.query(
      [
        'SELECT ' + context.buildPostCardSelect({ includeCategory: true, includeCommentCount: true }),
        'FROM posts p',
        'LEFT JOIN users u ON p.user_id = u.id',
        accessJoinSql,
        context.buildCommentCountJoin(),
        'WHERE ' + accessWhereSql + ' AND p.is_sticky = 1 AND p.is_featured = 0',
        'ORDER BY p.created_at DESC',
        'LIMIT 16'
      ].join(' '),
      []
    );
    return rows || [];
  });
}

module.exports = {
  loadHomeStickyPosts
};
