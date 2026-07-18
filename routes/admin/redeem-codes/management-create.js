const { createAdminAuth } = require('../shared');
const { createRedeemCodeGenerator } = require('./management-shared');
const { normalizeRedeemCodeCreateRequest } = require('./management-create-request');
const { executeRedeemCodeCreate } = require('./management-create-execute');

function registerAdminRedeemCodeCreateRoute(app, pool, helpers = {}) {
  const isAdmin = createAdminAuth(helpers);
  const generateRedeemCode = createRedeemCodeGenerator(helpers);

  app.post('/api/admin/redeem-codes', isAdmin, async (req, res) => {
    const request = normalizeRedeemCodeCreateRequest(req.body);
    if (!request.ok) {
      return res.json({ success: false, message: request.message });
    }

    const connection = await pool.getConnection();
    try {
      const codes = await executeRedeemCodeCreate(connection, {
        count: request.count,
        rewardType: request.rewardType,
        rewardValue: request.rewardValue,
        maxUses: request.maxUses,
        maxPerUser: request.maxPerUser,
        userId: req.session.user.id,
        generateRedeemCode
      });

      return res.json({ success: true, message: '成功生成 ' + codes.length + ' 个兑换码', codes });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message || '生成兑换码失败' });
    } finally {
      connection.release();
    }
  });
}

module.exports = registerAdminRedeemCodeCreateRoute;
