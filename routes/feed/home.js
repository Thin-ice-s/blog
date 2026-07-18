const { createFeedContext } = require('./shared');
const { loadHomeFeedPage } = require('./home-data');

function registerFeedHomeRoute(app, pool, helpers = {}) {
  const context = createFeedContext(helpers);

  app.get('/', async (req, res) => {
    try {
      const data = await loadHomeFeedPage(pool, req, context);
      res.render('index', {
        title: '首页',
        stickyPosts: context.decoratePostCovers(data.stickyPosts || []),
        posts: context.decoratePostCovers(data.postsRows || []),
        hotPosts: data.hotPosts || [],
        randomPosts: data.randomPosts || [],
        recommendedUsers: data.recommendedUsers || [],
        featuredPosts: context.decoratePostCovers(data.featuredPosts || []),
        currentPage: data.page,
        totalPages: Math.max(1, Math.ceil((data.totalPosts || 0) / data.pageSize)),
        pageSize: data.pageSize,
        adFeatureEnabled: Boolean(data.siteSettings.adFeatureEnabled || data.siteSettings.adEnabled),
        adPlacements: data.adPlacements
      });
    } catch (err) {
      console.error('[HOME ROUTE] 加载失败:', err && err.stack ? err.stack : err);
      res.status(500).render('error', { message: '首页加载失败' });
    }
  });
}

module.exports = registerFeedHomeRoute;
