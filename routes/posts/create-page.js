const { createPostLoginGuard, createPostContext } = require('./shared');

function registerPostCreatePageRoute(app, pool, helpers = {}) {
  const isLogin = createPostLoginGuard(helpers);
  const {
    loadCategoryAccessGrantSet,
    buildCategoryAccessMeta
  } = createPostContext(helpers);

  app.get('/post/create', isLogin, async (req, res) => {
    try {
      const [categories] = await pool.query('SELECT * FROM categories ORDER BY sort_order ASC');
      const paidAccessSet = await loadCategoryAccessGrantSet(
        pool,
        req.session.user?.id,
        (categories || []).map(category => category.id)
      );
      const categoriesWithAccess = (categories || []).map(category => ({
        ...category,
        ...buildCategoryAccessMeta(category, req.session.user, paidAccessSet.has(Number(category.id)))
      }));

      res.render('create-post', {
        title: '发布帖子',
        categories: categoriesWithAccess
      });
    } catch (err) {
      console.error('加载发帖页失败:', err.message);
      res.render('create-post', {
        title: '发布帖子',
        categories: []
      });
    }
  });
}

module.exports = registerPostCreatePageRoute;
