const { createLoginGuard, createSocialContext, loadNotifications } = require('./shared');

function registerSocialNotificationListRoutes(app, pool, helpers = {}) {
  const isLogin = createLoginGuard(helpers);
  const { enrichNotifications } = createSocialContext(helpers);

  app.get('/api/notifications', isLogin, async (req, res) => {
    try {
      const notifications = await loadNotifications(pool, req.session.user.id);
      res.json({ success: true, notifications: enrichNotifications(notifications, req.session.user) });
    } catch (err) {
      console.error('获取通知列表失败:', err.message);
      res.status(500).json({ success: false, message: '获取通知列表失败' });
    }
  });

  app.get('/api/notifications/count', isLogin, async (req, res) => {
    try {
      const [result] = await pool.query(
        'SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND is_read = FALSE',
        [req.session.user.id]
      );
      res.json({ success: true, count: result[0].count });
    } catch (err) {
      console.error('获取未读通知数量失败:', err.message);
      res.status(500).json({ success: false, message: '获取未读通知数量失败' });
    }
  });
}

module.exports = registerSocialNotificationListRoutes;
