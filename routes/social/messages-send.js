const { createLoginGuard } = require('./shared');
const { sendPrivateMessage } = require('./messages-data');

function registerMessagesSendRoute(app, pool, helpers = {}) {
  const isLogin = createLoginGuard(helpers);

  app.post('/api/messages', isLogin, async (req, res) => {
    try {
      const toUserId = Number.parseInt(req.body && req.body.toUserId, 10);
      const content = String((req.body && req.body.content) || '').trim();
      const result = await sendPrivateMessage(pool, req.session.user, toUserId, content);

      if (result.invalid) {
        return res.status(400).json({ success: false, message: result.message });
      }
      if (result.notFound) {
        return res.status(404).json({ success: false, message: '用户不存在' });
      }
      if (result.forbidden) {
        return res.status(403).json({ success: false, message: '仅互相关注的好友可发送私信' });
      }

      res.json({ success: true, message: '发送成功', messageId: result.messageId });
    } catch (err) {
      console.error('发送私信失败:', err.message);
      res.status(500).json({ success: false, message: '发送私信失败' });
    }
  });
}

module.exports = registerMessagesSendRoute;
