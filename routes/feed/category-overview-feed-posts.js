async function loadCategoryOverviewFeedPosts(pool, context, accessJoinSql, whereSql, whereParams, cacheKey, categoryId, sort, page, pageSize) {
  return context.getCachedFragment(
    cacheKey('posts', categoryId, sort, page, pageSize),
    15000,
    async () => {
      const [rows] = await pool.query(
        [
          'SELECT ' + context.buildPostCardSelect({ includeCategory: true, includeCommentCount: true }),
          'FROM posts p',
          'LEFT JOIN users u ON p.user_id = u.id',
          accessJoinSql,
          context.buildCommentCountJoin(),
          'WHERE ' + whereSql,
          'ORDER BY ' + context.getPostOrderClause(sort),
          'LIMIT ? OFFSET ?'
        ].join(' '),
        whereParams.concat([pageSize, (page - 1) * pageSize])
      );
      return rows || [];
    }
  );
}

module.exports = {
  loadCategoryOverviewFeedPosts
};
