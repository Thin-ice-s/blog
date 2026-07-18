const { createAdminUserContext } = require('./shared');

function buildActiveBanState(banRow) {
  if (!banRow) return null;
  return {
    id: banRow.id,
    reason: banRow.reason,
    expires_at: banRow.expires_at,
    is_active: Boolean(Number(banRow.is_active)),
    is_permanent: Boolean(Number(banRow.is_permanent)),
    banned_by: banRow.banned_by,
    created_at: banRow.created_at,
    ended_at: banRow.ended_at
  };
}

function registerAdminUserDetailRoutes(app, pool, helpers = {}) {
  const { isAdmin } = createAdminUserContext(helpers);

  app.get('/api/admin/users/:id/detail', isAdmin, async (req, res) => {
    try {
      const userId = Number(req.params.id);
      if (!Number.isFinite(userId) || userId <= 0) {
        return res.status(400).json({ success: false, message: '无效的用户 ID' });
      }

      const [users] = await pool.query(
        `SELECT u.id, u.username, u.email, u.nickname, u.avatar, u.bio, u.location, u.role,
                u.status, u.is_vip, u.vip_expires_at, u.balance_points, u.level, u.exp,
                u.created_at, u.security_question, u.login_disabled_reason, u.login_disabled_at,
                u.login_disabled_by, admin.nickname AS login_disabled_by_name, admin.username AS login_disabled_by_username
         FROM users u
         LEFT JOIN users admin ON u.login_disabled_by = admin.id
         WHERE u.id = ?
         LIMIT 1`,
        [userId]
      );

      if (!users.length) {
        return res.status(404).json({ success: false, message: '用户不存在' });
      }

      const [statsRows] = await pool.query(
        `SELECT
           (SELECT COUNT(*) FROM posts WHERE user_id = ?) AS posts,
           (SELECT COUNT(*) FROM comments WHERE user_id = ?) AS comments,
           (SELECT COUNT(*) FROM follows WHERE following_id = ?) AS followers,
           (SELECT COUNT(*) FROM follows WHERE follower_id = ?) AS following`,
        [userId, userId, userId, userId]
      );

      const [expLogs] = await pool.query(
        `SELECT id, action, exp_change, description, created_at
         FROM exp_logs
         WHERE user_id = ?
         ORDER BY created_at DESC, id DESC
         LIMIT 12`,
        [userId]
      );

      const [balanceLogs] = await pool.query(
        `SELECT id, action, point_change, description, created_at
         FROM balance_point_logs
         WHERE user_id = ?
         ORDER BY created_at DESC, id DESC
         LIMIT 12`,
        [userId]
      );

      const [banRows] = await pool.query(
        `SELECT id, reason, expires_at, is_active, is_permanent, banned_by, created_at, ended_at
         FROM bans
         WHERE user_id = ? AND is_active = 1
         ORDER BY is_permanent DESC, created_at DESC
         LIMIT 1`,
        [userId]
      );

      const user = users[0];
      const activeBan = buildActiveBanState(banRows[0] || null);

      return res.json({
        success: true,
        user: {
          ...user,
          login_disabled_by_name: user.login_disabled_by_name || null,
          login_disabled_by_username: user.login_disabled_by_username || null
        },
        stats: {
          posts: Number(statsRows[0]?.posts || 0),
          comments: Number(statsRows[0]?.comments || 0),
          followers: Number(statsRows[0]?.followers || 0),
          following: Number(statsRows[0]?.following || 0)
        },
        restriction: {
          activeBan
        },
        expLogs: expLogs || [],
        balanceLogs: balanceLogs || []
      });
    } catch (err) {
      console.error('[ADMIN USERS DETAIL] 加载失败:', err.message);
      return res.status(500).json({ success: false, message: '加载用户详情失败' });
    }
  });
}

module.exports = registerAdminUserDetailRoutes;
