const { createAdminPostGuard, getClearSearchCache, loadPostSummary } = require('./status-shared');

function normalizeReviewReason(body = {}) {
  const reason = String(body && body.reason || '').trim();
  return reason || 'Rejected by admin';
}

function registerAdminPostReviewActionRoutes(app, pool, helpers = {}) {
  const isAdmin = createAdminPostGuard(helpers);
  const clearSearchCache = getClearSearchCache(helpers);

  app.post('/api/admin/posts/:id/review/approve', isAdmin, async (req, res) => {
    try {
      const post = await loadPostSummary(pool, req.params.id);
      if (!post) {
        return res.status(404).json({ success: false, message: 'Post not found' });
      }

      await pool.query(
        `UPDATE posts
         SET status = 'published',
             review_status = 'approved',
             review_reason = NULL,
             reviewed_at = NOW(),
             reviewed_by = ?,
             review_deadline = NULL
         WHERE id = ?`,
        [req.session.user.id, req.params.id]
      );

      await pool.query(
        'INSERT INTO notifications (user_id, type, content, related_id) VALUES (?, ?, ?, ?)',
        [post.user_id, 'post_approved', `Your post "${post.title}" was approved.`, post.id]
      );

      if (clearSearchCache) clearSearchCache();
      return res.json({ success: true, message: 'approved' });
    } catch (err) {
      return res.status(500).json({ success: false, message: 'Failed to approve post' });
    }
  });

  app.post('/api/admin/posts/:id/review/reject', isAdmin, async (req, res) => {
    try {
      const post = await loadPostSummary(pool, req.params.id);
      if (!post) {
        return res.status(404).json({ success: false, message: 'Post not found' });
      }

      const reason = normalizeReviewReason(req.body);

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
        [post.user_id, 'post_rejected', `Your post "${post.title}" was rejected. Reason: ${reason}`, post.id]
      );

      if (clearSearchCache) clearSearchCache();
      return res.json({ success: true, message: 'rejected' });
    } catch (err) {
      return res.status(500).json({ success: false, message: 'Failed to reject post' });
    }
  });
}

module.exports = registerAdminPostReviewActionRoutes;
