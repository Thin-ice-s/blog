const { createAdminPostGuard, getClearSearchCache } = require('./status-shared');

function registerAdminMovePostCategoryRoute(app, pool, helpers = {}) {
  const isAdmin = createAdminPostGuard(helpers);
  const clearSearchCache = getClearSearchCache(helpers);

  app.post('/api/admin/posts/move-category', isAdmin, async (req, res) => {
    try {
      const postIds = Array.isArray(req.body && req.body.postIds)
        ? req.body.postIds.map(id => Number(id)).filter(id => Number.isInteger(id) && id > 0)
        : [];
      const categoryId = Number(req.body && req.body.categoryId);

      if (postIds.length === 0 || !Number.isInteger(categoryId) || categoryId < 0) {
        return res.status(400).json({ success: false, message: 'Invalid parameters' });
      }

      await pool.query(
        `UPDATE posts SET category_id = ? WHERE id IN (${postIds.map(() => '?').join(',')})`,
        [categoryId || null, ...postIds]
      );

      if (clearSearchCache) clearSearchCache();
      res.json({ success: true, message: 'category updated' });
    } catch (err) {
      res.status(500).json({ success: false, message: 'Failed to move posts' });
    }
  });
}

module.exports = registerAdminMovePostCategoryRoute;
