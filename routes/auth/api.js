function registerAuthUserApiRoutes(app, pool) {
  app.get('/api/user', (req, res) => {
    res.json({
      success: Boolean(req.session.user),
      user: req.session.user || null,
      sessionID: req.sessionID
    });
  });

  app.get('/api/user/:id', async (req, res) => {
    try {
      const [users] = await pool.query(
        'SELECT id, username, email, phone, nickname, avatar, bio, location, role, level, exp, created_at, privacy_settings, is_vip, vip_expires_at, balance_points FROM users WHERE id = ? LIMIT 1',
        [req.params.id]
      );

      if (!users || users.length === 0) {
        return res.json({ success: false, message: '用户不存在' });
      }

      res.json({ success: true, user: users[0] });
    } catch (err) {
      console.error('获取用户信息失败:', err.message);
      res.status(500).json({ success: false, message: '获取用户信息失败' });
    }
  });
}

module.exports = registerAuthUserApiRoutes;
