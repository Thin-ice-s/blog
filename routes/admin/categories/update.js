const { createAdminAuth } = require('../shared');
const { createCategoryNormalizer } = require('./normalize');

function registerAdminCategoryUpdateRoute(app, pool, helpers = {}) {
  const isAdmin = createAdminAuth(helpers);
  const clearSearchCache = typeof helpers.clearSearchCache === 'function' ? helpers.clearSearchCache : null;
  const normalizeCategoryForm = createCategoryNormalizer(helpers);

  app.put('/api/admin/categories/:id', isAdmin, async (req, res) => {
    try {
      const categoryId = Number(req.params.id);
      const payload = normalizeCategoryForm(req.body);
      if (!Number.isInteger(categoryId) || categoryId <= 0 || !payload.name) {
        return res.status(400).json({ success: false, message: 'Invalid parameters' });
      }

      await pool.query(
        `UPDATE categories
         SET name = ?, description = ?, icon = ?, color = ?, sort_order = ?,
             required_level = ?, access_type = ?, vip_level_required = ?, price = ?
         WHERE id = ?`,
        [
          payload.name,
          payload.description,
          payload.icon,
          payload.color,
          payload.sort_order,
          payload.required_level,
          payload.access_type,
          payload.vip_level_required,
          payload.price,
          categoryId
        ]
      );

      if (clearSearchCache) clearSearchCache();
      res.json({ success: true, message: 'Category updated' });
    } catch (err) {
      res.status(500).json({ success: false, message: 'Failed to update category' });
    }
  });
}

module.exports = registerAdminCategoryUpdateRoute;
