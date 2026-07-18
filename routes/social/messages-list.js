const { createLoginGuard, loadMessageThreads } = require('./shared');

function registerMessagesListRoute(app, pool, helpers = {}) {
  const isLogin = createLoginGuard(helpers);

  app.get('/api/messages', isLogin, async (req, res) => {
    try {
      const messages = await loadMessageThreads(pool, req.session.user.id);
      res.json({ success: true, messages });
    } catch (err) {
      console.error('获取私信列表失败:', err.message);
      res.status(500).json({ success: false, message: '获取私信列表失败' });
    }
  });
}

module.exports = registerMessagesListRoute;
