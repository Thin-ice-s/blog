const { createLoginGuard } = require('./shared');

function registerFollowListingRoute(app, pool, helpers = {}) {
  const isLogin = createLoginGuard(helpers);

  app.get('/api/following', isLogin, async (req, res) => {
    try {
      const [following] = await pool.query(
        `SELECT f.*, u.username, u.nickname, u.bio, u.avatar
         FROM follows f
         LEFT JOIN users u ON f.following_id = u.id
         WHERE f.follower_id = ?
         ORDER BY f.created_at DESC`,
        [req.session.user.id]
      );
      res.json({ success: true, following: following || [] });
    } catch (err) {
      console.error('获取关注列表失败:', err.message);
      res.status(500).json({ success: false, message: '获取关注列表失败' });
    }
  });
}

module.exports = registerFollowListingRoute;
