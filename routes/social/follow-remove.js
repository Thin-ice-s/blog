const { createLoginGuard } = require('./shared');

function registerFollowRemoveRoute(app, pool, helpers = {}) {
  const isLogin = createLoginGuard(helpers);

  app.post('/api/unfollow/:id', isLogin, async (req, res) => {
    try {
      const targetId = Number(req.params.id);
      await pool.query(
        'DELETE FROM follows WHERE follower_id = ? AND following_id = ?',
        [req.session.user.id, targetId]
      );
      res.json({ success: true, message: '取消关注成功' });
    } catch (err) {
      console.error('取消关注失败:', err.message);
      res.status(500).json({ success: false, message: '取消关注失败' });
    }
  });
}

module.exports = registerFollowRemoveRoute;
