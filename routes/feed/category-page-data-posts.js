async function loadCategoryPagePosts(
  pool,
  context,
  accessJoinSql,
  whereSql,
  whereParams,
  sort,
  page,
  pageSize
) {
  const [countResult, postsResult] = await Promise.all([
    pool.query(
      ['SELECT COUNT(*) as total FROM posts p', accessJoinSql, 'WHERE ' + whereSql].join(' '),
      whereParams
    ),
    pool.query(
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
    )
  ]);

  return {
    totalPosts: countResult[0]?.[0]?.total || 0,
    postsRows: postsResult[0] || []
  };
}

module.exports = {
  loadCategoryPagePosts
};
