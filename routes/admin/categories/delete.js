const { createAdminAuth } = require('../shared');

function registerAdminCategoryDeleteRoute(app, pool, helpers = {}) {
  const isAdmin = createAdminAuth(helpers);
  const clearSearchCache = typeof helpers.clearSearchCache === 'function' ? helpers.clearSearchCache : null;

  app.delete('/api/admin/categories/:id', isAdmin, async (req, res) => {
    try {
      const categoryId = Number(req.params.id);
      if (!Number.isInteger(categoryId) || categoryId <= 0) {
        return res.status(400).json({ success: false, message: 'Invalid parameters' });
      }

      await pool.query('UPDATE posts SET category_id = NULL WHERE category_id = ?', [categoryId]);
      await pool.query('DELETE FROM category_access_grants WHERE category_id = ?', [categoryId]);
      await pool.query('DELETE FROM categories WHERE id = ?', [categoryId]);

      if (clearSearchCache) clearSearchCache();
      res.json({ success: true, message: 'Category deleted' });
    } catch (err) {
      res.status(500).json({ success: false, message: 'Failed to delete category' });
    }
  });
}

module.exports = registerAdminCategoryDeleteRoute;
