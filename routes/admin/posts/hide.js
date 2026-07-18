const { createAdminPostGuard, getClearSearchCache, loadPostSummary } = require('./status-shared');

function registerAdminHidePostRoute(app, pool, helpers = {}) {
  const isAdmin = createAdminPostGuard(helpers);
  const clearSearchCache = getClearSearchCache(helpers);

  app.post('/api/admin/posts/:id/hide', isAdmin, async (req, res) => {
    try {
      const reason = String(req.body && req.body.reason || 'admin hidden post').trim();
      const post = await loadPostSummary(pool, req.params.id);
      if (!post) {
        return res.status(404).json({ success: false, message: 'Post not found' });
      }

      await pool.query(
        `UPDATE posts
         SET status = 'hidden',
             review_status = 'rejected',
             review_reason = ?,
             reviewed_at = NOW(),
             reviewed_by = ?,
             review_deadline = NULL
         WHERE id = ?`,
        [reason, req.session.user.id, req.params.id]
      );

      await pool.query(
        'INSERT INTO notifications (user_id, type, content, related_id) VALUES (?, ?, ?, ?)',
        [post.user_id, 'post_hidden', `Your post "${post.title}" was hidden. Reason: ${reason}`, post.id]
      );

      if (clearSearchCache) clearSearchCache();
      res.json({ success: true, message: 'hidden' });
    } catch (err) {
      res.status(500).json({ success: false, message: 'Failed to hide post' });
    }
  });
}

module.exports = registerAdminHidePostRoute;
