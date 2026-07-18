const { createAdminUserContext } = require('./shared');

function registerAdminUserDeleteRoutes(app, pool, helpers = {}) {
  const { isAdmin } = createAdminUserContext(helpers);
  const cleanupUserAssociations = typeof helpers.cleanupUserAssociations === 'function'
    ? helpers.cleanupUserAssociations
    : null;

  app.delete('/api/admin/users/:id', isAdmin, async (req, res) => {
    try {
      const userId = Number(req.params.id);
      if (!Number.isFinite(userId) || userId <= 0) {
        return res.status(400).json({ success: false, message: '无效的用户 ID' });
      }
      if (req.session.user && Number(req.session.user.id) === userId) {
        return res.status(400).json({ success: false, message: '不能删除当前登录的管理员账号' });
      }

      const [rows] = await pool.query('SELECT id, username, role FROM users WHERE id = ? LIMIT 1', [userId]);
      if (!rows.length) {
        return res.status(404).json({ success: false, message: '用户不存在' });
      }
      if (rows[0].role === 'admin') {
        const [adminCount] = await pool.query("SELECT COUNT(*) AS c FROM users WHERE role = 'admin'");
        if (Number(adminCount[0].c || 0) <= 1) {
          return res.status(400).json({ success: false, message: '不能删除最后一个管理员账号' });
        }
      }

      if (cleanupUserAssociations) {
        await cleanupUserAssociations(pool, userId);
      } else {
        await pool.query('DELETE FROM comments WHERE user_id = ?', [userId]);
        await pool.query('DELETE FROM posts WHERE user_id = ?', [userId]);
        await pool.query('DELETE FROM messages WHERE sender_id = ? OR receiver_id = ?', [userId, userId]);
        await pool.query('DELETE FROM notifications WHERE user_id = ?', [userId]);
        await pool.query('DELETE FROM follows WHERE follower_id = ? OR following_id = ?', [userId, userId]);
        await pool.query('DELETE FROM favorites WHERE user_id = ?', [userId]);
        await pool.query('DELETE FROM bans WHERE user_id = ?', [userId]);
        await pool.query('DELETE FROM user_permissions WHERE user_id = ?', [userId]);
      }
      await pool.query('DELETE FROM users WHERE id = ?', [userId]);
      res.json({ success: true, message: '用户已删除' });
    } catch (err) {
      console.error('删除用户失败:', err.message);
      res.status(500).json({ success: false, message: '删除用户失败: ' + err.message });
    }
  });
}

module.exports = registerAdminUserDeleteRoutes;
