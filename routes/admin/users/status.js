const { createAdminUserContext } = require('./shared');
const { normalizeAdminUserVipRequest, handleAdminUserVipStatus } = require('./status-vip');
const {
  normalizeAdminUserDisableLoginReason,
  handleAdminUserDisableLogin,
  handleAdminUserEnableLogin
} = require('./status-login');

function registerAdminUserStatusRoutes(app, pool, helpers = {}) {
  const { isAdmin } = createAdminUserContext(helpers);

  app.post('/api/admin/users/:id/set-vip', isAdmin, async (req, res) => {
    try {
      const isVip = normalizeAdminUserVipRequest(req.body);
      const result = await handleAdminUserVipStatus(pool, req, isVip);
      return res.json(result);
    } catch (err) {
      return res.status(500).json({ success: false, message: 'Failed to update VIP status' });
    }
  });

  app.post('/api/admin/users/:id/disable-login', isAdmin, async (req, res) => {
    try {
      const reason = normalizeAdminUserDisableLoginReason(req.body);
      const result = await handleAdminUserDisableLogin(pool, req, reason);
      return res.json(result);
    } catch (err) {
      return res.status(500).json({ success: false, message: 'Failed to disable login' });
    }
  });

  app.post('/api/admin/users/:id/enable-login', isAdmin, async (req, res) => {
    try {
      const result = await handleAdminUserEnableLogin(pool, req);
      return res.json(result);
    } catch (err) {
      return res.status(500).json({ success: false, message: 'Failed to enable login' });
    }
  });
}

module.exports = registerAdminUserStatusRoutes;
