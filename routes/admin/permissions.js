// [stable] 权限管理 API — 为 React 后台提供 JSON 数据
const { createAdminAuth } = require('../shared');

function registerAdminPermissionApiRoutes(app, pool, helpers = {}) {
  const isAdmin = createAdminAuth(helpers);

  // 获取权限列表 + 用户列表
  app.get('/api/admin/permissions', isAdmin, async (req, res) => {
    try {
      const [permissions] = await pool.query('SELECT * FROM permissions ORDER BY id');
      const [users] = await pool.query(
        'SELECT id, username, nickname, role, is_vip FROM users ORDER BY role, username'
      );
      res.json({
        success: true,
        permissions: permissions || [],
        users: users || []
      });
    } catch (err) {
      res.status(500).json({ success: false, message: '获取权限数据失败' });
    }
  });

  // 获取用户权限
  app.get('/api/admin/users/:id/permissions', isAdmin, async (req, res) => {
    try {
      const [perms] = await pool.query(
        'SELECT permission_id FROM user_permissions WHERE user_id = ?',
        [req.params.id]
      );
      res.json({ success: true, permissionIds: perms.map(p => p.permission_id) });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  });

  // 更新用户权限
  app.post('/api/admin/users/:id/permissions', isAdmin, async (req, res) => {
    try {
      const { permissionIds } = req.body;
      const userId = req.params.id;
      await pool.query('DELETE FROM user_permissions WHERE user_id = ?', [userId]);
      if (permissionIds && permissionIds.length > 0) {
        const values = permissionIds.map(pid => [userId, pid]);
        await pool.query('INSERT INTO user_permissions (user_id, permission_id) VALUES ?', [values]);
      }
      res.json({ success: true, message: '权限已更新' });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  });
}

module.exports = registerAdminPermissionApiRoutes;
