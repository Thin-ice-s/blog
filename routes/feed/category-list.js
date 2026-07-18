const { createFeedContext } = require('./shared');
const { loadCategoryOverviewPage } = require('./category-overview');
const {
  buildCategoryListPageProps,
  buildCategoryListFallbackProps
} = require('./category-list-response');

function registerFeedCategoryListRoute(app, pool, helpers = {}) {
  const context = createFeedContext(helpers);

  app.get('/categories', async (req, res) => {
    try {
      const overview = await loadCategoryOverviewPage(pool, req, context);

      if (overview.notFound) {
        return res.status(404).render('404');
      }

      if (overview.forbidden) {
        return res.status(403).render('category-access', {
          title: '访问受限',
          category: overview.category,
          accessMeta: overview.accessMeta,
          resourceType: '分类',
          backUrl: '/categories?category=all'
        });
      }

      return res.render('categories', buildCategoryListPageProps(overview, context));
    } catch (err) {
      console.error('[CATEGORY LIST] failed:', err && err.stack ? err.stack : err);
      return res.render('categories', buildCategoryListFallbackProps());
    }
  });
}

module.exports = registerFeedCategoryListRoute;
