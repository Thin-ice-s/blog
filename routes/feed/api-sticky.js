const { createFeedContext } = require('./shared');

function registerFeedStickyApiRoute(app, pool, helpers = {}) {
  const {
    buildPostCardSelect,
    buildCommentCountJoin,
    getPublicPostWhere,
    decoratePostCovers
  } = createFeedContext(helpers);

  app.get('/api/posts/sticky', async (req, res) => {
    try {
      const [rows] = await pool.query(
        `SELECT ${buildPostCardSelect({ includeCategory: true, includeCommentCount: true })}
         FROM posts p
         LEFT JOIN users u ON p.user_id = u.id
         LEFT JOIN categories c ON p.category_id = c.id
         ${buildCommentCountJoin()}
         WHERE ${getPublicPostWhere('p')} AND p.is_sticky = 1
         ORDER BY p.created_at DESC
         LIMIT 16`
      );
      res.json({ success: true, posts: decoratePostCovers(rows || []) });
    } catch (err) {
      res.status(500).json({ success: false, message: '加载置顶帖子失败' });
    }
  });
}

module.exports = registerFeedStickyApiRoute;
