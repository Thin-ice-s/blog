const { createRedeemLoginGuard, loadRedeemLogs } = require('./redeem-helpers');

function registerRedeemLogsRoute(app, pool, helpers = {}) {
  const isLogin = createRedeemLoginGuard(helpers);

  app.get('/api/redeem/logs', isLogin, async (req, res) => {
    try {
      const logs = await loadRedeemLogs(pool, req.session.user.id, Math.min(100, Number(req.query.limit || 50)));
      res.json({ success: true, logs });
    } catch (err) {
      res.json({ success: false, message: '加载兑换记录失败' });
    }
  });
}

module.exports = registerRedeemLogsRoute;
