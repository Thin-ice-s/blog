const { createAdminUserContext } = require('./shared');

function registerAdminUserListRoutes(app, pool, helpers = {}) {
  const { isAdmin } = createAdminUserContext(helpers);

  app.get('/api/admin/users', isAdmin, async (req, res) => {
    try {
      const q = String(req.query.q || '').trim();
      const limit = Math.min(200, Math.max(1, Number(req.query.limit) || 100));
      const offset = Math.max(0, Number(req.query.offset) || 0);
      const params = [];
      let where = '1=1';
      if (q) {
        where += ' AND (CAST(u.id AS CHAR) = ? OR u.username LIKE ? OR u.nickname LIKE ? OR u.email LIKE ?)';
        params.push(q, `%${q}%`, `%${q}%`, `%${q}%`);
      }
      const [users] = await pool.query(
        `SELECT u.id, u.username, u.nickname, u.email, u.role, u.status, u.is_vip, u.level, u.exp,
                u.balance_points, u.original_coins, u.created_at, u.avatar
         FROM users u
         WHERE ${where}
         ORDER BY u.created_at DESC
         LIMIT ? OFFSET ?`,
        [...params, limit, offset]
      );
      const [countRows] = await pool.query(
        `SELECT COUNT(*) AS total FROM users u WHERE ${where}`,
        params
      );
      res.json({
        success: true,
        users: (users || []).map((u) => ({
          id: u.id,
          username: u.username,
          nickname: u.nickname,
          email: u.email,
          role: u.role,
          status: u.status,
          is_vip: !!u.is_vip,
          level: u.level,
          exp: u.exp,
          balance_points: u.balance_points,
          original_coins: u.original_coins,
          created_at: u.created_at,
          avatar: u.avatar
        })),
        total: Number(countRows?.[0]?.total || 0)
      });
    } catch (err) {
      console.error('获取用户列表失败:', err.message);
      res.status(500).json({ success: false, message: '获取用户列表失败' });
    }
  });
}

module.exports = registerAdminUserListRoutes;
