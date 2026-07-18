const { createAdminUserContext } = require('./shared');
const {
  normalizeAdminUserExpValue,
  normalizeAdminUserBalancePointsValue,
  normalizeAdminUserPointReason
} = require('./points-request');
const {
  handleAdminUserExpUpdate,
  handleAdminUserBalancePointsUpdate
} = require('./points-write');

function registerAdminUserPointRoutes(app, pool, helpers = {}) {
  const { isAdmin, calculateLevel } = createAdminUserContext(helpers);

  app.post('/api/admin/users/:id/set-exp', isAdmin, async (req, res) => {
    try {
      const exp = normalizeAdminUserExpValue(req.body);
      const reason = normalizeAdminUserPointReason(req.body, '管理员调整经验值');
      const result = await handleAdminUserExpUpdate(pool, req, exp, calculateLevel, reason);
      return res.json(result);
    } catch (err) {
      return res.status(500).json({ success: false, message: '调整经验值失败' });
    }
  });

  app.post('/api/admin/users/:id/set-balance-points', isAdmin, async (req, res) => {
    try {
      const balancePoints = normalizeAdminUserBalancePointsValue(req.body);
      const reason = normalizeAdminUserPointReason(req.body, '管理员调整充值积分');
      const result = await handleAdminUserBalancePointsUpdate(pool, req, balancePoints, reason);
      return res.json(result);
    } catch (err) {
      return res.status(500).json({ success: false, message: '调整充值积分失败' });
    }
  });
}

module.exports = registerAdminUserPointRoutes;
