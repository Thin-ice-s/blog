const { createCredentialHelpers } = require('./credentials-shared');

function registerAdminUserPasswordRoute(app, pool, helpers = {}) {
  const { isAdmin, hashSecretValue } = createCredentialHelpers(helpers);

  app.post('/api/admin/users/:id/reset-password', isAdmin, async (req, res) => {
    try {
      const password = String(req.body && req.body.password || '').trim();
      if (!password || password.length < 6) {
        return res.status(400).json({ success: false, message: '密码长度不能少于 6 位' });
      }
      await pool.query('UPDATE users SET password = ? WHERE id = ?', [await hashSecretValue(password), req.params.id]);
      res.json({ success: true, message: '密码已重置' });
    } catch (err) {
      res.status(500).json({ success: false, message: '重置密码失败' });
    }
  });
}

module.exports = registerAdminUserPasswordRoute;
