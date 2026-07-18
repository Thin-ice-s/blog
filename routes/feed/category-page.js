const { createFeedContext } = require('./shared');
const { loadCategoryPageData } = require('./category-page-data');

function registerFeedCategoryPageRoute(app, pool, helpers = {}) {
  const context = createFeedContext(helpers);

  app.get('/category/:id', async (req, res) => {
    try {
      const data = await loadCategoryPageData(pool, req, context);

      if (data && data.notFound) {
        return res.status(404).render('404');
      }

      if (data && data.forbidden) {
        return res.status(403).render('category-access', {
          title: '分类访问受限',
          category: data.category,
          accessMeta: data.accessMeta,
          resourceType: '分类',
          backUrl: '/categories?category=all'
        });
      }

      res.render('category', {
        title: data.category.name,
        category: data.category,
        posts: context.decoratePostCovers(data.postsRows || []),
        sort: data.sort,
        currentPage: data.page,
        totalPages: data.totalPages,
        totalPosts: data.totalPosts,
        adPlacements: data.adPlacements
      });
    } catch (err) {
      console.error('分类页加载失败:', err && err.stack ? err.stack : err);
      res.status(500).render('error', {
        statusCode: 500,
        message: '分类页暂时无法加载',
        hint: '请稍后重试，或返回分类列表继续浏览。',
        backUrl: '/categories',
        backText: '返回分类列表'
      });
    }
  });
}

module.exports = registerFeedCategoryPageRoute;
