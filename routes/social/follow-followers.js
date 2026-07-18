const { createLoginGuard } = require('./shared');

function registerFollowFollowersRoute(app, pool, helpers = {}) {
  const isLogin = createLoginGuard(helpers);

  app.get('/api/followers', isLogin, async (req, res) => {
    try {
      const [followers] = await pool.query(
        `SELECT f.*, u.username, u.nickname, u.bio, u.avatar
         FROM follows f
         LEFT JOIN users u ON f.follower_id = u.id
         WHERE f.following_id = ?
         ORDER BY f.created_at DESC`,
        [req.session.user.id]
      );
      res.json({ success: true, followers: followers || [] });
    } catch (err) {
      console.error('获取粉丝列表失败:', err.message);
      res.status(500).json({ success: false, message: '获取粉丝列表失败' });
    }
  });
}

module.exports = registerFollowFollowersRoute;
