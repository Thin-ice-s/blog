const { createAdminPageHelpers } = require('./pages-shared');

function registerAdminCategoriesPageRoute(app, pool, helpers = {}) {
  const { isAdmin } = createAdminPageHelpers(helpers);

  app.get('/admin/categories', isAdmin, async (req, res) => {
    try {
      res.render('admin/categories', { title: '分类管理' });
    } catch (err) {
      console.error('获取分类页面失败:', err.message);
      res.status(500).render('error', { message: '获取分类页面失败' });
    }
  });
}

module.exports = registerAdminCategoriesPageRoute;
