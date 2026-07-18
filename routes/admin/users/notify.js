// 后台管理员给用户发送通知
function registerAdminUserNotifyRoute(app, pool, helpers = {}) {
  const { createAdminAuth } = require('../shared');
  const isAdmin = createAdminAuth(helpers);
  const notifyUsersById = typeof helpers.notifyUsersById === 'function'
    ? helpers.notifyUsersById
    : async (db, userIds, type, content, relatedId) => {
        if (!Array.isArray(userIds)) userIds = [userIds];
        const ids = userIds.map(Number).filter(id => Number.isFinite(id) && id > 0);
        if (ids.length === 0) return;
        const values = ids.map(id => [id, type || 'admin_notify', content, relatedId || null]);
        await db.query('INSERT INTO notifications (user_id, type, content, related_id) VALUES ?', [values]);
      };

  app.post('/api/admin/users/:id/notify', isAdmin, async (req, res) => {
    try {
      const userId = Number(req.params.id);
      if (!Number.isFinite(userId) || userId <= 0) {
        return res.status(400).json({ success: false, message: '无效用户ID' });
      }
      const content = String(req.body && req.body.content || '').trim();
      const relatedId = req.body && req.body.relatedId ? Number(req.body.relatedId) : null;
      if (!content) {
        return res.status(400).json({ success: false, message: '通知内容不能为空' });
      }
      await notifyUsersById(pool, userId, 'admin_notify', content, relatedId);
      res.json({ success: true, message: '通知已发送' });
    } catch (err) {
      res.status(500).json({ success: false, message: '发送通知失败: ' + err.message });
    }
  });
}

module.exports = registerAdminUserNotifyRoute;
