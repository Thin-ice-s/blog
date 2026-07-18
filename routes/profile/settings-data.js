const { createProfileContext } = require('./shared');
const { loadSettingsProfileData } = require('./settings-load');

function registerProfileSettingsDataRoute(app, pool, helpers = {}) {
  const { isLogin } = createProfileContext(helpers);

  app.get('/settings/data', isLogin, async (req, res) => {
    try {
      const userInfo = await loadSettingsProfileData(pool, req.session.user.id);
      if (!userInfo) {
        return res.status(404).json({ success: false, message: 'User not found' });
      }
      res.json(userInfo);
    } catch (err) {
      res.status(500).json({ success: false, message: 'Failed to load user info' });
    }
  });
}

module.exports = registerProfileSettingsDataRoute;
