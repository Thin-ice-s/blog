const {
  createLoginGuard,
  createSocialContext,
  loadMessageThreads,
  loadMutualFriends,
  loadNotifications
} = require('./shared');

function registerSocialPageRoutes(app, pool, helpers = {}) {
  const isLogin = createLoginGuard(helpers);
  const { enrichNotifications } = createSocialContext(helpers);

  app.get('/messages', isLogin, async (req, res) => {
    try {
      const selectedUserId = Number.parseInt(req.query.user, 10);
      const messages = await loadMessageThreads(pool, req.session.user.id);
      const friends = await loadMutualFriends(pool, req.session.user.id);

      res.render('messages', {
        title: '消息中心',
        messages,
        friends,
        selectedUserId: Number.isInteger(selectedUserId) && selectedUserId > 0 ? selectedUserId : null
      });
    } catch (err) {
      console.error('获取消息中心失败:', err.message);
      res.render('messages', { title: '消息中心', messages: [], friends: [], selectedUserId: null });
    }
  });

  app.get('/notifications', isLogin, async (req, res) => {
    try {
      const notifications = await loadNotifications(pool, req.session.user.id);
      res.render('notifications', {
        title: '通知中心',
        notifications: enrichNotifications(notifications, req.session.user)
      });
    } catch (err) {
      console.error('获取通知中心失败:', err.message);
      res.render('notifications', { title: '通知中心', notifications: [] });
    }
  });
}

module.exports = registerSocialPageRoutes;
