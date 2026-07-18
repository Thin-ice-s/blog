const { createLoginGuard } = require('./shared');

function registerFollowStatusRoute(app, pool, helpers = {}) {
  const isLogin = createLoginGuard(helpers);

  app.get('/api/follow/:id/status', isLogin, async (req, res) => {
    try {
      const [follows] = await pool.query(
        'SELECT 1 FROM follows WHERE follower_id = ? AND following_id = ? LIMIT 1',
        [req.session.user.id, req.params.id]
      );
      res.json({ success: true, following: follows.length > 0 });
    } catch (err) {
      console.error('获取关注状态失败:', err.message);
      res.status(500).json({ success: false, message: '获取关注状态失败' });
    }
  });
}

module.exports = registerFollowStatusRoute;
