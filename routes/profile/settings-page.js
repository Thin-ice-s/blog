const { createProfileContext } = require('./shared');
const { loadSettingsUserInfo } = require('./settings-load');

function registerProfileSettingsPageRoute(app, pool, helpers = {}) {
  const { isLogin } = createProfileContext(helpers);

  app.get('/settings', isLogin, async (req, res) => {
    try {
      const userInfo = await loadSettingsUserInfo(pool, req.session.user.id);
      res.render('settings', { title: '账号设置', userInfo });
    } catch (err) {
      res.status(500).render('error', { message: '获取用户信息失败' });
    }
  });
}

module.exports = registerProfileSettingsPageRoute;
