const { buildCommentTree } = require('../../utils/comments');
const { fetchCommentRows } = require('./shared');

function registerPostCommentListRoutes(app, pool) {
  app.get('/api/posts/:id/comments', async (req, res) => {
    try {
      const postId = Number.parseInt(req.params.id, 10);
      if (!Number.isInteger(postId) || postId <= 0) {
        return res.status(400).json({ success: false, message: '帖子ID无效' });
      }

      const [rows] = await fetchCommentRows(pool, postId);
      res.json({ success: true, comments: buildCommentTree(rows || []), flat: rows || [] });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message || '加载评论失败' });
    }
  });

  app.get('/api/posts/:id/comments/threaded', async (req, res) => {
    try {
      const postId = Number.parseInt(req.params.id, 10);
      if (!Number.isInteger(postId) || postId <= 0) {
        return res.status(400).json({ success: false, message: '帖子ID无效' });
      }

      const [rows] = await fetchCommentRows(pool, postId);
      res.json({ success: true, comments: buildCommentTree(rows || []), flat: rows || [] });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message || '加载评论失败' });
    }
  });
}

module.exports = registerPostCommentListRoutes;
