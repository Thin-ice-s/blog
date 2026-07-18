const { createCategoryAccessHelpers } = require('./access-shared');

function registerCategoryAccessRevokeRoute(app, pool, helpers = {}) {
  const { isAdmin } = createCategoryAccessHelpers(helpers);

  app.delete('/api/admin/category-access/grant', isAdmin, async (req, res) => {
    try {
      const userId = Number(req.body && req.body.userId);
      const categoryId = Number(req.body && req.body.categoryId);
      if (!Number.isInteger(userId) || userId <= 0 || !Number.isInteger(categoryId) || categoryId <= 0) {
        return res.status(400).json({ success: false, message: '参数无效' });
      }

      await pool.query(
        'DELETE FROM category_access_grants WHERE user_id = ? AND category_id = ?',
        [userId, categoryId]
      );
      res.json({ success: true, message: '授权已撤销' });
    } catch (err) {
      res.status(500).json({ success: false, message: '撤销授权失败' });
    }
  });
}

module.exports = registerCategoryAccessRevokeRoute;
