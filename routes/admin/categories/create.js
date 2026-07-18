const { createAdminAuth } = require('../shared');
const { createCategoryNormalizer } = require('./normalize');

function registerAdminCategoryCreateRoute(app, pool, helpers = {}) {
  const isAdmin = createAdminAuth(helpers);
  const clearSearchCache = typeof helpers.clearSearchCache === 'function' ? helpers.clearSearchCache : null;
  const normalizeCategoryForm = createCategoryNormalizer(helpers);

  app.post('/api/admin/categories', isAdmin, async (req, res) => {
    try {
      const payload = normalizeCategoryForm(req.body);
      if (!payload.name) {
        return res.status(400).json({ success: false, message: 'Category name is required' });
      }

      await pool.query(
        `INSERT INTO categories (name, description, icon, color, sort_order, required_level, access_type, vip_level_required, price)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          payload.name,
          payload.description,
          payload.icon,
          payload.color,
          payload.sort_order,
          payload.required_level,
          payload.access_type,
          payload.vip_level_required,
          payload.price
        ]
      );

      if (clearSearchCache) clearSearchCache();
      res.json({ success: true, message: 'Category created' });
    } catch (err) {
      res.status(500).json({ success: false, message: 'Failed to create category' });
    }
  });
}

module.exports = registerAdminCategoryCreateRoute;
