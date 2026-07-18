const { createFeedContext } = require('./shared');

function registerFeedHotApiRoute(app, pool, helpers = {}) {
  const {
    buildAccessiblePostQueryParts,
    buildPostCardSelect,
    buildCommentCountJoin,
    decoratePostCovers
  } = createFeedContext(helpers);

  app.get('/api/posts/hot', async (req, res) => {
    try {
      const feedParts = buildAccessiblePostQueryParts(req.session.user, { includeCategoryJoin: true });
      const [rows] = await pool.query(
        `SELECT ${buildPostCardSelect({ includeCategory: true, includeCommentCount: true })}
         FROM posts p
         LEFT JOIN users u ON p.user_id = u.id
         ${feedParts.joinSql}
         ${buildCommentCountJoin()}
         WHERE ${feedParts.whereSql}
         ORDER BY p.views DESC, p.likes DESC, p.created_at DESC
         LIMIT 10`,
        feedParts.params
      );
      res.json({ success: true, posts: decoratePostCovers(rows || []) });
    } catch (err) {
      console.error('[feed/api-hot] failed:', err);
      res.status(500).json({ success: false, message: '加载热榜失败' });
    }
  });
}

module.exports = registerFeedHotApiRoute;
