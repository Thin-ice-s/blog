const { createProfileContext } = require('./shared');

function registerProfileMyPostsPage(app, pool, helpers = {}) {
  const { isLogin } = createProfileContext(helpers);

  app.get('/my-posts', isLogin, async (req, res) => {
    try {
      const [posts] = await pool.query(
        `SELECT p.id, p.title, p.views, p.likes, p.is_sticky, p.is_featured, p.status, p.review_status, p.created_at,
                c.name AS category_name, c.color AS category_color
         FROM posts p
         LEFT JOIN categories c ON p.category_id = c.id
         WHERE p.user_id = ?
         ORDER BY p.created_at DESC`,
        [req.session.user.id]
      );
      res.render('my-posts', { title: '我的帖子', posts: posts || [] });
    } catch (err) {
      res.status(500).render('error', { message: '获取帖子列表失败' });
    }
  });
}

module.exports = registerProfileMyPostsPage;
