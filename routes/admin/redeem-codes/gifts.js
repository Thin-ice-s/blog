const { createAdminAuth } = require('../shared');
const { parseGiftUserIds } = require('./gifts-parse');
const { loadGiftDispatchContext } = require('./gifts-lookup');
const { recordGiftDispatch } = require('./gifts-write');
const { notifyGiftDispatch } = require('./gifts-notify');
const { runGiftDispatch } = require('./gifts-dispatch');

function registerAdminRedeemCodeGiftRoutes(app, pool, helpers = {}) {
  const isAdmin = createAdminAuth(helpers);
  const notifyUsersById = typeof helpers.notifyUsersById === 'function' ? helpers.notifyUsersById : async () => {};

  app.post('/api/admin/redeem-codes/give', isAdmin, async (req, res) => {
    const codeId = Number.parseInt(req.body.codeId, 10) || 0;
    const normalizedUserIds = parseGiftUserIds(req.body.userIds);
    if (!codeId || normalizedUserIds.length === 0) {
      return res.json({ success: false, message: '发放参数无效' });
    }

    try {
      const dispatch = await runGiftDispatch({
        pool,
        codeId,
        normalizedUserIds,
        loadGiftDispatchContext,
        recordGiftDispatch,
        notifyGiftDispatch,
        notifyUsersById
      });

      if (!dispatch.ok) {
        return res.json({ success: false, message: dispatch.message });
      }

      return res.json({
        success: true,
        message: dispatch.message
      });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message || '发放失败' });
    }
  });
}

module.exports = registerAdminRedeemCodeGiftRoutes;
