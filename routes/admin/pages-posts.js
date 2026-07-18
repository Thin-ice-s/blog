const { createAdminPageHelpers } = require('./pages-shared');

function registerAdminPostsPageRoute(app, pool, helpers = {}) {
  const { isAdmin } = createAdminPageHelpers(helpers);

  app.get('/admin/posts', isAdmin, async (req, res) => {
    try {
      const [posts] = await pool.query(
        `SELECT p.id, p.title, p.content, p.user_id, p.category_id, p.views, p.likes, p.is_sticky, p.is_featured,
                p.status, p.access_type, p.purchase_price, p.review_status, p.review_reason, p.created_at, p.updated_at,
                u.username, u.nickname, c.name AS category_name, c.color AS category_color
         FROM posts p
         LEFT JOIN users u ON p.user_id = u.id
         LEFT JOIN categories c ON p.category_id = c.id
         ORDER BY p.created_at DESC`
      );
      res.render('admin/posts', { title: '帖子管理', posts });
    } catch (err) {
      res.status(500).render('error', { message: '获取帖子列表失败' });
    }
  });
}

module.exports = registerAdminPostsPageRoute;
