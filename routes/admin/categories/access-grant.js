const { createCategoryAccessHelpers } = require('./access-shared');

function registerCategoryAccessGrantRoute(app, pool, helpers = {}) {
  const { isAdmin } = createCategoryAccessHelpers(helpers);

  app.post('/api/admin/category-access/grant', isAdmin, async (req, res) => {
    try {
      const userId = Number(req.body && req.body.userId);
      const categoryId = Number(req.body && req.body.categoryId);
      const accessSource = String(req.body && req.body.accessSource || 'admin_grant').trim() === 'purchase'
        ? 'purchase'
        : 'admin_grant';
      const paidAmount = Math.max(0, Number(req.body && req.body.paidAmount) || 0);

      if (!Number.isInteger(userId) || userId <= 0 || !Number.isInteger(categoryId) || categoryId <= 0) {
        return res.status(400).json({ success: false, message: '参数无效' });
      }

      await pool.query(
        `INSERT INTO category_access_grants (user_id, category_id, access_source, paid_amount, granted_by)
         VALUES (?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE access_source = VALUES(access_source), paid_amount = VALUES(paid_amount), granted_by = VALUES(granted_by), updated_at = CURRENT_TIMESTAMP`,
        [userId, categoryId, accessSource, paidAmount, req.session.user.id]
      );

      res.json({ success: true, message: '授权已保存' });
    } catch (err) {
      res.status(500).json({ success: false, message: '保存授权失败' });
    }
  });
}

module.exports = registerCategoryAccessGrantRoute;
