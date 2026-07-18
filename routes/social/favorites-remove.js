const { createLoginGuard, createSocialContext } = require('./shared');

function registerFavoriteRemoveRoute(app, pool, helpers = {}) {
  const isLogin = createLoginGuard(helpers);
  const { clearSearchCache } = createSocialContext(helpers);

  app.delete('/api/favorites/:id', isLogin, async (req, res) => {
    try {
      await pool.query(
        'DELETE FROM favorites WHERE post_id = ? AND user_id = ?',
        [req.params.id, req.session.user.id]
      );
      if (clearSearchCache) clearSearchCache();
      res.json({ success: true, message: '取消收藏成功' });
    } catch (err) {
      console.error('取消收藏失败:', err.message);
      res.status(500).json({ success: false, message: '取消收藏失败' });
    }
  });
}

module.exports = registerFavoriteRemoveRoute;
