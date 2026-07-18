const { createLoginGuard, createSocialContext } = require('./shared');

function registerFavoriteAddRoute(app, pool, helpers = {}) {
  const isLogin = createLoginGuard(helpers);
  const { clearSearchCache, getApiPostAccessContext } = createSocialContext(helpers);

  app.post('/api/favorites/:id', isLogin, async (req, res) => {
    try {
      const postId = Number(req.params.id);
      const access = await getApiPostAccessContext(postId, req.session.user || null);
      if (!access.ok) {
        return res.status(access.status).json({ success: false, message: access.message });
      }

      const [existing] = await pool.query(
        'SELECT 1 FROM favorites WHERE post_id = ? AND user_id = ? LIMIT 1',
        [postId, req.session.user.id]
      );
      if (existing.length > 0) {
        return res.json({ success: false, message: '已经收藏过了' });
      }

      await pool.query('INSERT INTO favorites (post_id, user_id) VALUES (?, ?)', [postId, req.session.user.id]);
      if (clearSearchCache) clearSearchCache();
      res.json({ success: true, message: '收藏成功' });
    } catch (err) {
      console.error('收藏失败:', err.message);
      res.status(500).json({ success: false, message: '收藏失败' });
    }
  });
}

module.exports = registerFavoriteAddRoute;
