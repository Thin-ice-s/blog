const { authenticateLoginAccount } = require('./login-authenticate');
const { establishLoginSession } = require('./login-session');

function registerAuthLoginRoute(app, pool, helpers = {}) {
  app.post('/api/login', async (req, res) => {
    const account = String((req.body && (req.body.account || req.body.username)) || '').trim();
    const { password, remember } = req.body || {};
    const rememberLogin = remember === true || remember === 'true' || remember === '1';

    if (!account || !password) {
      return res.json({ success: false, message: '请输入用户ID或邮箱和密码' });
    }

    try {
      const result = await authenticateLoginAccount(pool, helpers, account, password);
      if (!result.ok) {
        return res.json({ success: false, message: result.message });
      }

      const sessionResult = await establishLoginSession(req, result.user, rememberLogin);
      if (!sessionResult.ok) {
        return res.json({ success: false, message: sessionResult.message });
      }

      if (typeof result.addExp === 'function') {
        try {
          await result.addExp(result.user.id, 'daily_login', 2, 'Daily login');
        } catch (err) {
          console.error('登录奖励发放失败:', err.message);
        }
      }

      return res.json({
        success: true,
        message: '登录成功',
        user: req.session.user
      });
    } catch (err) {
      console.error('登录失败:', err.message);
      res.status(500).json({ success: false, message: '登录失败' });
    }
  });
}

module.exports = registerAuthLoginRoute;
