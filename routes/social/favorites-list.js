const { createLoginGuard, createSocialContext } = require('./shared');

function registerFavoriteListRoute(app, pool, helpers = {}) {
  const isLogin = createLoginGuard(helpers);
  const { getPublicPostWhere } = createSocialContext(helpers);

  app.get('/api/favorites', isLogin, async (req, res) => {
    try {
      const [favorites] = await pool.query(
        `SELECT f.id, f.post_id, f.user_id, f.created_at,
                p.title, p.content, p.views, p.likes, p.created_at AS post_created_at,
                u.username, u.nickname
         FROM favorites f
         LEFT JOIN posts p ON f.post_id = p.id
         LEFT JOIN users u ON p.user_id = u.id
         WHERE f.user_id = ? AND ${getPublicPostWhere('p')}
         ORDER BY f.created_at DESC`,
        [req.session.user.id]
      );
      res.json({ success: true, favorites: favorites || [] });
    } catch (err) {
      console.error('获取收藏列表失败:', err.message);
      res.status(500).json({ success: false, message: '获取收藏列表失败' });
    }
  });
}

module.exports = registerFavoriteListRoute;
