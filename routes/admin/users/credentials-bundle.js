const { createCredentialHelpers } = require('./credentials-shared');

function registerAdminUserBundleRoute(app, pool, helpers = {}) {
  const { isAdmin, hashSecretValue } = createCredentialHelpers(helpers);

  app.post('/api/admin/users/:id/reset-credentials', isAdmin, async (req, res) => {
    try {
      const password = String(req.body && req.body.password || '').trim();
      const securityQuestion = String(req.body && req.body.securityQuestion || '').trim();
      const securityAnswer = String(req.body && req.body.securityAnswer || '').trim();
      if (!password || password.length < 6 || !securityQuestion || !securityAnswer) {
        return res.status(400).json({ success: false, message: '请填写完整的凭据内容' });
      }
      await pool.query(
        `UPDATE users
         SET password = ?, security_question = ?, security_answer = ?
         WHERE id = ?`,
        [await hashSecretValue(password), securityQuestion, await hashSecretValue(securityAnswer), req.params.id]
      );
      res.json({ success: true, message: '凭据已重置' });
    } catch (err) {
      res.status(500).json({ success: false, message: '重置凭据失败' });
    }
  });
}

module.exports = registerAdminUserBundleRoute;
