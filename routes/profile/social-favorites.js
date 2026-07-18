const { createProfileContext } = require('./shared');

function registerProfileFavoritesPage(app, pool, helpers = {}) {
  const { isLogin } = createProfileContext(helpers);

  app.get('/favorites', isLogin, async (req, res) => {
    try {
      const [favorites] = await pool.query(
        `SELECT f.id, f.post_id, f.created_at,
                p.title, p.cover_image, p.views, p.likes, p.created_at AS post_created_at,
                u.username, u.nickname,
                c.name AS category_name, c.color AS category_color
         FROM favorites f
         LEFT JOIN posts p ON f.post_id = p.id
         LEFT JOIN users u ON p.user_id = u.id
         LEFT JOIN categories c ON p.category_id = c.id
         WHERE f.user_id = ?
         ORDER BY f.created_at DESC`,
        [req.session.user.id]
      );
      res.render('favorites', { title: '我的收藏', favorites: favorites || [] });
    } catch (err) {
      console.error('获取收藏失败:', err.message);
      res.render('favorites', { title: '我的收藏', favorites: [] });
    }
  });
}

module.exports = registerProfileFavoritesPage;
