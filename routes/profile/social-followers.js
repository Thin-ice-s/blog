const { createProfileContext } = require('./shared');

function registerProfileFollowersPage(app, pool, helpers = {}) {
  const { isLogin } = createProfileContext(helpers);

  app.get('/followers', isLogin, async (req, res) => {
    try {
      const [following] = await pool.query(
        `SELECT f.id, f.follower_id, f.following_id, f.created_at,
                u.username, u.nickname, u.bio, u.avatar, u.level
         FROM follows f
         LEFT JOIN users u ON f.following_id = u.id
         WHERE f.follower_id = ?
         ORDER BY f.created_at DESC`,
        [req.session.user.id]
      );
      res.render('followers', { title: '我的关注', following: following || [] });
    } catch (err) {
      console.error('获取关注失败:', err.message);
      res.render('followers', { title: '我的关注', following: [] });
    }
  });
}

module.exports = registerProfileFollowersPage;
