const { createAdminPostGuard, getClearSearchCache } = require('./status-shared');

function registerAdminStickyPostRoute(app, pool, helpers = {}) {
  const isAdmin = createAdminPostGuard(helpers);
  const clearSearchCache = getClearSearchCache(helpers);

  app.post('/api/admin/posts/:id/sticky', isAdmin, async (req, res) => {
    try {
      const isSticky = Boolean(req.body && (req.body.is_sticky === true || req.body.is_sticky === 'true' || req.body.is_sticky === 1 || req.body.is_sticky === '1'));
      await pool.query('UPDATE posts SET is_sticky = ? WHERE id = ?', [isSticky ? 1 : 0, req.params.id]);
      if (clearSearchCache) clearSearchCache();
      res.json({ success: true, is_sticky: isSticky, message: isSticky ? 'sticky enabled' : 'sticky disabled' });
    } catch (err) {
      res.status(500).json({ success: false, message: 'Failed to update sticky state' });
    }
  });
}

module.exports = registerAdminStickyPostRoute;
