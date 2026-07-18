const { createCredentialHelpers } = require('./credentials-shared');

function registerAdminUserSecurityRoute(app, pool, helpers = {}) {
  const { isAdmin, hashSecretValue } = createCredentialHelpers(helpers);

  app.post('/api/admin/users/:id/reset-security', isAdmin, async (req, res) => {
    try {
      const securityQuestion = String(req.body && req.body.securityQuestion || '').trim();
      const securityAnswer = String(req.body && req.body.securityAnswer || '').trim();
      if (!securityQuestion || !securityAnswer) {
        return res.status(400).json({ success: false, message: '请填写完整的密保信息' });
      }
      await pool.query(
        'UPDATE users SET security_question = ?, security_answer = ? WHERE id = ?',
        [securityQuestion, await hashSecretValue(securityAnswer), req.params.id]
      );
      res.json({ success: true, message: '密保已重置' });
    } catch (err) {
      res.status(500).json({ success: false, message: '重置密保失败' });
    }
  });
}

module.exports = registerAdminUserSecurityRoute;
