const { createRecoveryHelpers } = require('./recovery-shared');

function registerAuthRecoveryQuestionRoute(app, pool, helpers = {}) {
  const { verifySecretValue } = createRecoveryHelpers(helpers);

  app.post('/api/user/security-question', async (req, res) => {
    const account = String(req.body.account || '').trim();
    if (!account) {
      return res.json({ success: false, message: '请输入用户ID或邮箱' });
    }

    try {
      const [users] = await pool.query(
        'SELECT id, username, nickname, role, security_question FROM users WHERE username = ? OR email = ? LIMIT 1',
        [account, account]
      );

      if (!users || users.length === 0) {
        return res.json({ success: false, message: '账号不存在' });
      }

      if (users[0].role === 'admin') {
        return res.json({
          success: false,
          code: 'ADMIN_LOCKED',
          message: '管理员账号请联系站长处理'
        });
      }

      if (!users[0].security_question) {
        return res.json({ success: false, message: '该账号未设置密保问题' });
      }

      res.json({
        success: true,
        question: users[0].security_question,
        userId: users[0].id,
        username: users[0].username,
        accountId: users[0].username,
        nickname: users[0].nickname
      });
    } catch (err) {
      console.error('获取密保问题失败:', err.message);
      res.status(500).json({ success: false, message: '获取密保问题失败' });
    }
  });
}

module.exports = registerAuthRecoveryQuestionRoute;
