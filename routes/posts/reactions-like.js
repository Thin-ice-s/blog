const { createPostLoginGuard, createPostContext } = require('./shared');
const { loadPostForInteraction, parsePostId } = require('./interaction');

function registerPostLikeRoute(app, pool, helpers = {}) {
  const isLogin = createPostLoginGuard(helpers);
  const { clearSearchCache, getApiPostAccessContext } = createPostContext(helpers);

  app.post('/api/posts/:id/like', isLogin, async (req, res) => {
    try {
      const postId = parsePostId(req.params.id);
      if (!postId) {
        return res.status(400).json({ success: false, message: '帖子ID无效' });
      }

      const access = await loadPostForInteraction(pool, getApiPostAccessContext, postId, req.session.user || null);
      if (!access.ok) {
        return res.status(access.status || 403).json({ success: false, message: access.message || '无权操作' });
      }

      const [insertResult] = await pool.query(
        'INSERT IGNORE INTO post_likes (post_id, user_id) VALUES (?, ?)',
        [postId, req.session.user.id]
      );
      if (insertResult.affectedRows > 0) {
        await pool.query('UPDATE posts SET likes = likes + 1 WHERE id = ?', [postId]);
        if (typeof clearSearchCache === 'function') clearSearchCache();
      }

      return res.json({ success: true, liked: true, message: '已点赞' });
    } catch (err) {
      console.error('点赞失败:', err && err.stack ? err.stack : err);
      return res.status(500).json({ success: false, message: err.message || '点赞失败' });
    }
  });
}

module.exports = registerPostLikeRoute;
