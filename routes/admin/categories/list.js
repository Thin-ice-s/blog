const { createAdminAuth } = require('../shared');

function registerAdminCategoryListRoutes(app, pool, helpers = {}) {
  const isAdmin = createAdminAuth(helpers);

  app.get('/api/admin/categories', isAdmin, async (req, res) => {
    try {
      const [categories] = await pool.query(
        `SELECT c.*, COUNT(p.id) AS post_count
         FROM categories c
         LEFT JOIN posts p ON p.category_id = c.id
         GROUP BY c.id
         ORDER BY c.sort_order ASC, c.id ASC`
      );
      res.json({ success: true, categories: categories || [] });
    } catch (err) {
      res.status(500).json({ success: false, message: '获取分类失败' });
    }
  });
}

module.exports = registerAdminCategoryListRoutes;
