const { createLoginGuard } = require('./shared');

function registerNotificationDeleteMutationRoutes(app, pool, helpers = {}) {
  const isLogin = createLoginGuard(helpers);

  app.delete('/api/notifications/:id', isLogin, async (req, res) => {
    try {
      await pool.query(
        'DELETE FROM notifications WHERE id = ? AND user_id = ?',
        [req.params.id, req.session.user.id]
      );
      res.json({ success: true, message: '已删除' });
    } catch (err) {
      console.error('删除通知失败:', err.message);
      res.status(500).json({ success: false, message: '删除通知失败' });
    }
  });

  app.delete('/api/notifications', isLogin, async (req, res) => {
    try {
      await pool.query('DELETE FROM notifications WHERE user_id = ?', [req.session.user.id]);
      res.json({ success: true, message: '已清空' });
    } catch (err) {
      console.error('清空通知失败:', err.message);
      res.status(500).json({ success: false, message: '清空通知失败' });
    }
  });

  app.delete('/api/notifications/clear-all', isLogin, async (req, res) => {
    try {
      await pool.query('DELETE FROM notifications WHERE user_id = ?', [req.session.user.id]);
      res.json({ success: true, message: '已清空' });
    } catch (err) {
      console.error('清空通知失败:', err.message);
      res.status(500).json({ success: false, message: '清空通知失败' });
    }
  });
}

module.exports = registerNotificationDeleteMutationRoutes;
