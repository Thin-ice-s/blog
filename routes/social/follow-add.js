const { createLoginGuard } = require('./shared');

function registerFollowAddRoute(app, pool, helpers = {}) {
  const isLogin = createLoginGuard(helpers);

  app.post('/api/follow/:id', isLogin, async (req, res) => {
    try {
      const targetId = Number(req.params.id);
      if (!Number.isInteger(targetId) || targetId <= 0 || targetId === Number(req.session.user.id)) {
        return res.status(400).json({ success: false, message: '用户 ID 无效' });
      }

      const [users] = await pool.query('SELECT id FROM users WHERE id = ? LIMIT 1', [targetId]);
      if (users.length === 0) {
        return res.status(404).json({ success: false, message: '用户不存在' });
      }

      await pool.query(
        'INSERT IGNORE INTO follows (follower_id, following_id) VALUES (?, ?)',
        [req.session.user.id, targetId]
      );
      res.json({ success: true, message: '关注成功' });
    } catch (err) {
      console.error('关注失败:', err.message);
      res.status(500).json({ success: false, message: '关注失败' });
    }
  });
}

module.exports = registerFollowAddRoute;
