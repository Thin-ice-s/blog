const { createRedeemLoginGuard, loadRedeemLogs } = require('./redeem-helpers');

function registerRedeemPageRoute(app, pool, helpers = {}) {
  const isLogin = createRedeemLoginGuard(helpers);

  app.get('/redeem', isLogin, async (req, res) => {
    try {
      const logs = await loadRedeemLogs(pool, req.session.user.id);
      res.render('redeem', { title: '兑换中心', logs });
    } catch (err) {
      res.render('redeem', { title: '兑换中心', logs: [] });
    }
  });
}

module.exports = registerRedeemPageRoute;
