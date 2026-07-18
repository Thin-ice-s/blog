const { createCategoryAccessHelpers } = require('./access-shared');

function registerCategoryAccessListRoute(app, pool, helpers = {}) {
  const { isAdmin } = createCategoryAccessHelpers(helpers);

  app.get('/api/admin/category-access/grants', isAdmin, async (req, res) => {
    try {
      const [grants] = await pool.query(
        `SELECT cag.user_id, cag.category_id, cag.access_source, cag.paid_amount, cag.granted_by, cag.granted_at,
                u.username, u.nickname,
                c.name AS category_name
         FROM category_access_grants cag
         LEFT JOIN users u ON cag.user_id = u.id
         LEFT JOIN categories c ON cag.category_id = c.id
         ORDER BY cag.granted_at DESC, cag.id DESC`
      );
      res.json({ success: true, grants: grants || [] });
    } catch (err) {
      res.status(500).json({ success: false, message: '获取分类授权失败' });
    }
  });
}

module.exports = registerCategoryAccessListRoute;
