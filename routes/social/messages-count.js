const { createLoginGuard } = require('./shared');
const { loadUnreadMessageCount } = require('./messages-data');

function registerMessagesCountRoute(app, pool, helpers = {}) {
  const isLogin = createLoginGuard(helpers);

  app.get('/api/messages/count', isLogin, async (req, res) => {
    try {
      const count = await loadUnreadMessageCount(pool, req.session.user.id);
      res.json({ success: true, count });
    } catch (err) {
      console.error('获取未读消息数量失败:', err.message);
      res.status(500).json({ success: false, message: '获取未读消息数量失败' });
    }
  });
}

module.exports = registerMessagesCountRoute;
