async function loadCategoryOverviewCategories(pool, context, accessJoinSql, accessWhereSql, cacheKey, req) {
  return context.getCachedFragment(
    cacheKey('categories'),
    15000,
    async () => {
      const [rawCategories] = await pool.query(
        [
          'SELECT cat.id, cat.name, cat.description, cat.icon, cat.color, cat.sort_order, cat.required_level,',
          'cat.access_type, cat.vip_level_required, cat.price, cat.created_at,',
          'COALESCE(post_counts.post_count, 0) AS post_count',
          'FROM categories cat',
          'LEFT JOIN (',
          'SELECT p.category_id, COUNT(*) AS post_count',
          'FROM posts p',
          accessJoinSql,
          'WHERE ' + accessWhereSql,
          'GROUP BY p.category_id',
          ') post_counts ON post_counts.category_id = cat.id',
          'ORDER BY cat.sort_order ASC, cat.id ASC'
        ].join(' ')
      );
      const paidAccessSet = await context.loadCategoryAccessGrantSet(
        pool,
        req.session.user?.id,
        (rawCategories || []).map(category => category.id)
      );
      return (rawCategories || []).map(category => ({
        ...category,
        ...context.buildCategoryAccessMeta(category, req.session.user, paidAccessSet.has(Number(category.id)))
      }));
    }
  );
}

module.exports = {
  loadCategoryOverviewCategories
};
