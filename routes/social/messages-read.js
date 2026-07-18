const { createLoginGuard } = require('./shared');
const { markMessageAsRead } = require('./messages-data');

function registerMessagesReadRoute(app, pool, helpers = {}) {
  const isLogin = createLoginGuard(helpers);

  app.post('/api/messages/:id/read', isLogin, async (req, res) => {
    try {
      await markMessageAsRead(pool, req.session.user.id, req.params.id);
      res.json({ success: true, message: '消息已读' });
    } catch (err) {
      console.error('标记消息已读失败:', err.message);
      res.status(500).json({ success: false, message: '标记消息已读失败' });
    }
  });
}

module.exports = registerMessagesReadRoute;
