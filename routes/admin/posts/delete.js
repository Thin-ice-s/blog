const { createAdminPostGuard, getClearSearchCache } = require('./status-shared');

function registerAdminDeletePostRoute(app, pool, helpers = {}) {
  const isAdmin = createAdminPostGuard(helpers);
  const clearSearchCache = getClearSearchCache(helpers);

  app.post('/api/admin/delete-post/:id', isAdmin, async (req, res) => {
    try {
      if (typeof helpers.cleanupPostAssociations === 'function') {
        await helpers.cleanupPostAssociations(pool, req.params.id);
      }
      await pool.query('DELETE FROM posts WHERE id = ?', [req.params.id]);
      if (clearSearchCache) clearSearchCache();
      res.json({ success: true, message: 'deleted' });
    } catch (err) {
      res.status(500).json({ success: false, message: 'Failed to delete post' });
    }
  });
}

module.exports = registerAdminDeletePostRoute;
