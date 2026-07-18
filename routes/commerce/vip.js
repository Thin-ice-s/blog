const { createLoginGuard, createCommerceContext } = require('./shared');
const { submitVipSubscription } = require('./vip-subscribe');

function registerCommerceVipRoutes(app, pool, helpers = {}) {
  const isLogin = createLoginGuard(helpers);
  const {
    loadSettings,
    calculatePointAmount,
    normalizePaymentMethod,
    extendUserVipMembership
  } = createCommerceContext(helpers);

  app.post('/api/vip/subscribe', isLogin, async (req, res) => {
    try {
      const result = await submitVipSubscription({
        pool,
        userId: req.session.user.id,
        months: req.body.months,
        paymentMethod: req.body.paymentMethod,
        settings: loadSettings(),
        calculatePointAmount,
        normalizePaymentMethod,
        extendUserVipMembership
      });

      if (!result.ok) {
        return res.status(result.status || 400).json({
          success: false,
          message: result.message
        });
      }

      return res.json({
        success: true,
        message: result.message,
        orderNo: result.orderNo,
        months: result.months,
        amountYuan: result.amountYuan,
        points: result.points,
        expireAt: result.expireAt
      });
    } catch (err) {
      console.error('[API VIP] failed:', err && err.stack ? err.stack : err);
      return res.status(500).json({
        success: false,
        message: err && err.message ? err.message : 'VIP subscription failed'
      });
    }
  });
}

module.exports = registerCommerceVipRoutes;
