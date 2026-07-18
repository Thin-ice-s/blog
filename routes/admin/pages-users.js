const { createAdminPageHelpers } = require('./pages-shared');

function registerAdminUsersPageRoute(app, pool, helpers = {}) {
  const { isAdmin } = createAdminPageHelpers(helpers);

  app.get('/admin/users', isAdmin, async (req, res) => {
    try {
      const [users] = await pool.query(
        `SELECT id, username, email, nickname, avatar, bio, location, role, status, is_vip, vip_expires_at, balance_points, level, exp, created_at, security_question
         FROM users
         ORDER BY created_at DESC`
      );
      res.render('admin/users', {
        title: '用户管理',
        users,
        currentUserId: req.session.user.id
      });
    } catch (err) {
      res.status(500).render('error', { message: '获取用户列表失败' });
    }
  });
}

module.exports = registerAdminUsersPageRoute;
