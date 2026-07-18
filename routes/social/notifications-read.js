const { createLoginGuard } = require('./shared');

function registerNotificationReadMutationRoutes(app, pool, helpers = {}) {
  const isLogin = createLoginGuard(helpers);

  app.post('/api/notifications/:id/read', isLogin, async (req, res) => {
    try {
      await pool.query(
        'UPDATE notifications SET is_read = TRUE WHERE id = ? AND user_id = ?',
        [req.params.id, req.session.user.id]
      );
      res.json({ success: true, message: '已读' });
    } catch (err) {
      console.error('标记通知已读失败:', err.message);
      res.status(500).json({ success: false, message: '标记通知已读失败' });
    }
  });

  app.post('/api/notifications/read-all', isLogin, async (req, res) => {
    try {
      await pool.query('UPDATE notifications SET is_read = TRUE WHERE user_id = ?', [req.session.user.id]);
      res.json({ success: true, message: '全部已读' });
    } catch (err) {
      console.error('全部已读失败:', err.message);
      res.status(500).json({ success: false, message: '全部已读失败' });
    }
  });

  app.post('/api/notifications/mark-all-read', isLogin, async (req, res) => {
    try {
      await pool.query('UPDATE notifications SET is_read = TRUE WHERE user_id = ?', [req.session.user.id]);
      res.json({ success: true, message: '全部已读' });
    } catch (err) {
      console.error('批量已读失败:', err.message);
      res.status(500).json({ success: false, message: '批量已读失败' });
    }
  });
}

module.exports = registerNotificationReadMutationRoutes;
