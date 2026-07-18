const { createPostLoginGuard, createPostContext } = require('./shared');
const { normalizeCommentDeleteRequest } = require('./comments-delete-request');
const { executeCommentDelete } = require('./comments-delete-execute');

function registerPostCommentDeleteRoutes(app, pool, helpers = {}) {
  const isLogin = createPostLoginGuard(helpers);
  const { clearSearchCache } = createPostContext(helpers);

  app.delete('/api/comments/:id', isLogin, async (req, res) => {
    const request = normalizeCommentDeleteRequest(req);
    if (!request.ok) {
      return res.status(request.status).json({ success: false, message: request.message });
    }

    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      const result = await executeCommentDelete(connection, request.commentId, req.session.user || null);
      if (!result.ok) {
        await connection.rollback();
        return res.status(result.status || 500).json({ success: false, message: result.message });
      }

      await connection.commit();
      if (typeof clearSearchCache === 'function') {
        clearSearchCache();
      }
      return res.json({ success: true, message: 'Comment deleted', removedCount: result.removedCount });
    } catch (err) {
      try {
        await connection.rollback();
      } catch (_) {}
      console.error('[COMMENT DELETE] failed:', err && err.stack ? err.stack : err);
      return res.status(500).json({ success: false, message: err.message || 'Comment delete failed' });
    } finally {
      connection.release();
    }
  });
}

module.exports = registerPostCommentDeleteRoutes;
