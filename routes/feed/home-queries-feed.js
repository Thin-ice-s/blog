async function loadHomeFeedPosts(pool, context, cacheKey, page, pageSize, accessJoinSql, accessWhereSql) {
  return context.getCachedFragment(cacheKey('home', 'posts', page, pageSize), 15000, async () => {
    const [rows] = await pool.query(
      [
        'SELECT ' + context.buildPostCardSelect({ includeCategory: true, includeCommentCount: true }),
        'FROM posts p',
        'LEFT JOIN users u ON p.user_id = u.id',
        accessJoinSql,
        context.buildCommentCountJoin(),
        'WHERE ' + accessWhereSql,
        'ORDER BY p.created_at DESC',
        'LIMIT ? OFFSET ?'
      ].join(' '),
      [pageSize, (page - 1) * pageSize]
    );
    return rows || [];
  });
}

module.exports = {
  loadHomeFeedPosts
};
