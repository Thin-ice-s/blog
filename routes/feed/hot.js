const { createFeedContext } = require('./shared');
const { loadHotFeedPage } = require('./hot-data');

function registerFeedHotRoute(app, pool, helpers = {}) {
  const context = createFeedContext(helpers);

  app.get('/hot', async (req, res) => {
    try {
      const data = await loadHotFeedPage(pool, req, context);
      res.render('hot', {
        title: '热榜',
        sort: data.sort,
        posts: context.decoratePostCovers(data.posts || []),
        totalPosts: data.totalPosts,
        totalViews: data.totalViews,
        totalLikes: data.totalLikes,
        totalComments: data.totalComments,
        currentPage: data.page,
        totalPages: data.totalPages,
        randomPosts: data.randomPosts || [],
        recommendedUsers: data.recommendedUsers || [],
        announcements: data.announcements || [],
        adPlacements: data.adPlacements,
        scopeKey: data.scopeKey
      });
    } catch (err) {
      console.error('[HOT ROUTE] 加载失败:', err && err.stack ? err.stack : err);
      res.status(500).render('error', { message: err && err.message ? '热榜页面加载失败：' + err.message : '热榜页面加载失败' });
    }
  });
}

module.exports = registerFeedHotRoute;
