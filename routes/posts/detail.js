const { loadPostDetailPage } = require('./detail-data');

function registerPostDetailRoute(app, pool, helpers = {}) {
  app.get('/post/:id(\\d+)', async (req, res) => {
    try {
      const detail = await loadPostDetailPage(pool, req, {
        ...helpers,
        pollService: app.pollService
      });

      if (detail.notFound) {
        return res.status(404).render('404');
      }

      return res.render('post-detail', detail);
    } catch (err) {
      console.error('[POST DETAIL] 加载失败:', err.message);
      res.status(500).render('error', { message: '帖子详情页加载失败' });
    }
  });
}

module.exports = registerPostDetailRoute;
