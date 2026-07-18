const { createLoginGuard, createSocialContext } = require('./shared');

function registerFavoriteStatusRoute(app, pool, helpers = {}) {
  const isLogin = createLoginGuard(helpers);
  const { getApiPostAccessContext } = createSocialContext(helpers);

  app.get('/api/favorites/:id/status', isLogin, async (req, res) => {
    try {
      const postId = Number(req.params.id);
      const access = await getApiPostAccessContext(postId, req.session.user || null);
      if (!access.ok) {
        return res.json({ success: true, favorited: false });
      }

      const [favorites] = await pool.query(
        'SELECT 1 FROM favorites WHERE post_id = ? AND user_id = ? LIMIT 1',
        [postId, req.session.user.id]
      );
      res.json({ success: true, favorited: favorites.length > 0 });
    } catch (err) {
      console.error('获取收藏状态失败:', err.message);
      res.status(500).json({ success: false, message: '获取收藏状态失败' });
    }
  });
}

module.exports = registerFavoriteStatusRoute;
