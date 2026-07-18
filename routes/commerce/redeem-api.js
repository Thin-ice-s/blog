const { createRedeemLoginGuard } = require('./redeem-helpers');
const { redeemCode } = require('./redeem-transaction');

function registerRedeemApiRoute(app, pool, helpers = {}) {
  const isLogin = createRedeemLoginGuard(helpers);

  app.post('/api/redeem', isLogin, async (req, res) => {
    const codeValue = String(req.body.code || '').trim().toUpperCase();
    if (!codeValue) {
      return res.json({ success: false, message: '请输入兑换码' });
    }

    try {
      const result = await redeemCode(pool, helpers, req.session.user.id, codeValue);
      if (!result.ok) {
        return res.json({ success: false, message: result.message });
      }
      return res.json({
        success: true,
        message: result.message || '兑换成功',
        rewardType: result.rewardType,
        rewardValue: result.rewardValue
      });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message || '兑换失败' });
    }
  });
}

module.exports = registerRedeemApiRoute;
