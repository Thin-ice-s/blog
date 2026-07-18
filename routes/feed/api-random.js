const { createFeedContext } = require('./shared');

function registerFeedRandomApiRoute(app, pool, helpers = {}) {
  const { buildAccessiblePostQueryParts, loadShuffledPosts } = createFeedContext(helpers);

  app.get('/api/posts/random', async (req, res) => {
    try {
      const feedParts = buildAccessiblePostQueryParts(req.session.user, { includeCategoryJoin: true });
      const posts = await loadShuffledPosts(pool, {
        joinSql: feedParts.joinSql,
        whereSql: feedParts.whereSql,
        params: feedParts.params,
        limit: 5,
        sampleSize: 20
      });
      res.json({ success: true, posts: posts || [] });
    } catch (err) {
      console.error('[feed/api-random] failed:', err);
      res.status(500).json({ success: false, message: '加载随机推荐失败' });
    }
  });
}

module.exports = registerFeedRandomApiRoute;
