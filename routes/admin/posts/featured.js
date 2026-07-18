const { createAdminPostGuard, getClearSearchCache } = require('./status-shared');

function registerAdminFeaturedPostRoute(app, pool, helpers = {}) {
  const isAdmin = createAdminPostGuard(helpers);
  const clearSearchCache = getClearSearchCache(helpers);

  app.post('/api/admin/posts/:id/featured', isAdmin, async (req, res) => {
    try {
      const isFeatured = Boolean(req.body && (req.body.is_featured === true || req.body.is_featured === 'true' || req.body.is_featured === 1 || req.body.is_featured === '1'));
      await pool.query('UPDATE posts SET is_featured = ? WHERE id = ?', [isFeatured ? 1 : 0, req.params.id]);
      if (clearSearchCache) clearSearchCache();
      res.json({ success: true, is_featured: isFeatured, message: isFeatured ? 'featured enabled' : 'featured disabled' });
    } catch (err) {
      res.status(500).json({ success: false, message: 'Failed to update featured state' });
    }
  });
}

module.exports = registerAdminFeaturedPostRoute;
