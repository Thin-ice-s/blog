const { createLoginGuard } = require('./shared');
const { loadMessageConversation } = require('./messages-data');

function registerMessagesConversationRoute(app, pool, helpers = {}) {
  const isLogin = createLoginGuard(helpers);

  app.get('/api/messages/:userId(\\d+)', isLogin, async (req, res) => {
    try {
      const userId = Number.parseInt(req.params.userId, 10);
      if (!Number.isInteger(userId) || userId <= 0) {
        return res.status(400).json({ success: false, message: '用户 ID 无效' });
      }

      const conversation = await loadMessageConversation(pool, req.session.user.id, userId);
      if (conversation.notFound) {
        return res.status(404).json({ success: false, message: '用户不存在' });
      }
      if (conversation.forbidden) {
        return res.status(403).json({ success: false, message: '仅互相关注的好友可查看私信' });
      }

      res.json({ success: true, messages: conversation.messages || [] });
    } catch (err) {
      console.error('加载私信会话失败:', err.message);
      res.status(500).json({ success: false, message: '加载私信会话失败' });
    }
  });
}

module.exports = registerMessagesConversationRoute;
