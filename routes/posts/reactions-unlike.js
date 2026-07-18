const { createPostLoginGuard, createPostContext } = require('./shared');
const { loadPostForInteraction, parsePostId } = require('./interaction');

function registerPostUnlikeRoute(app, pool, helpers = {}) {
  const isLogin = createPostLoginGuard(helpers);
  const { clearSearchCache, getApiPostAccessContext } = createPostContext(helpers);

  app.post('/api/posts/:id/unlike', isLogin, async (req, res) => {
    try {
      const postId = parsePostId(req.params.id);
      if (!postId) {
        return res.status(400).json({ success: false, message: '帖子ID无效' });
      }

      const access = await loadPostForInteraction(pool, getApiPostAccessContext, postId, req.session.user || null);
      if (!access.ok) {
        return res.status(access.status || 403).json({ success: false, message: access.message || '无权操作' });
      }

      const [deleteResult] = await pool.query(
        'DELETE FROM post_likes WHERE post_id = ? AND user_id = ?',
        [postId, req.session.user.id]
      );
      if (deleteResult.affectedRows > 0) {
        await pool.query('UPDATE posts SET likes = GREATEST(likes - 1, 0) WHERE id = ?', [postId]);
        if (typeof clearSearchCache === 'function') clearSearchCache();
      }

      return res.json({ success: true, liked: false, message: '已取消点赞' });
    } catch (err) {
      console.error('取消点赞失败:', err && err.stack ? err.stack : err);
      return res.status(500).json({ success: false, message: err.message || '取消点赞失败' });
    }
  });
}

module.exports = registerPostUnlikeRoute;
